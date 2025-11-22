import { useState, useRef, useEffect, memo, useCallback, useMemo } from "react";
import { SEOHead } from "@/components/seo-head";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ThemeToggle } from "@/components/theme-toggle";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { CameraModal } from "@/components/camera-modal";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { GoogleSignInButton } from "@/components/google-sign-in-button";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sparkles,
  Plus,
  MessageSquare,
  Menu,
  Home,
  X,
  User,
  Bot,
  Check,
  Copy,
  ThumbsUp,
  ThumbsDown,
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  Pin,
  Edit2,
  Heart,
  BarChart3,
  ClipboardCopy,
  Swords,
  Trash2,
  Share2,
  Search,
  Keyboard,
  Download,
} from "lucide-react";
import { Link, useLocation, useRoute } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Conversation, Message, CustomPersona } from "@shared/schema";
import { personas, type PersonaDefinition } from "@shared/personas";
import { motion, AnimatePresence } from "framer-motion";
import { PersonaCreator } from "@/components/PersonaCreator";
import { ConversationAnalytics } from "@/components/ConversationAnalytics";
import { ConversationSearch } from "@/components/ConversationSearch";
import { PromptLibrary } from "@/components/PromptLibrary";
import { useKeyboardShortcuts, KEYBOARD_SHORTCUTS_LIST } from "@/hooks/useKeyboardShortcuts";

const MESSAGE_LIMIT = 10; // Unauthenticated users can only send 10 messages

// Common questions that rotate
const COMMON_QUESTIONS = [
  "⚡ How can I improve my productivity?",
  "💻 What are the best practices for web development?",
  "🤖 Can you explain machine learning in simple terms?",
  "📚 How do I start learning a new programming language?",
  "🔒 What's the difference between HTTP and HTTPS?",
  "🚀 How can I optimize my code for better performance?",
  "⏰ What are some tips for effective time management?",
  "🐛 Can you help me debug my code?",
];

// Rotating Questions Component
function RotatingQuestions({ onQuestionClick }: { onQuestionClick: (question: string) => void }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % COMMON_QUESTIONS.length);
    }, 3000); // Change every 3 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="mb-3 h-8 overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.button
          key={currentIndex}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
          onClick={() => onQuestionClick(COMMON_QUESTIONS[currentIndex])}
          className="text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer hover:underline"
          data-testid={`suggested-question-${currentIndex}`}
        >
          {COMMON_QUESTIONS[currentIndex]}
        </motion.button>
      </AnimatePresence>
    </div>
  );
}

// Helper function to get current persona (default or custom)
function getCurrentPersona(
  personaId: string | undefined,
  customPersonas: CustomPersona[]
): { icon: string; name: string; description: string; isCustom: boolean } {
  if (!personaId) {
    return { ...personas[0], isCustom: false };
  }
  
  // Check if it's a custom persona
  if (personaId.startsWith("custom-")) {
    const customId = personaId.substring(7);
    const customPersona = customPersonas.find(p => p.id === customId);
    if (customPersona) {
      return { 
        icon: customPersona.icon, 
        name: customPersona.name, 
        description: customPersona.description,
        isCustom: true 
      };
    }
  }
  
  // Default persona
  const defaultPersona = personas.find(p => p.id === personaId);
  return defaultPersona ? { ...defaultPersona, isCustom: false } : { ...personas[0], isCustom: false };
}

