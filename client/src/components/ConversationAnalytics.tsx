import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BarChart, MessageSquare, Clock, TrendingUp, X } from "lucide-react";
import type { Message } from "@shared/schema";
import { useMemo } from "react";

interface ConversationAnalyticsProps {
  messages: Message[];
  onClose: () => void;
}

export function ConversationAnalytics({ messages, onClose }: ConversationAnalyticsProps) {
  const analytics = useMemo(() => {
    const userMessages = messages.filter(m => m.role === "user");
    const aiMessages = messages.filter(m => m.role === "assistant");
    
    const totalWords = messages.reduce((sum, m) => sum + m.content.split(/\s+/).length, 0);
    const avgUserMessageLength = userMessages.length > 0
      ? Math.round(userMessages.reduce((sum, m) => sum + m.content.length, 0) / userMessages.length)
      : 0;
    const avgAiMessageLength = aiMessages.length > 0
      ? Math.round(aiMessages.reduce((sum, m) => sum + m.content.length, 0) / aiMessages.length)
      : 0;
    
    const firstMessage = messages[0];
    const lastMessage = messages[messages.length - 1];
    const conversationDuration = firstMessage && lastMessage
      ? Math.round((new Date(lastMessage.createdAt).getTime() - new Date(firstMessage.createdAt).getTime()) / 1000 / 60)
      : 0;
    
    const allWords = messages
      .map(m => m.content.toLowerCase())
      .join(' ')
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter(word => word.length > 4);
    
    const wordFreq: Record<string, number> = {};
    allWords.forEach(word => {
      wordFreq[word] = (wordFreq[word] || 0) + 1;
    });
    
    const commonWords = Object.entries(wordFreq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([word, count]) => ({ word, count }));
    
    const pinnedCount = messages.filter(m => m.isPinned === "true").length;
    const reactedCount = messages.filter(m => {
      let reactions: any[] = [];
      if (Array.isArray(m.reactions)) {
        reactions = m.reactions;
      } else if (typeof m.reactions === 'string') {
        try {
          const parsed = JSON.parse(m.reactions);
          reactions = Array.isArray(parsed) ? parsed : [];
        } catch {
          reactions = [];
        }
      }
      return reactions.length > 0;
    }).length;
    
    return {
      totalMessages: messages.length,
      userMessages: userMessages.length,
      aiMessages: aiMessages.length,
      totalWords,
      avgUserMessageLength,
      avgAiMessageLength,
      conversationDuration,
      commonWords,
      pinnedCount,
      reactedCount,
    };
  }, [messages]);
  
  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Card className="max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <BarChart className="h-5 w-5" />
            <h2 className="text-2xl font-semibold">Conversation Analytics</h2>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            data-testid="button-close-analytics"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <MessageSquare className="h-4 w-4 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Total Messages</p>
            </div>
            <p className="text-3xl font-bold">{analytics.totalMessages}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {analytics.userMessages} from you, {analytics.aiMessages} from AI
            </p>
          </Card>
          
          <Card className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Total Words</p>
            </div>
            <p className="text-3xl font-bold">{analytics.totalWords.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground mt-1">
              Avg {Math.round(analytics.totalWords / analytics.totalMessages)} words per message
            </p>
          </Card>
          
          <Card className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Duration</p>
            </div>
            <p className="text-3xl font-bold">{analytics.conversationDuration}</p>
            <p className="text-xs text-muted-foreground mt-1">minutes</p>
          </Card>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <h3 className="text-sm font-medium mb-3">Message Length</h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Your average:</span>
                <span className="font-medium">{analytics.avgUserMessageLength} characters</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">AI average:</span>
                <span className="font-medium">{analytics.avgAiMessageLength} characters</span>
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="text-sm font-medium mb-3">Engagement</h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Pinned messages:</span>
                <Badge variant="secondary">{analytics.pinnedCount}</Badge>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Messages with reactions:</span>
                <Badge variant="secondary">{analytics.reactedCount}</Badge>
              </div>
            </div>
          </div>
        </div>
        
        <div>
          <h3 className="text-sm font-medium mb-3">Most Common Words</h3>
          <div className="flex flex-wrap gap-2">
            {analytics.commonWords.map(({ word, count }) => (
              <Badge
                key={word}
                variant="secondary"
                className="text-sm"
                data-testid={`word-${word}`}
              >
                {word} ({count})
              </Badge>
            ))}
          </div>
        </div>
        
        <div className="mt-6 p-4 bg-muted/30 rounded-lg">
          <p className="text-sm text-muted-foreground">
            💡 <span className="font-medium">Pro tip:</span> Pin important messages to highlight key insights from your conversation. Edit messages to explore different conversation paths!
          </p>
        </div>
      </Card>
    </div>
  );
}
