import { useAuth } from "@/hooks/useAuth";
import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { SEOHead } from "@/components/seo-head";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { LogOut, Crown, Sparkles, Zap, Plus, X, Brain, Settings2, Save } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";

export default function Profile() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();
  const [memoryItems, setMemoryItems] = useState<string[]>([]);
  const [newMemoryItem, setNewMemoryItem] = useState("");
  const [preferences, setPreferences] = useState<Record<string, any>>({});

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      window.location.href = "/api/login";
    }
  }, [isAuthenticated, isLoading]);

  useEffect(() => {
    if (user) {
      setMemoryItems((user.memory as string[]) || []);
      setPreferences((user.preferences as Record<string, any>) || {});
    }
  }, [user]);

  const updateMemoryMutation = useMutation({
    mutationFn: async (memory: string[]) => {
      return await apiRequest("PUT", "/api/user/memory", { memory });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Memory Updated",
        description: "Your AI memory has been saved successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Update Failed",
        description: "Failed to update AI memory. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updatePreferencesMutation = useMutation({
    mutationFn: async (newPreferences: Record<string, any>) => {
      return await apiRequest("PUT", "/api/user/preferences", { preferences: newPreferences });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Preferences Updated",
        description: "Your preferences have been saved successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Update Failed",
        description: "Failed to update preferences. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleAddMemoryItem = () => {
    if (newMemoryItem.trim()) {
      const updated = [...memoryItems, newMemoryItem.trim()];
      setMemoryItems(updated);
      setNewMemoryItem("");
      updateMemoryMutation.mutate(updated);
    }
  };

  const handleRemoveMemoryItem = (index: number) => {
    const updated = memoryItems.filter((_, i) => i !== index);
    setMemoryItems(updated);
    updateMemoryMutation.mutate(updated);
  };

  // Show loading while auth is being checked
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Don't render profile UI if not authenticated (redirect will happen)
  if (!isAuthenticated || !user) {
    return null;
  }

  const getPlanIcon = () => {
    switch (user.plan) {
      case "pro":
        return <Crown className="w-4 h-4" />;
      case "premium":
        return <Sparkles className="w-4 h-4" />;
      default:
        return <Zap className="w-4 h-4" />;
    }
  };

  const getPlanColor = () => {
    switch (user.plan) {
      case "pro":
        return "bg-gradient-to-r from-purple-500 to-pink-500";
      case "premium":
        return "bg-gradient-to-r from-blue-500 to-cyan-500";
      default:
        return "bg-gradient-to-r from-gray-400 to-gray-600";
    }
  };

  const getInitials = () => {
    if (user.firstName && user.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    }
    if (user.email) {
      return user.email[0].toUpperCase();
    }
    return "U";
  };

  return (
    <>
      <SEOHead
        title="My Profile | Fizz AI"
        description="Manage your Fizz AI account settings, subscription, and personalized AI preferences."
        url="https://fizzai.net/profile"
      />
      <div className="min-h-screen bg-background">
      <div className="container max-w-4xl mx-auto py-8 px-4">
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl tracking-tight">Profile</h1>
            <p className="text-muted-foreground mt-1">
              Manage your account settings and preferences
            </p>
          </div>

          <Card data-testid="card-profile-info">
            <CardHeader>
              <CardTitle>Account Information</CardTitle>
              <CardDescription>Your personal details and plan</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-4">
                <Avatar className="h-20 w-20" data-testid="avatar-user">
                  <AvatarImage src={user.profileImageUrl || undefined} alt={user.firstName || "User"} />
                  <AvatarFallback className="text-lg">{getInitials()}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h3 className="text-xl" data-testid="text-user-name">
                    {user.firstName && user.lastName
                      ? `${user.firstName} ${user.lastName}`
                      : user.email || "User"}
                  </h3>
                  <p className="text-muted-foreground" data-testid="text-user-email">{user.email}</p>
                  <div className="mt-2">
                    <Badge className={`${getPlanColor()} text-white border-0`} data-testid="badge-plan">
                      <span className="mr-1">{getPlanIcon()}</span>
                      {user.plan.charAt(0).toUpperCase() + user.plan.slice(1)} Plan
                    </Badge>
                  </div>
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="text-base mt-1" data-testid="text-email-detail">{user.email || "Not provided"}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Member Since</p>
                  <p className="text-base mt-1" data-testid="text-member-since">
                    {user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    }) : "Unknown"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-plan-features">
            <CardHeader>
              <CardTitle>Plan Features</CardTitle>
              <CardDescription>What you get with your current plan</CardDescription>
            </CardHeader>
            <CardContent>
              {user.plan === "free" && (
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2"></div>
                    <p className="text-sm">Limited AI chat responses</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2"></div>
                    <p className="text-sm">Basic image analysis</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground mt-2"></div>
                    <p className="text-sm text-muted-foreground">No priority support</p>
                  </div>
                </div>
              )}
              {user.plan === "premium" && (
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2"></div>
                    <p className="text-sm">Unlimited AI chat responses</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2"></div>
                    <p className="text-sm">Advanced image analysis</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2"></div>
                    <p className="text-sm">Priority support</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2"></div>
                    <p className="text-sm">Export conversations</p>
                  </div>
                </div>
              )}
              {user.plan === "pro" && (
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2"></div>
                    <p className="text-sm">Everything in Premium</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2"></div>
                    <p className="text-sm">Advanced AI models (GPT-5)</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2"></div>
                    <p className="text-sm">API access</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2"></div>
                    <p className="text-sm">Custom AI training</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card data-testid="card-ai-memory">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="w-5 h-5" />
                AI Memory
              </CardTitle>
              <CardDescription>
                Help Fizz remember important facts about you. These details will be shared with the AI in every conversation.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                {memoryItems.length > 0 ? (
                  <div className="space-y-2">
                    {memoryItems.map((item, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-2 p-3 rounded-lg border bg-card hover-elevate"
                        data-testid={`memory-item-${index}`}
                      >
                        <p className="flex-1 text-sm">{item}</p>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleRemoveMemoryItem(index)}
                          data-testid={`button-remove-memory-${index}`}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6 text-muted-foreground">
                    <Brain className="w-12 h-12 mx-auto mb-3 opacity-20" />
                    <p className="text-sm">No memory items yet. Add facts about yourself to help Fizz provide better responses.</p>
                  </div>
                )}
                
                <div className="flex gap-2">
                  <Input
                    placeholder="e.g., I'm a teacher, I live in NYC, I prefer Python..."
                    value={newMemoryItem}
                    onChange={(e) => setNewMemoryItem(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleAddMemoryItem();
                      }
                    }}
                    data-testid="input-new-memory"
                  />
                  <Button
                    onClick={handleAddMemoryItem}
                    disabled={!newMemoryItem.trim() || updateMemoryMutation.isPending}
                    data-testid="button-add-memory"
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-account-actions">
            <CardHeader>
              <CardTitle>Account Actions</CardTitle>
              <CardDescription>Manage your account</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {user.plan === "free" && (
                <Button 
                  className="w-full" 
                  size="lg"
                  data-testid="button-upgrade-plan"
                  onClick={() => {
                    window.location.href = "/#pricing";
                  }}
                >
                  <Sparkles className="mr-2 h-4 w-4" />
                  Upgrade to Plus - $4.99/month
                </Button>
              )}
              {(user.plan === "premium" || user.plan === "plus") && (
                <Button 
                  className="w-full" 
                  size="lg"
                  data-testid="button-upgrade-pro"
                  onClick={() => {
                    window.location.href = "/#pricing";
                  }}
                >
                  <Crown className="mr-2 h-4 w-4" />
                  Upgrade to Pro - $14.99/month
                </Button>
              )}
              <Button
                variant="outline"
                className="w-full"
                onClick={() => {
                  window.location.href = "/api/logout";
                }}
                data-testid="button-logout"
              >
                <LogOut className="mr-2 h-4 w-4" />
                Log Out
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
      </div>
    </>
  );
}