// Memoized Message Component for better performance
const MessageComponent = memo(({ 
  message, 
  onCopy, 
  onSpeak, 
  speakingId,
  onEdit,
  onPin,
  onReact
}: { 
  message: Message; 
  onCopy: (content: string) => void;
  onSpeak: (id: string, content: string) => void;
  speakingId: string | null;
  onEdit?: (id: string, content: string) => void;
  onPin?: (id: string, isPinned: boolean) => void;
  onReact?: (id: string, emoji: string) => void;
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(message.content);
  const isPinned = message.isPinned === "true";
  
  const reactions = (() => {
    if (Array.isArray(message.reactions)) {
      return message.reactions;
    }
    if (typeof message.reactions === 'string') {
      try {
        const parsed = JSON.parse(message.reactions);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    }
    return [];
  })();

  const handleSaveEdit = () => {
    if (editedContent.trim() && editedContent !== message.content && onEdit) {
      onEdit(message.id, editedContent.trim());
    }
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setEditedContent(message.content);
    setIsEditing(false);
  };
  return (
    <div
      id={`message-${message.id}`}
      className={`relative flex items-start gap-3 ${
        message.role === "user" ? "justify-end" : ""
      }`}
      data-testid={`message-${message.id}`}
    >
      {isPinned && (
        <div className="absolute -top-2 left-0">
          <Badge variant="secondary" className="text-xs">
            <Pin className="h-3 w-3 mr-1" />
            Pinned
          </Badge>
        </div>
      )}
      
      {/* AI Avatar */}
      {message.role === "assistant" && (
        <div className="flex-shrink-0 mt-1">
          <div className="w-8 h-8 rounded-full bg-primary/10 dark:bg-primary/20 flex items-center justify-center">
            <Sparkles className="h-4 w-4 text-primary" />
          </div>
        </div>
      )}
      
      <div className={`inline-block max-w-[70%] ${message.role === "assistant" ? "group" : "group"}`}>
        <div
          className={`${
            message.role === "user"
              ? "bg-muted/50 dark:bg-muted/30 rounded-3xl px-4 py-2.5 w-fit"
              : ""
          }`}
        >
          {message.imageUrl && (
            <img
              src={message.imageUrl}
              alt="Uploaded image"
              className="rounded-xl max-w-full mb-2 max-h-64 object-contain"
            />
          )}
          
          {isEditing && message.role === "user" ? (
            <div className="space-y-2">
              <Textarea
                value={editedContent}
                onChange={(e) => setEditedContent(e.target.value)}
                className="min-h-[80px] text-[15px]"
                data-testid={`textarea-edit-${message.id}`}
              />
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={handleSaveEdit}
                  data-testid={`button-save-edit-${message.id}`}
                >
                  <Check className="h-4 w-4 mr-1" />
                  Save & Regenerate
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleCancelEdit}
                  data-testid={`button-cancel-edit-${message.id}`}
                >
                  <X className="h-4 w-4 mr-1" />
                  Cancel
                </Button>
              </div>
            </div>
          ) : message.role === "assistant" ? (
            <div className="text-[15px] leading-relaxed prose prose-sm dark:prose-invert max-w-none">
              <ReactMarkdown 
                remarkPlugins={[remarkGfm, remarkMath]}
                rehypePlugins={[rehypeKatex]}
              >
                {message.content}
              </ReactMarkdown>
            </div>
          ) : (
            <div>
              <p className="text-[15px] leading-relaxed whitespace-pre-wrap text-foreground">
                {message.content}
              </p>
              {message.editedAt && (
                <p className="text-xs text-muted-foreground mt-1">(edited)</p>
              )}
            </div>
          )}
        </div>
        
        {/* Reactions */}
        {reactions.length > 0 && (
          <div className="flex gap-1 mt-1 flex-wrap">
            {Object.entries(
              reactions.reduce((acc: Record<string, number>, r: any) => {
                if (r && r.emoji) {
                  acc[r.emoji] = (acc[r.emoji] || 0) + 1;
                }
                return acc;
              }, {})
            ).map(([emoji, count]) => (
              <Badge
                key={emoji}
                variant="secondary"
                className="text-xs cursor-pointer hover-elevate"
                onClick={() => onReact && onReact(message.id, emoji)}
                data-testid={`reaction-${emoji}-${message.id}`}
              >
                {emoji} {count}
              </Badge>
            ))}
          </div>
        )}
        
        {/* Action Buttons */}
        {!isEditing && (
          <div className="flex items-center gap-1 mt-2 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 rounded-md"
              onClick={() => onCopy(message.content)}
              data-testid={`button-copy-${message.id}`}
            >
              <Copy className="h-3.5 w-3.5" />
            </Button>
            
            {message.role === "assistant" && (
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 rounded-md"
                onClick={() => onSpeak(message.id, message.content)}
                data-testid={`button-speak-${message.id}`}
              >
                {speakingId === message.id ? (
                  <VolumeX className="h-3.5 w-3.5" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5" />
                )}
              </Button>
            )}
            
            {onPin && (
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 rounded-md"
                onClick={() => onPin(message.id, !isPinned)}
                data-testid={`button-pin-${message.id}`}
              >
                <Pin className="h-3.5 w-3.5" />
              </Button>
            )}
            
            {message.role === "user" && onEdit && (
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 rounded-md"
                onClick={() => setIsEditing(true)}
                data-testid={`button-edit-${message.id}`}
              >
                <Edit2 className="h-3.5 w-3.5" />
              </Button>
            )}
            
            {onReact && (
              <>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 rounded-md"
                  onClick={() => onReact(message.id, "👍")}
                  data-testid={`button-react-thumbs-up-${message.id}`}
                >
                  <ThumbsUp className="h-3.5 w-3.5" />
                </Button>
                
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 rounded-md"
                  onClick={() => onReact(message.id, "👎")}
                  data-testid={`button-react-thumbs-down-${message.id}`}
                >
                  <ThumbsDown className="h-3.5 w-3.5" />
                </Button>
                
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 rounded-md"
                  onClick={() => onReact(message.id, "❤️")}
                  data-testid={`button-react-heart-${message.id}`}
                >
                  <Heart className="h-3.5 w-3.5" />
                </Button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
});

export default function Chat() {
  const [input, setInput] = useState("");
  const [currentConversationId, setCurrentConversationId] = useState<
    string | null
  >(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [streamingMessage, setStreamingMessage] = useState<string>("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [tempUserMessage, setTempUserMessage] = useState<Message | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [personaSelectorOpen, setPersonaSelectorOpen] = useState(false);
  const [selectedPersona, setSelectedPersona] = useState<string>("general");
  const [signUpDialogOpen, setSignUpDialogOpen] = useState(false);
  const [messageCount, setMessageCount] = useState(0);
  const [personaCreatorOpen, setPersonaCreatorOpen] = useState(false);
  const [editingPersona, setEditingPersona] = useState<CustomPersona | undefined>(undefined);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [analyticsOpen, setAnalyticsOpen] = useState(false);
  const [followUpSuggestions, setFollowUpSuggestions] = useState<string[]>([]);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [debateDialogOpen, setDebateDialogOpen] = useState(false);
  const [debatePersona1, setDebatePersona1] = useState<string>("code-expert");
  const [debatePersona2, setDebatePersona2] = useState<string>("business-advisor");
  const [debateTopic, setDebateTopic] = useState("");
  const [isDebating, setIsDebating] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [shortcutsHelpOpen, setShortcutsHelpOpen] = useState(false);
  const [promptLibraryOpen, setPromptLibraryOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const aiResponseRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isSendingRef = useRef<boolean>(false);
  const recognitionRef = useRef<any>(null);
  const streamBufferRef = useRef<string>("");
  const displayedTextRef = useRef<string>("");
  const animationFrameRef = useRef<number | null>(null);
  const hasScrolledToResponseRef = useRef<boolean>(false);
  const tokenBatchRef = useRef<string>("");
  const batchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const { toast} = useToast();
  const { user, isLoading: isLoadingAuth, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [match, params] = useRoute("/chat/:id");
  
  // Memoize the conversation ID from URL to prevent unnecessary re-renders
  const conversationIdFromUrl = useMemo(() => match && params?.id ? params.id : null, [match, params?.id]);

  // Fetch message count from server (for unauthenticated users, this is session-based)
  const { data: messageCountData } = useQuery<{ count: number; limit: number; unlimited: boolean }>({
    queryKey: ["/api/message-count"],
    enabled: !isLoadingAuth,
    refetchInterval: false,
  });

  // Fetch custom personas for authenticated users
  const { data: customPersonas = [] } = useQuery<CustomPersona[]>({
    queryKey: ["/api/personas"],
    enabled: isAuthenticated,
  });

  // Update message count when data changes
  useEffect(() => {
    if (messageCountData && !messageCountData.unlimited) {
      setMessageCount(messageCountData.count);
    }
  }, [messageCountData]);

  // Query conversations/messages
  const {
    data: conversations = [],
    isLoading: isLoadingConversations,
    isSuccess: isConversationsLoaded,
    error: conversationsError,
  } = useQuery<Conversation[]>({
    queryKey: ["/api/conversations"],
    enabled: isAuthenticated,
  });

  const {
    data: messages = [],
    isLoading: isLoadingMessages,
    error: messagesError,
  } = useQuery<Message[]>({
    queryKey: ["/api/messages", currentConversationId],
    enabled: !!currentConversationId,
  });

  // Sync selectedPersona with current conversation's persona
  useEffect(() => {
    if (currentConversationId && conversations.length > 0) {
      const currentConv = conversations.find(c => c.id === currentConversationId);
      if (currentConv && currentConv.persona) {
        setSelectedPersona(currentConv.persona);
      }
    }
  }, [currentConversationId, conversations]);

  // Batch streaming tokens for smooth rendering (batches updates every 16ms = 60fps)
  const smoothStreamText = useCallback((newContent: string) => {
    streamBufferRef.current = newContent;
    displayedTextRef.current = newContent;
    
    // Cancel any pending batch
    if (batchTimeoutRef.current) clearTimeout(batchTimeoutRef.current);
    
    // Batch update for 60fps smooth rendering
    batchTimeoutRef.current = setTimeout(() => {
      setStreamingMessage(newContent);
    }, 16); // ~60fps
  }, []);

  // Cleanup timeouts on unmount
  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (batchTimeoutRef.current) {
        clearTimeout(batchTimeoutRef.current);
      }
    };
  }, []);

  const createConversationMutation = useMutation({
    mutationFn: async (persona: string = "general") => {
      return await apiRequest("POST", "/api/conversations", {
        title: "New Conversation",
        persona,
      });
    },
    onSuccess: (data: Conversation) => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      setCurrentConversationId(data.id);
    },
  });

  const deleteConversationMutation = useMutation<any, Error, string>({
    mutationFn: async (conversationId: string) => {
      return await apiRequest("DELETE", `/api/conversations/${conversationId}`);
    },
    onSuccess: (_, conversationId: string) => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      
      // If we deleted the current conversation, clear it
      if (currentConversationId === conversationId) {
        setCurrentConversationId(null);
      }
      
      toast({
        title: "Conversation deleted",
        description: "The conversation has been permanently deleted",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Delete failed",
        description: error.message || "Failed to delete conversation",
        variant: "destructive",
      });
    },
  });

  const sendMessageMutation = useMutation({
    mutationFn: async ({ content, imageUrl }: { content: string; imageUrl?: string }) => {
      // Check message limit for unauthenticated users
      if (!isAuthenticated && messageCount >= MESSAGE_LIMIT) {
        setSignUpDialogOpen(true);
        throw new Error("Message limit reached");
      }

      // Show user message INSTANTLY for better UX (optimistic UI)
      setTempUserMessage({
        id: "temp",
        conversationId: currentConversationId || "pending",
        role: "user",
        content,
        imageUrl: imageUrl || null,
        createdAt: new Date(),
        isPinned: null,
        reactions: null,
        parentMessageId: null,
        editedAt: null,
      });
      
      // Start streaming immediately
      setIsStreaming(true);
      setStreamingMessage("");
      setGeneratedImageUrl(null);
      streamBufferRef.current = "";
      displayedTextRef.current = "";
      hasScrolledToResponseRef.current = false;

      let convId = currentConversationId;
      let isNewConversation = false;
      
      // Create conversation in background if needed
      if (!convId) {
        isNewConversation = true;
        try {
          const newConv = await apiRequest("POST", "/api/conversations", {
            title: content.slice(0, 50) || "New Conversation",
            persona: selectedPersona,
          });
          if (!newConv?.id) {
            throw new Error("Failed to create conversation - no ID returned");
          }
          convId = newConv.id;
          
          // Don't update currentConversationId yet - wait for onSuccess
          // This prevents query refetch that would clear the optimistic message
          
          // Update temp message with real conversation ID
          setTempUserMessage(prev => prev ? { ...prev, conversationId: convId! } : null);
        } catch (error: any) {
          throw new Error(`Conversation creation failed: ${error.message}`);
        }
      }

      // Use SSE streaming for all messages (no polling fallback - streaming is always preferred)
      try {
        const response = await fetch("/api/messages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            conversationId: convId,
            content,
            imageUrl,
          }),
        });

        // Handle non-OK responses (errors like 429, 400, etc.)
        if (!response.ok) {
          // Try to parse error JSON response
          try {
            const errorData = await response.json();
            throw new Error(errorData.message || errorData.error || `HTTP ${response.status}: ${response.statusText}`);
          } catch (parseError) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
          }
        }

        const reader = response.body?.getReader();
        const decoder = new TextDecoder();

        if (!reader) {
          throw new Error("No response stream");
        }

        let buffer = "";
        let accumulatedMessage = "";
        let hasReceivedData = false;
        
        // Set timeout to detect blocked SSE (10 seconds for more robust connection)
        const timeout = setTimeout(() => {
          if (!hasReceivedData) {
            reader.cancel();
          }
        }, 10000);
        
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          
          hasReceivedData = true;
          clearTimeout(timeout);

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const event = JSON.parse(line.slice(6));
              
              if (event.type === "userMessage") {
                setTempUserMessage(event.data);
              } else if (event.type === "token") {
                accumulatedMessage += event.data;
                smoothStreamText(accumulatedMessage);
              } else if (event.type === "image") {
                // AI generated an image
                setGeneratedImageUrl(event.data.imageUrl);
              } else if (event.type === "upgrade_required") {
                // Show upgrade dialog for premium features
                setIsStreaming(false);
                setStreamingMessage("");
                setTempUserMessage(null);
                setGeneratedImageUrl(null);
                setSignUpDialogOpen(true);
                toast({
                  title: "Upgrade Required",
                  description: event.data.message || "This feature requires a Plus or Pro subscription.",
                  variant: "default",
                });
              } else if (event.type === "suggestions") {
                setFollowUpSuggestions(event.data || []);
              } else if (event.type === "complete") {
                // Keep streaming message visible until refetch completes
                // Don't clear here - let onSuccess handle it
              } else if (event.type === "error") {
                setIsStreaming(false);
                setStreamingMessage("");
                setTempUserMessage(null);
                setGeneratedImageUrl(null);
                throw new Error(event.data.error);
              }
            }
          }
        }

        clearTimeout(timeout);
        return { conversationId: convId, finalMessageLength: accumulatedMessage.length, isNewConversation };
        
      } catch (streamError: any) {
        // SSE streaming error - propagate to error handler
        console.error("Streaming error:", streamError.message);
        throw streamError;
      }
    },
    onSuccess: async (data) => {
      // Update conversation ID for new conversations AFTER message is sent
      // This prevents query refetch that would clear the optimistic message
      if (data.isNewConversation) {
        setCurrentConversationId(data.conversationId);
      }
      
      // WAIT for queries to actually refetch before clearing temp message
      // This prevents the "double send then delete" bug
      await queryClient.refetchQueries({
        queryKey: ["/api/messages", data.conversationId],
      });
      await queryClient.refetchQueries({ queryKey: ["/api/conversations"] });
      await queryClient.refetchQueries({ queryKey: ["/api/message-count"] });
      
      // Clear streaming state ONLY AFTER refetches complete to prevent flash
      setIsStreaming(false);
      setStreamingMessage("");
      setTempUserMessage(null);
      isSendingRef.current = false;
      streamBufferRef.current = "";
      displayedTextRef.current = "";
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      
      // Input and image already cleared in handleSend for instant feedback
    },
    onError: (error: any) => {
      console.error("Failed to send message:", error);
      setIsStreaming(false);
      setTempUserMessage(null);
      setStreamingMessage("");
      isSendingRef.current = false;
      streamBufferRef.current = "";
      displayedTextRef.current = "";
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      
      // Check if it's a message limit error (429 status or message contains "limit")
      const errorMessage = error.message || "";
      if (errorMessage.includes("429") || 
          errorMessage.toLowerCase().includes("limit") || 
          errorMessage.toLowerCase().includes("free messages")) {
        setSignUpDialogOpen(true);
        // Invalidate message count to show updated count
        setTimeout(() => {
          queryClient.invalidateQueries({ queryKey: ["/api/message-count"] });
        }, 0);
        toast({
          title: "Message Limit Reached",
          description: errorMessage.includes("free messages") ? errorMessage : `You've reached your limit of ${MESSAGE_LIMIT} free messages. Sign up to continue!`,
          variant: "destructive",
        });
        return;
      }
      
      // Parse validation error details if available
      let errorDescription = "Failed to send message. Your message is preserved - try sending again.";
      if (errorMessage) {
        errorDescription = errorMessage;
      }
      
      toast({
        title: "Error sending message",
        description: errorDescription,
        variant: "destructive",
      });
    },
  });

  // Auto-scroll behavior - instant and smooth like ChatGPT
  useEffect(() => {
    if (!scrollRef.current) return;
    const scrollElement = scrollRef.current;
    // Scroll to bottom immediately without animation for instant feel
    scrollElement.scrollTop = scrollElement.scrollHeight;
  }, [messages, streamingMessage, isStreaming]);

  // Memoize the first conversation ID to prevent re-triggering on query refreshes
  const firstConversationId = useMemo(() => 
    conversations.length > 0 ? conversations[0].id : null, 
    [conversations.length > 0 ? conversations[0].id : null]
  );

  // Set currentConversationId from URL parameter or default to first conversation
  useEffect(() => {
    if (conversationIdFromUrl) {
      // If there's a conversation ID in the URL, use it (only if different)
      if (conversationIdFromUrl !== currentConversationId) {
        setCurrentConversationId(conversationIdFromUrl);
      }
    } else if (!conversationIdFromUrl && isConversationsLoaded && firstConversationId && !currentConversationId) {
      // Otherwise, default to the first conversation (only after conversations are loaded and no URL param)
      setCurrentConversationId(firstConversationId);
    }
  }, [conversationIdFromUrl, currentConversationId, firstConversationId, isConversationsLoaded]);

  const handleSend = (overrideMessage?: string) => {
    // Set sending flag FIRST to prevent any race conditions
    if (isSendingRef.current) return;
    isSendingRef.current = true;
    
    // Use override message if provided (for suggestions), otherwise use input
    const messageToSend = overrideMessage || input.trim();
    
    // Then do validation checks
    if ((!messageToSend && !selectedImage) || sendMessageMutation.isPending || isStreaming) {
      isSendingRef.current = false;
      return;
    }
    
    const message = messageToSend || "Check out this image";
    const image = selectedImage;
    
    // Clear input, image, and suggestions immediately for better UX
    setInput("");
    setSelectedImage(null);
    setFollowUpSuggestions([]);
    
    // Don't await to prevent double-sends during lag
    sendMessageMutation.mutate({ content: message, imageUrl: image || undefined });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast({
        title: "Invalid file",
        description: "Please select an image file",
        variant: "destructive",
      });
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setSelectedImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleCameraCapture = (imageData: string) => {
    setSelectedImage(imageData);
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    // Check if pasted content contains an image
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      
      if (item.type.startsWith("image/")) {
        e.preventDefault();
        
        const file = item.getAsFile();
        if (!file) continue;

        const reader = new FileReader();
        reader.onloadend = () => {
          setSelectedImage(reader.result as string);
          toast({
            title: "Image pasted",
            description: "Your image is ready to send!",
          });
        };
        reader.readAsDataURL(file);
        break;
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleNewChat = () => {
    setPersonaSelectorOpen(true);
  };

  const handlePersonaSelect = (persona: string) => {
    setSelectedPersona(persona);
    createConversationMutation.mutate(persona);
    setPersonaSelectorOpen(false);
  };

  const deletePersonaMutation = useMutation({
    mutationFn: async (personaId: string) => {
      await apiRequest("DELETE", `/api/personas/${personaId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/personas"] });
      toast({
        title: "Persona deleted",
        description: "Your custom persona has been deleted.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete persona",
        variant: "destructive",
      });
    },
  });

  const handleEditPersona = (persona: CustomPersona) => {
    setEditingPersona(persona);
    setPersonaCreatorOpen(true);
  };

  const handleDeletePersona = (personaId: string) => {
    if (confirm("Are you sure you want to delete this persona? This action cannot be undone.")) {
      deletePersonaMutation.mutate(personaId);
    }
  };

  const handleDeleteConversation = (conversationId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent triggering the conversation selection
    if (confirm("Are you sure you want to delete this conversation? This action cannot be undone.")) {
      deleteConversationMutation.mutate(conversationId);
    }
  };

  const handlePersonaCreatorClose = () => {
    setPersonaCreatorOpen(false);
    setEditingPersona(undefined);
  };

  const handleCopy = useCallback((content: string) => {
    navigator.clipboard.writeText(content);
    toast({
      title: "Copied!",
      description: "Message copied to clipboard",
    });
  }, [toast]);

  const handleCopyConversation = useCallback(() => {
    if (messages.length === 0) {
      toast({
        title: "No messages",
        description: "There are no messages to copy",
        variant: "destructive",
      });
      return;
    }

    // Format the conversation as readable text
    const conversationText = messages
      .map((msg) => {
        const role = msg.role === "user" ? "You" : "Fizz";
        const timestamp = new Date(msg.createdAt).toLocaleString();
        return `[${timestamp}] ${role}:\n${msg.content}\n`;
      })
      .join("\n");

    navigator.clipboard.writeText(conversationText);
    toast({
      title: "Conversation copied!",
      description: `Copied ${messages.length} messages to clipboard`,
    });
  }, [messages, toast]);

  const handleTextToSpeech = useCallback((messageId: string, content: string) => {
    // Check if browser supports speech synthesis
    if (!window.speechSynthesis) {
      toast({
        title: "Not Supported",
        description: "Text-to-speech is not supported in your browser",
        variant: "destructive",
      });
      return;
    }

    // If already speaking this message, stop it
    if (speakingMessageId === messageId) {
      window.speechSynthesis.cancel();
      setSpeakingMessageId(null);
      return;
    }

    // Stop any current speech
    window.speechSynthesis.cancel();

    // Create new speech utterance
    const utterance = new SpeechSynthesisUtterance(content);
    
    // Set voice properties
    utterance.rate = 1.0; // Normal speed
    utterance.pitch = 1.0; // Normal pitch
    utterance.volume = 1.0; // Full volume

    // Handle events
    utterance.onstart = () => {
      setSpeakingMessageId(messageId);
    };

    utterance.onend = () => {
      setSpeakingMessageId(null);
    };

    utterance.onerror = () => {
      setSpeakingMessageId(null);
      toast({
        title: "Speech Error",
        description: "Failed to read message aloud",
        variant: "destructive",
      });
    };

    // Speak the text
    window.speechSynthesis.speak(utterance);
  }, [speakingMessageId, toast]);

  // Edit message mutation
  const editMessageMutation = useMutation({
    mutationFn: async ({ id, content }: { id: string; content: string }) => {
      return await apiRequest("PATCH", `/api/messages/${id}`, { content });
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/messages", currentConversationId] });
      
      if (currentConversationId) {
        sendMessageMutation.mutate({
          content: variables.content,
        });
      }
      
      toast({
        title: "Message edited",
        description: "Regenerating AI response...",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to edit message",
        variant: "destructive",
      });
    },
  });

  // Pin message mutation
  const pinMessageMutation = useMutation({
    mutationFn: async ({ id, isPinned }: { id: string; isPinned: boolean }) => {
      return await apiRequest("PATCH", `/api/messages/${id}/pin`, { isPinned });
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/messages", currentConversationId] });
      toast({
        title: variables.isPinned ? "Message pinned" : "Message unpinned",
        description: variables.isPinned 
          ? "This message is now pinned to the conversation" 
          : "Message has been unpinned",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to pin message",
        variant: "destructive",
      });
    },
  });

  // React to message mutation
  const reactToMessageMutation = useMutation({
    mutationFn: async ({ id, emoji }: { id: string; emoji: string }) => {
      return await apiRequest("POST", `/api/messages/${id}/reaction`, { emoji });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/messages", currentConversationId] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add reaction",
        variant: "destructive",
      });
    },
  });

  const handleEdit = useCallback((id: string, content: string) => {
    editMessageMutation.mutate({ id, content });
  }, [editMessageMutation]);

  const handlePin = useCallback((id: string, isPinned: boolean) => {
    pinMessageMutation.mutate({ id, isPinned });
  }, [pinMessageMutation]);

  const handleReact = useCallback((id: string, emoji: string) => {
    reactToMessageMutation.mutate({ id, emoji });
  }, [reactToMessageMutation]);

  // Initialize speech recognition
  useEffect(() => {
    // Check if browser supports speech recognition
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      return; // Browser doesn't support speech recognition
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false; // Stop after one result
    recognition.interimResults = true; // Get partial results
    recognition.lang = 'en-US';

    recognition.onresult = (event: any) => {
      const transcript = Array.from(event.results)
        .map((result: any) => result[0])
        .map((result: any) => result.transcript)
        .join('');
      
      // Update input with recognized text
      setInput(transcript);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onerror = (event: any) => {
      setIsListening(false);
      toast({
        title: "Speech Recognition Error",
        description: event.error === 'no-speech' 
          ? "No speech detected. Please try again." 
          : "Failed to recognize speech. Please try again.",
        variant: "destructive",
      });
    };

    recognitionRef.current = recognition;

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [toast]);

  const handleSpeechToText = () => {
    if (!recognitionRef.current) {
      toast({
        title: "Not Supported",
        description: "Speech recognition is not supported in your browser",
        variant: "destructive",
      });
      return;
    }

    if (isListening) {
      // Stop listening
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      // Start listening
      try {
        recognitionRef.current.start();
        setIsListening(true);
        toast({
          title: "Listening...",
          description: "Speak now to convert your speech to text",
        });
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to start speech recognition",
          variant: "destructive",
        });
      }
    }
  };

  // Handle search result selection
  const handleSearchResultSelect = useCallback((conversationId: string, messageId: string) => {
    setLocation(`/chat/${conversationId}`);
    setCurrentConversationId(conversationId);
    
    // Scroll to message after a short delay to ensure DOM is updated
    setTimeout(() => {
      const messageElement = document.getElementById(`message-${messageId}`);
      if (messageElement) {
        messageElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        messageElement.classList.add('highlight-flash');
        setTimeout(() => messageElement.classList.remove('highlight-flash'), 2000);
      }
    }, 100);
  }, [setLocation]);

  // Handle using a prompt from the library
  const handleUsePrompt = useCallback((prompt: string) => {
    setInput(prompt);
    textareaRef.current?.focus();
  }, []);

  // Enhanced export with Markdown download
  const handleExportMarkdown = useCallback(() => {
    if (!currentConversationId || !messages || messages.length === 0) {
      toast({
        title: "Nothing to export",
        description: "Start a conversation first",
        variant: "destructive",
      });
      return;
    }

    const conversation = conversations.find(c => c.id === currentConversationId);
    const title = conversation?.title || "Conversation";
    
    let markdown = `# ${title}\n\n`;
    markdown += `*Exported from Fizz on ${new Date().toLocaleDateString()}*\n\n---\n\n`;

    messages.forEach((msg) => {
      const role = msg.role === "user" ? "👤 User" : "🤖 Fizz";
      const timestamp = new Date(msg.createdAt).toLocaleString();
      markdown += `## ${role}\n`;
      markdown += `*${timestamp}*\n\n`;
      markdown += `${msg.content}\n\n`;
      if (msg.imageUrl) {
        markdown += `![Image](${msg.imageUrl})\n\n`;
      }
      markdown += `---\n\n`;
    });

    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.replace(/[^a-z0-9]/gi, '-').toLowerCase()}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: "Exported Successfully",
      description: `Downloaded ${title}.md`,
    });
  }, [currentConversationId, messages, conversations, toast]);

  // Keyboard shortcuts
  useKeyboardShortcuts([
    {
      key: 'k',
      ctrl: true,
      callback: () => setSearchOpen(true),
      description: 'Search conversations',
    },
    {
      key: 'n',
      ctrl: true,
      callback: handleNewChat,
      description: 'New conversation',
    },
    {
      key: '/',
      ctrl: true,
      callback: () => textareaRef.current?.focus(),
      description: 'Focus message input',
    },
    {
      key: 'c',
      ctrl: true,
      shift: true,
      callback: handleCopyConversation,
      description: 'Copy entire conversation',
    },
    {
      key: 'd',
      ctrl: true,
      shift: true,
      callback: () => {
        // AI Debate is Plus/Pro feature only
        if (!user || user.plan === 'free') {
          toast({
            title: "Upgrade to Plus",
            description: "AI Debate Mode is available on Plus and Pro plans. Watch two AI personas debate any topic!",
            action: (
              <Button
                size="sm"
                variant="default"
                onClick={() => window.location.href = '/#pricing'}
              >
                Upgrade
              </Button>
            ),
          });
        } else {
          setDebateDialogOpen(true);
        }
      },
      description: 'Start AI debate (Plus/Pro)',
    },
    {
      key: 'p',
      ctrl: true,
      shift: true,
      callback: () => setPersonaSelectorOpen(true),
      description: 'Change AI persona',
    },
    {
      key: 'a',
      ctrl: true,
      shift: true,
      callback: () => setAnalyticsOpen(true),
      description: 'View analytics',
    },
    {
      key: 't',
      ctrl: true,
      shift: true,
      callback: () => {
        // Prompt Library is Plus/Pro feature only
        if (!user || user.plan === 'free') {
          toast({
            title: "Upgrade to Plus",
            description: "Prompt Template Library with 40+ professional templates is available on Plus and Pro plans.",
            action: (
              <Button
                size="sm"
                variant="default"
                onClick={() => window.location.href = '/#pricing'}
              >
                Upgrade
              </Button>
            ),
          });
        } else {
          setPromptLibraryOpen(true);
        }
      },
      description: 'Open prompt templates (Plus/Pro)',
    },
    {
      key: 'Escape',
      callback: () => {
        setSearchOpen(false);
        setShortcutsHelpOpen(false);
        setPersonaSelectorOpen(false);
        setDebateDialogOpen(false);
        setAnalyticsOpen(false);
        setPromptLibraryOpen(false);
      },
      description: 'Close dialogs',
    },
  ]);

  // Show loading while auth is being checked
  if (isLoadingAuth) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <SEOHead
        title="Chat with Fizz AI | Your Intelligent Assistant"
        description="Experience intelligent conversations with Fizz AI. Get homework help, code assistance, creative writing, and more with our advanced AI chat."
        url="https://fizzai.net/chat"
      />
      <div className="h-screen flex overflow-hidden bg-background">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? "w-64 md:w-80" : "w-0"
        } border-r border-border transition-all duration-300 flex flex-col bg-muted/30 absolute md:relative h-full z-10 md:z-0 shadow-lg md:shadow-none`}
      >
        {sidebarOpen && (
          <>
            <div className="p-2 md:p-4 border-b border-sidebar-border flex items-center justify-between gap-2">
              <Button
                onClick={handleNewChat}
                className="flex-1 justify-center md:justify-start gap-2 h-9 md:h-10"
                size="sm"
                data-testid="button-new-chat"
              >
                <Plus className="h-4 w-4" />
                <span className="hidden md:inline">New Chat</span>
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSidebarOpen(false)}
                className="h-9 w-9 flex-shrink-0"
                data-testid="button-close-sidebar"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <ScrollArea className="flex-1">
              <div className="p-2 space-y-1">
                {isLoadingConversations ? (
                  <div className="p-4 text-center text-sm text-muted-foreground">
                    Loading...
                  </div>
                ) : conversationsError ? (
                  <div className="p-4 text-center text-sm text-destructive">
                    Failed to load
                  </div>
                ) : conversations.length === 0 ? (
                  <div className="p-4 text-center text-sm text-muted-foreground">
                    No conversations yet
                  </div>
                ) : (
                  conversations.map((conversation) => {
                    const conversationPersona = personas.find(p => p.id === conversation.persona) || personas[0];
                    return (
                      <div
                        key={conversation.id}
                        className={`relative w-full rounded-md ${
                          currentConversationId === conversation.id
                            ? "bg-sidebar-accent"
                            : ""
                        }`}
                      >
                        <button
                          onClick={() => setCurrentConversationId(conversation.id)}
                          className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors hover-elevate ${
                            currentConversationId === conversation.id
                              ? "text-sidebar-accent-foreground"
                              : "text-sidebar-foreground"
                          }`}
                          data-testid={`conversation-${conversation.id}`}
                        >
                          <div className="flex items-start gap-2 pr-8">
                            <span className="text-base flex-shrink-0">{conversationPersona.icon}</span>
                            <span className="truncate">{conversation.title}</span>
                          </div>
                        </button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => handleDeleteConversation(conversation.id, e)}
                          className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
                          data-testid={`button-delete-conversation-${conversation.id}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    );
                  })
                )}
              </div>
            </ScrollArea>

            <div className="p-4 border-t border-sidebar-border">
              <Link href="/">
                <Button
                  variant="ghost"
                  className="w-full justify-start gap-2"
                  data-testid="button-home"
                >
                  <Home className="h-4 w-4" />
                  Home
                </Button>
              </Link>
            </div>
          </>
        )}
      </aside>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="h-16 border-b border-border flex items-center justify-between px-3 md:px-6 bg-background z-10">
          <div className="flex items-center gap-2 md:gap-3">
            {/* Show toggle only when sidebar is closed */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className={`transition-all duration-300 ${
                sidebarOpen ? 'opacity-0 pointer-events-none w-0' : 'opacity-100'
              }`}
              data-testid="button-toggle-sidebar"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <div className="flex items-center gap-1.5 md:gap-2">
              <Sparkles className="h-4 w-4 md:h-5 md:w-5" />
              <span className="text-base md:text-lg">Fizz</span>
            </div>
            <Link href="/#pricing" className="hidden sm:block">
              <Button
                size="sm"
                className="ml-2 md:ml-4 gap-2"
                data-testid="button-upgrade-pro"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span className="hidden md:inline">Upgrade to Pro</span>
                <span className="md:hidden">Pro</span>
              </Button>
            </Link>
          </div>
          <div className="flex items-center gap-1.5 md:gap-3">
            {!isAuthenticated && messageCount < MESSAGE_LIMIT && (
              <div className="text-xs md:text-sm text-muted-foreground hidden sm:block" data-testid="text-message-counter">
                <span className="hidden md:inline">{MESSAGE_LIMIT - messageCount} messages left</span>
                <span className="md:hidden">{MESSAGE_LIMIT - messageCount} left</span>
              </div>
            )}
            <Button
              onClick={() => setPersonaSelectorOpen(true)}
              variant="outline"
              size="sm"
              className="gap-1.5 md:gap-2 hidden sm:flex"
              data-testid="button-persona-select"
              title="Change AI persona"
            >
              <Bot className="h-3.5 w-3.5 md:h-4 md:w-4" />
              <span className="hidden md:inline">{personas.find(p => p.id === selectedPersona)?.name || "Fizz"}</span>
              <span className="md:hidden text-xs">Persona</span>
            </Button>
            <Button
              onClick={() => {
                if (isAuthenticated) {
                  setEditingPersona(undefined);
                  setPersonaCreatorOpen(true);
                } else {
                  // Prompt unauthenticated users to sign in
                  window.location.href = "/api/login";
                }
              }}
              variant="default"
              size="sm"
              className="gap-1.5 md:gap-2 hidden sm:flex"
              data-testid="button-create-persona-header"
            >
              <Plus className="h-3.5 w-3.5 md:h-4 md:w-4" />
              <span className="hidden md:inline">Create your Own</span>
              <span className="md:hidden text-xs">Create</span>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                // AI Debate is Plus/Pro feature only
                if (!user || user.plan === 'free') {
                  toast({
                    title: "Upgrade to Plus",
                    description: "AI Debate Mode is available on Plus and Pro plans. Watch two AI personas debate any topic!",
                    action: (
                      <Button
                        size="sm"
                        variant="default"
                        onClick={() => window.location.href = '/#pricing'}
                      >
                        Upgrade
                      </Button>
                    ),
                  });
                } else {
                  setDebateDialogOpen(true);
                }
              }}
              data-testid="button-start-debate"
              title="Start AI debate (Plus/Pro feature)"
            >
              <Swords className="h-4 w-4" />
            </Button>
            {messages.length > 0 && (
              <>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleCopyConversation}
                  data-testid="button-copy-conversation"
                  title="Copy entire conversation"
                >
                  <ClipboardCopy className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleExportMarkdown}
                  data-testid="button-export-markdown"
                  title="Download as Markdown"
                >
                  <Download className="h-4 w-4" />
                </Button>
                {isAuthenticated && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setAnalyticsOpen(true)}
                    data-testid="button-analytics"
                    title="View conversation analytics"
                  >
                    <BarChart3 className="h-4 w-4" />
                  </Button>
                )}
              </>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSearchOpen(true)}
              data-testid="button-search"
              title="Search conversations (Ctrl+K)"
            >
              <Search className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShortcutsHelpOpen(true)}
              data-testid="button-shortcuts-help"
              title="Keyboard shortcuts"
            >
              <Keyboard className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                // Prompt Library is Plus/Pro feature only
                if (!user || user.plan === 'free') {
                  toast({
                    title: "Upgrade to Plus",
                    description: "Prompt Template Library with 40+ professional templates is available on Plus and Pro plans.",
                    action: (
                      <Button
                        size="sm"
                        variant="default"
                        onClick={() => window.location.href = '/#pricing'}
                      >
                        Upgrade
                      </Button>
                    ),
                  });
                } else {
                  setPromptLibraryOpen(true);
                }
              }}
              data-testid="button-prompt-library"
              title="Prompt templates (Ctrl+Shift+T) - Plus/Pro feature"
            >
              <Sparkles className="h-4 w-4" />
            </Button>
            <ThemeToggle />
            {user && (
              <Link href="/profile">
                <Button variant="ghost" size="icon" data-testid="button-profile-chat">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user.profileImageUrl || undefined} alt={user.firstName || "User"} />
                    <AvatarFallback className="text-xs">
                      {user.firstName && user.lastName
                        ? `${user.firstName[0]}${user.lastName[0]}`.toUpperCase()
                        : user.email
                        ? user.email[0].toUpperCase()
                        : "U"}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </Link>
            )}
          </div>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-hidden">
          <div ref={scrollRef} className="h-full overflow-y-auto scroll-gpu crisp-text">
            <div className="max-w-4xl mx-auto px-6 py-8">
              {isLoadingMessages ? (
                <div className="flex flex-col items-center justify-center h-full min-h-[400px]">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
                  <p className="text-muted-foreground">Loading messages...</p>
                </div>
              ) : messagesError ? (
                <div className="flex flex-col items-center justify-center h-full min-h-[400px]">
                  <p className="text-destructive">Failed to load messages</p>
                </div>
              ) : messages.length === 0 ? (
                (() => {
                  // Get persona ID from conversation or selected persona
                  let personaId = selectedPersona;
                  if (currentConversationId && conversations.length > 0) {
                    const currentConv = conversations.find(c => c.id === currentConversationId);
                    if (currentConv && currentConv.persona) {
                      personaId = currentConv.persona;
                    }
                  }
                  
                  const currentPersona = getCurrentPersona(personaId, customPersonas);
                  
                  return (
                    <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-center">
                      <div className="text-7xl mb-4">{currentPersona.icon}</div>
                      <h2 className="text-2xl mb-2">
                        Hi! I'm {currentPersona.name}
                      </h2>
                      <p className="text-muted-foreground max-w-md mb-6">
                        {currentPersona.description}
                      </p>
                      {!currentPersona.isCustom && (
                        <div className="bg-muted/50 rounded-lg p-4 max-w-md text-sm text-left">
                          <p className="text-muted-foreground">
                            {personaId === 'general' && "I can help you with any task - from answering questions to solving problems. Just ask!"}
                            {personaId === 'code-expert' && "I'm here to help you write better code, debug issues, and build amazing software. Let's code!"}
                            {personaId === 'creative-writer' && "I'll help you craft compelling stories, polish your writing, and bring your creative ideas to life."}
                            {personaId === 'teacher' && "I'm here to help you learn at your own pace. No question is too simple - let's explore together!"}
                            {personaId === 'business-advisor' && "I'll help you make strategic decisions, grow your business, and achieve your goals."}
                            {personaId === 'wellness-coach' && "Let's work together on your health and fitness journey. I'm here to motivate and guide you!"}
                            {personaId === 'science-expert' && "I'll help you understand the science behind how things work. Let's explore the wonders of our universe!"}
                            {personaId === 'travel-guide' && "I'll help you plan unforgettable trips and discover amazing destinations. Where should we explore?"}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })()
              ) : (
                <div className="space-y-6" data-testid="messages-container">
                  {/* Render all messages with memoized component */}
                  {messages.map((message) => (
                    <MessageComponent
                      key={message.id}
                      message={message}
                      onCopy={handleCopy}
                      onSpeak={handleTextToSpeech}
                      speakingId={speakingMessageId}
                      onEdit={handleEdit}
                      onPin={handlePin}
                      onReact={handleReact}
                    />
                  ))}
                  {tempUserMessage && (
                    <div className="flex items-start justify-end">
                      <div className="inline-block max-w-[70%] bg-muted/50 dark:bg-muted/30 rounded-3xl px-4 py-2.5 w-fit">
                        {tempUserMessage.imageUrl && (
                          <img
                            src={tempUserMessage.imageUrl}
                            alt="Uploaded image"
                            className="rounded-xl max-w-full mb-2 max-h-64 object-contain"
                          />
                        )}
                        <p className="text-[15px] leading-relaxed whitespace-pre-wrap text-foreground">
                          {tempUserMessage.content}
                        </p>
                      </div>
                    </div>
                  )}
                  {(isStreaming || sendMessageMutation.isPending) && (
                    <motion.div 
                      ref={aiResponseRef}
                      className="flex items-start" 
                      data-testid="ai-response-container"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ 
                        duration: 0.3,
                        ease: [0.25, 0.46, 0.45, 0.94]
                      }}
                    >
                      <div className="flex flex-col gap-2 max-w-[70%]">
                        {generatedImageUrl && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.3 }}
                          >
                            <img
                              src={generatedImageUrl}
                              alt="Generated image"
                              className="rounded-xl max-w-full mb-2 border border-border"
                              data-testid="generated-image"
                            />
                          </motion.div>
                        )}
                        {streamingMessage ? (
                          <div className="text-[15px] leading-relaxed max-w-none streaming-text-container">
                            <div className="whitespace-pre-wrap break-words">
                              {streamingMessage}
                            </div>
                            <span 
                              className="inline-block w-[3px] h-[18px] bg-foreground ml-1 align-middle typewriter-cursor"
                              data-testid="streaming-cursor"
                            />
                          </div>
                        ) : (
                          <div className="flex items-center py-4 px-2" data-testid="typing-indicator">
                            <div className="w-5 h-5 rounded-full border border-foreground fizz-bubble-modern" />
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                  
                  {/* Follow-up Suggestions */}
                  {!isStreaming && followUpSuggestions.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                      className="flex flex-wrap gap-2 pt-4"
                      data-testid="suggestions-container"
                    >
                      {followUpSuggestions.map((suggestion, index) => (
                        <Button
                          key={index}
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            handleSend(suggestion);
                          }}
                          className="rounded-full text-xs hover-elevate"
                          data-testid={`button-suggestion-${index}`}
                        >
                          {suggestion}
                        </Button>
                      ))}
                    </motion.div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Input Area */}
        <div className="border-t border-border bg-background p-3 md:p-6">
          <div className="max-w-4xl mx-auto">
            {/* Rotating Questions */}
            <RotatingQuestions onQuestionClick={(question) => {
              setInput(question);
              textareaRef.current?.focus();
            }} />
            
            {selectedImage && (
              <div className="mb-4 relative inline-block">
                <img
                  src={selectedImage}
                  alt="Preview"
                  className="rounded-lg max-h-32 object-contain border border-border"
                  data-testid="image-preview"
                />
                <Button
                  size="icon"
                  variant="destructive"
                  className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                  onClick={() => setSelectedImage(null)}
                  data-testid="button-remove-image"
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            )}
            <div className="relative flex items-end gap-1 md:gap-2">
              <div className="flex gap-0.5 md:gap-1">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImageUpload}
                  accept="image/*"
                  className="hidden"
                  data-testid="input-file"
                />
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={sendMessageMutation.isPending}
                  className="hover:bg-transparent h-9 w-9 md:h-10 md:w-10"
                  data-testid="button-upload-image"
                >
                  <svg
                    className="h-4 w-4 md:h-5 md:w-5 text-black dark:text-white"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                    <circle cx="9" cy="9" r="2" />
                    <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                  </svg>
                </Button>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  onClick={() => setCameraOpen(true)}
                  disabled={sendMessageMutation.isPending}
                  className="hover:bg-transparent h-9 w-9 md:h-10 md:w-10"
                  data-testid="button-camera"
                >
                  <svg
                    className="h-4 w-4 md:h-5 md:w-5 text-black dark:text-white"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
                    <circle cx="12" cy="13" r="3" />
                    <path d="M21 15h-2" opacity="0.5" />
                  </svg>
                </Button>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  onClick={handleSpeechToText}
                  disabled={sendMessageMutation.isPending}
                  className={`hover:bg-transparent h-9 w-9 md:h-10 md:w-10 ${isListening ? 'animate-pulse' : ''}`}
                  data-testid="button-speech-to-text"
                >
                  {isListening ? (
                    <MicOff className="h-4 w-4 md:h-5 md:w-5 text-red-500" />
                  ) : (
                    <Mic className="h-4 w-4 md:h-5 md:w-5 text-black dark:text-white" />
                  )}
                </Button>
              </div>
              
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                className="flex-1 relative"
              >
                <Textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  onPaste={handlePaste}
                  placeholder="Message Fizz..."
                  className="resize-none pr-12 md:pr-16 min-h-[48px] md:min-h-[56px] max-h-[200px] rounded-3xl border-border w-full text-sm md:text-base"
                  rows={1}
                  data-testid="input-message"
                />
                
                <motion.div 
                  className="absolute right-1.5 md:right-2 bottom-1.5 md:bottom-2"
                  whileTap={{ scale: 0.92 }} 
                  whileHover={{ scale: 1.05 }}
                  transition={{ type: "spring", stiffness: 400, damping: 17 }}
                >
                  <Button
                    type="submit"
                    disabled={(!input.trim() && !selectedImage) || sendMessageMutation.isPending || isStreaming || isSendingRef.current}
                    className="h-9 w-9 md:h-11 md:w-11 rounded-full bg-foreground hover:bg-foreground/90 flex-shrink-0"
                    data-testid="button-send"
                  >
                    <motion.div
                      className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-white"
                      initial={{ scale: 1 }}
                      whileHover={{ scale: 1.5 }}
                      animate={{ scale: sendMessageMutation.isPending ? [1, 1.2, 1] : 1 }}
                      transition={{ 
                        repeat: sendMessageMutation.isPending ? Infinity : 0,
                        duration: sendMessageMutation.isPending ? 1 : 0.2,
                        ease: "easeInOut"
                      }}
                    />
                  </Button>
                </motion.div>
              </form>
            </div>
            
            {/* AI Disclaimer */}
            <div className="mt-2 md:mt-3 text-center">
              <p className="text-[10px] md:text-xs text-muted-foreground">
                Fizz can make mistakes. Check important info.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Camera Modal */}
      <CameraModal
        open={cameraOpen}
        onClose={() => setCameraOpen(false)}
        onCapture={handleCameraCapture}
      />

      {/* Persona Selector Dialog */}
      <Dialog open={personaSelectorOpen} onOpenChange={setPersonaSelectorOpen}>
        <DialogContent className="max-w-[95vw] sm:max-w-3xl max-h-[85vh] !top-[50%] !left-[50%] !-translate-x-1/2 !-translate-y-1/2 overflow-y-auto scroll-gpu" data-testid="dialog-persona-selector">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Bot className="h-5 w-5" />
              Choose Your AI Persona
            </DialogTitle>
            <DialogDescription>
              Select an AI persona to match your needs. Each has unique expertise and communication style.
              {!isAuthenticated && <span className="block mt-2 text-primary text-sm">Free users have access to 4 core personas. Sign in for all 8 personas + unlimited custom personas with Plus/Pro!</span>}
              {isAuthenticated && user?.plan === 'free' && <span className="block mt-2 text-primary text-sm">You have access to all 8 personas! Upgrade to Plus for unlimited custom personas.</span>}
            </DialogDescription>
          </DialogHeader>

          {/* Create Custom Persona Button - Plus/Pro feature */}
          <Button
            onClick={() => {
              if (!isAuthenticated) {
                // Redirect to sign in
                window.location.href = "/api/login";
                return;
              }
              
              // Check if user has Plus or Pro plan
              if (!user || user.plan === 'free') {
                toast({
                  title: "Upgrade to Plus",
                  description: "Unlimited custom personas are available on Plus and Pro plans. Create AI personalities tailored to your exact needs!",
                  action: (
                    <Button
                      size="sm"
                      variant="default"
                      onClick={() => window.location.href = '/#pricing'}
                    >
                      Upgrade
                    </Button>
                  ),
                });
                return;
              }
              
              setPersonaSelectorOpen(false);
              setEditingPersona(undefined);
              setPersonaCreatorOpen(true);
            }}
            variant="outline"
            className="w-full mt-4"
            data-testid="button-create-own-persona"
          >
            <Plus className="h-4 w-4 mr-2" />
            Create your Own
            {!isAuthenticated && <span className="ml-2 text-xs text-muted-foreground">(Sign in required)</span>}
            {isAuthenticated && user?.plan === 'free' && <span className="ml-2 text-xs text-muted-foreground">(Plus/Pro)</span>}
          </Button>

          {/* Default Personas */}
          <div className="space-y-4 mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(isAuthenticated ? personas : personas.slice(0, 4)).map((persona) => (
                <motion.button
                  key={persona.id}
                  onClick={() => handlePersonaSelect(persona.id)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="text-left p-4 rounded-lg border border-border hover-elevate active-elevate-2 transition-all"
                  data-testid={`persona-${persona.id}`}
                >
                  <div className="flex items-start gap-3">
                    <div className="text-3xl flex-shrink-0">{persona.icon}</div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-base mb-1">{persona.name}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {persona.description}
                      </p>
                    </div>
                  </div>
                </motion.button>
              ))}
            </div>

            {/* Custom Personas Section - Only for authenticated users */}
            {isAuthenticated && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm text-muted-foreground">Custom Personas</h3>
                  <Button
                    onClick={() => {
                      // Check if user has Plus or Pro plan
                      if (!user || user.plan === 'free') {
                        toast({
                          title: "Upgrade to Plus",
                          description: "Unlimited custom personas are available on Plus and Pro plans. Create AI personalities tailored to your exact needs!",
                          action: (
                            <Button
                              size="sm"
                              variant="default"
                              onClick={() => window.location.href = '/#pricing'}
                            >
                              Upgrade
                            </Button>
                          ),
                        });
                        return;
                      }
                      
                      setEditingPersona(undefined);
                      setPersonaCreatorOpen(true);
                    }}
                    size="sm"
                    variant="outline"
                    data-testid="button-create-persona"
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Create
                  </Button>
                </div>

                {customPersonas.length === 0 ? (
                  <div className="text-center py-6 text-sm text-muted-foreground border border-dashed rounded-lg">
                    No custom personas yet. Create one to get started!
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {customPersonas.map((persona) => (
                      <div
                        key={persona.id}
                        className="relative group rounded-lg border border-border hover-elevate transition-all"
                      >
                        <button
                          onClick={() => handlePersonaSelect(`custom-${persona.id}`)}
                          className="text-left p-4 w-full"
                          data-testid={`persona-custom-${persona.id}`}
                        >
                          <div className="flex items-start gap-3">
                            <div className="text-3xl flex-shrink-0">{persona.icon}</div>
                            <div className="flex-1 min-w-0">
                              <h3 className="text-base mb-1">{persona.name}</h3>
                              <p className="text-sm text-muted-foreground line-clamp-2">
                                {persona.description}
                              </p>
                            </div>
                          </div>
                        </button>
                        <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditPersona(persona);
                            }}
                            className="h-7 w-7"
                            data-testid={`button-edit-${persona.id}`}
                          >
                            <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                            </svg>
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeletePersona(persona.id);
                            }}
                            className="h-7 w-7 text-destructive hover:text-destructive"
                            data-testid={`button-delete-${persona.id}`}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Persona Creator Dialog */}
      <PersonaCreator
        open={personaCreatorOpen}
        onOpenChange={handlePersonaCreatorClose}
        persona={editingPersona}
        onSuccess={handlePersonaCreatorClose}
      />

      {/* Sign-Up Dialog */}
      <Dialog open={signUpDialogOpen} onOpenChange={setSignUpDialogOpen}>
        <DialogContent className="max-w-md" data-testid="dialog-signup-required">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              Create an Account to Continue
            </DialogTitle>
            <DialogDescription>
              You've reached your limit of {MESSAGE_LIMIT} free messages. Create an account to continue chatting with unlimited messages!
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div className="bg-muted/50 rounded-lg p-4 space-y-2">
              <p className="text-sm">Sign in with Google and unlock:</p>
              <ul className="space-y-1.5 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-primary" />
                  Unlimited messages forever
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-primary" />
                  Persistent conversation history
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-primary" />
                  Access to all 8 AI personas
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-primary" />
                  Create custom AI personas
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-primary" />
                  Image upload & camera support
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-primary" />
                  Markdown formatting support
                </li>
              </ul>
            </div>
            <div className="flex gap-3">
              <GoogleSignInButton 
                onClick={() => {
                  window.location.href = "/api/login";
                }}
                className="flex-1"
              />
              <Button
                variant="outline"
                onClick={() => setSignUpDialogOpen(false)}
                data-testid="button-cancel-signup"
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* AI Debate Dialog */}
      <Dialog open={debateDialogOpen} onOpenChange={setDebateDialogOpen}>
        <DialogContent className="max-w-2xl" data-testid="dialog-debate">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Swords className="h-5 w-5" />
              Start an AI Debate
            </DialogTitle>
            <DialogDescription>
              Select two AI personas and watch them debate any topic through 3 rounds of arguments and rebuttals.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Persona 1</label>
                <select
                  value={debatePersona1}
                  onChange={(e) => setDebatePersona1(e.target.value)}
                  className="w-full p-2 rounded-md border border-border bg-background text-sm"
                  data-testid="select-debate-persona-1"
                >
                  {personas.map((persona) => (
                    <option 
                      key={persona.id} 
                      value={persona.id}
                      disabled={persona.id === debatePersona2}
                    >
                      {persona.icon} {persona.name}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-muted-foreground mt-1">
                  {personas.find(p => p.id === debatePersona1)?.description || "Select a persona"}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Persona 2</label>
                <select
                  value={debatePersona2}
                  onChange={(e) => setDebatePersona2(e.target.value)}
                  className="w-full p-2 rounded-md border border-border bg-background text-sm"
                  data-testid="select-debate-persona-2"
                >
                  {personas.map((persona) => (
                    <option 
                      key={persona.id} 
                      value={persona.id}
                      disabled={persona.id === debatePersona1}
                    >
                      {persona.icon} {persona.name}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-muted-foreground mt-1">
                  {personas.find(p => p.id === debatePersona2)?.description || "Select a persona"}
                </p>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Debate Topic</label>
              <Textarea
                placeholder="Enter any debate topic..."
                value={debateTopic}
                onChange={(e) => setDebateTopic(e.target.value)}
                className="min-h-[80px]"
                data-testid="input-debate-topic"
              />
              <div className="flex flex-wrap gap-2 mt-2">
                <p className="text-xs text-muted-foreground w-full">Quick ideas:</p>
                {[
                  "Should AI development be regulated?",
                  "Is remote work better than office work?",
                  "Are NFTs the future of digital ownership?",
                  "Should social media companies be held liable for content?",
                  "Is Python or JavaScript better for beginners?"
                ].map((topic, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    size="sm"
                    onClick={() => setDebateTopic(topic)}
                    className="text-xs h-7"
                  >
                    {topic}
                  </Button>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setDebateDialogOpen(false)}
                data-testid="button-cancel-debate"
              >
                Cancel
              </Button>
              <Button
                onClick={() => {
                  if (!debateTopic.trim()) {
                    toast({
                      title: "Topic required",
                      description: "Please enter a debate topic",
                      variant: "destructive",
                    });
                    return;
                  }
                  if (debatePersona1 === debatePersona2) {
                    toast({
                      title: "Different personas required",
                      description: "Please select two different personas for the debate",
                      variant: "destructive",
                    });
                    return;
                  }
                  // Start debate
                  setDebateDialogOpen(false);
                  // Create new conversation for debate
                  createConversationMutation.mutate("general", {
                    onSuccess: async (conv: Conversation) => {
                      // Navigate to the new conversation immediately
                      setLocation(`/chat/${conv.id}`);
                      setIsDebating(true);
                      try {
                        // Stream debate responses in real-time
                        const response = await fetch("/api/debate", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            conversationId: conv.id,
                            topic: debateTopic,
                            persona1: debatePersona1,
                            persona2: debatePersona2,
                          }),
                        });

                        if (!response.ok) {
                          throw new Error("Failed to start debate");
                        }

                        const reader = response.body?.getReader();
                        const decoder = new TextDecoder();
                        let buffer = "";

                        if (!reader) throw new Error("No response stream");

                        while (true) {
                          const { done, value } = await reader.read();
                          if (done) break;

                          buffer += decoder.decode(value, { stream: true });
                          const lines = buffer.split("\n\n");
                          buffer = lines.pop() || "";

                          for (const line of lines) {
                            if (line.startsWith("data: ")) {
                              const event = JSON.parse(line.slice(6));
                              
                              if (event.type === "speaker") {
                                // New speaker - maybe show speaker indicator in future
                              } else if (event.type === "token") {
                                // Debate token streamed - could display in real-time
                              } else if (event.type === "complete") {
                                // Debate finished
                              }
                            }
                          }
                        }

                        setIsDebating(false);
                        queryClient.invalidateQueries({ queryKey: ["/api/messages", conv.id] });
                        queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
                        toast({
                          title: "Debate complete!",
                          description: "The AI personas have finished their debate",
                        });
                      } catch (error: any) {
                        setIsDebating(false);
                        console.error("Debate error:", error);
                        toast({
                          title: "Debate Failed",
                          description: error.message || "Failed to generate debate. Please try again.",
                          variant: "destructive",
                        });
                      }
                    },
                  });
                }}
                disabled={isDebating}
                data-testid="button-start-debate-confirm"
              >
                {isDebating ? "Debating..." : "Start Debate"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Conversation Analytics */}
      {analyticsOpen && (
        <ConversationAnalytics
          messages={messages}
          onClose={() => setAnalyticsOpen(false)}
        />
      )}

      {/* Conversation Search */}
      <ConversationSearch
        open={searchOpen}
        onOpenChange={setSearchOpen}
        onSelectResult={handleSearchResultSelect}
      />

      {/* Keyboard Shortcuts Help */}
      <Dialog open={shortcutsHelpOpen} onOpenChange={setShortcutsHelpOpen}>
        <DialogContent className="max-w-md" data-testid="dialog-shortcuts-help">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Keyboard className="h-5 w-5" />
              Keyboard Shortcuts
            </DialogTitle>
            <DialogDescription>
              Use these shortcuts to navigate Fizz faster
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            {KEYBOARD_SHORTCUTS_LIST.map((shortcut, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-2 rounded-md hover-elevate"
              >
                <span className="text-sm text-muted-foreground">
                  {shortcut.description}
                </span>
                <Badge variant="outline" className="font-mono text-xs">
                  {shortcut.keys}
                </Badge>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Prompt Library */}
      <PromptLibrary
        open={promptLibraryOpen}
        onOpenChange={setPromptLibraryOpen}
        onUsePrompt={handleUsePrompt}
      />
    </div>
    </>
  );
}
