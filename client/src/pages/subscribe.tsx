import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, AlertCircle } from "lucide-react";
import { useQuery } from '@tanstack/react-query';
import { SEOHead } from "@/components/seo-head";

export default function Subscribe() {
  // Version indicator for cache debugging
  const PAGE_VERSION = "v2.0-fixed";
  console.log('[Subscribe] Page loaded, version:', PAGE_VERSION);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  // Check if user is authenticated
  const { data: user, isLoading: isLoadingUser } = useQuery<{ id: string; email: string } | null>({
    queryKey: ['/api/auth/user'],
  });

  // Get plan from URL params
  const urlParams = new URLSearchParams(window.location.search);
  const plan = urlParams.get('plan') || 'Plus';
  
  // Validate plan - redirect if invalid
  useEffect(() => {
    if (!['Plus', 'Pro'].includes(plan)) {
      setLoading(false);
      setError("Invalid plan selected. Redirecting to pricing...");
      toast({
        title: "Invalid Plan",
        description: "The selected plan is not valid. Redirecting to pricing...",
        variant: "destructive",
      });
      setTimeout(() => {
        setLocation('/#pricing');
      }, 2000);
    }
  }, [plan, setLocation, toast]);
  
  const planPrice = plan === 'Plus' ? '$4.99/month' : '$14.99/month';

  useEffect(() => {
    // Skip if plan is invalid
    if (!['Plus', 'Pro'].includes(plan)) {
      console.log('[Subscribe] Invalid plan:', plan);
      return;
    }

    // Wait for user query to complete
    if (isLoadingUser) {
      console.log('[Subscribe] Loading user...');
      return;
    }

    // Check if user is authenticated
    if (!user) {
      console.log('[Subscribe] User not authenticated, showing error');
      setLoading(false);
      setError("Please sign in with Google to subscribe to a plan.");
      toast({
        title: "Sign In Required",
        description: "You must sign in with Google before subscribing.",
        variant: "default",
      });
      setTimeout(() => {
        setLocation('/#pricing');
      }, 2000);
      return;
    }

    console.log('[Subscribe] Starting checkout session creation for plan:', plan);
    console.log('[Subscribe] User authenticated:', user.email);
    
    // Create checkout session and redirect to Stripe
    fetch("/api/create-checkout-session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ plan }),
    })
      .then(async (response) => {
        console.log('[Subscribe] Received response:', response.status, response.statusText);
        const data = await response.json();
        console.log('[Subscribe] Response data:', data);
        
        if (!response.ok) {
          throw new Error(data.error || "Failed to initialize payment");
        }
        
        // Store checkout URL and show continue button
        if (data.url) {
          console.log('[Subscribe] ✅ SUCCESS! Received checkout URL');
          console.log('[Subscribe] Setting checkoutUrl state to:', data.url);
          
          // Show continue button instead of auto-redirect (prevents popup blocker issues)
          setCheckoutUrl(data.url);
          setLoading(false);
          console.log('[Subscribe] State updated - loading=false, checkoutUrl set');
        } else {
          throw new Error("No checkout URL received");
        }
      })
      .catch((err) => {
        console.error("Checkout session error:", err);
        
        // Always clear loading state on error
        setLoading(false);
        
        // Handle specific error cases
        if (err.message?.includes("already have an active subscription")) {
          setError("You already have an active subscription. Redirecting to profile...");
          toast({
            title: "Active Subscription",
            description: "You already have an active subscription.",
            variant: "default",
          });
          setTimeout(() => {
            setLocation('/profile');
          }, 2000);
        } else if (err.message?.includes("Unauthorized") || err.message?.includes("401") || err.message?.includes("sign in")) {
          setError("Please sign in with Google to subscribe to a plan.");
          toast({
            title: "Sign In Required",
            description: "You must sign in with Google to subscribe.",
            variant: "default",
          });
          setTimeout(() => {
            setLocation('/#pricing');
          }, 2000);
        } else {
          // Generic error
          setError(err.message || "Failed to initialize payment. Please try again.");
          toast({
            title: "Payment Error",
            description: err.message || "Failed to initialize payment. Please try again.",
            variant: "destructive",
          });
          setTimeout(() => {
            setLocation('/#pricing');
          }, 3000);
        }
      });
  }, [plan, user, isLoadingUser, toast, setLocation]);

  // Show checkout button if URL is ready
  if (checkoutUrl) {
    console.log('[Subscribe] Rendering CHECKOUT BUTTON view');
    return (
      <>
        <SEOHead
          title={`Subscribe to Fizz ${plan} | Fizz AI`}
          description={`Subscribe to Fizz ${plan} at ${planPrice}. Get access to advanced AI features, custom personas, AI Debate Mode, and more.`}
          url={`https://fizzai.net/subscribe?plan=${plan}`}
        />
        <div className="min-h-screen flex items-center justify-center bg-background p-6">
          <Card className="max-w-md w-full p-8 text-center space-y-6">
          {/* Version indicator for debugging */}
          <div className="text-xs text-muted-foreground mb-2">Page Version: v2.0-fixed</div>
          <div>
            <h2 className="text-2xl mb-2">Ready to Subscribe</h2>
            <p className="text-muted-foreground">Click the button below to continue to secure checkout</p>
          </div>
          
          <div className="space-y-3">
            <Button 
              onClick={() => window.location.href = checkoutUrl} 
              className="w-full"
              size="lg"
              data-testid="button-continue-checkout"
            >
              Continue to Payment
            </Button>
            
            <p className="text-xs text-muted-foreground">
              You'll be redirected to Stripe's secure payment page
            </p>
          </div>
          
          <Button 
            onClick={() => setLocation('/#pricing')} 
            variant="ghost"
            className="w-full" 
            data-testid="button-cancel-checkout"
          >
            Cancel
          </Button>
        </Card>
        </div>
      </>
    );
  }

  if (loading) {
    return (
      <>
        <SEOHead
          title={`Subscribe to Fizz ${plan} | Fizz AI`}
          description={`Subscribe to Fizz ${plan} at ${planPrice}. Get access to advanced AI features, custom personas, AI Debate Mode, and more.`}
          url={`https://fizzai.net/subscribe?plan=${plan}`}
        />
        <div className="min-h-screen flex items-center justify-center bg-background">
          <div className="text-center space-y-4">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="text-muted-foreground">Preparing checkout...</p>
          </div>
        </div>
      </>
    );
  }

  if (error) {
    const isAuthError = error.includes("sign in") || error.includes("Sign in");
    
    return (
      <>
        <SEOHead
          title={`Subscribe to Fizz ${plan} | Fizz AI`}
          description={`Subscribe to Fizz ${plan} at ${planPrice}. Get access to advanced AI features, custom personas, AI Debate Mode, and more.`}
          url={`https://fizzai.net/subscribe?plan=${plan}`}
        />
        <div className="min-h-screen flex items-center justify-center bg-background p-6">
          <Card className="max-w-md w-full p-8 text-center space-y-6">
          <div className="flex justify-center">
            <AlertCircle className="h-16 w-16 text-destructive" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl">{isAuthError ? "Sign In Required" : "Unable to Process"}</h2>
            <p className="text-muted-foreground">{error}</p>
          </div>
          
          {isAuthError && (
            <div className="bg-muted p-4 rounded-lg text-sm text-left">
              <p className="font-medium mb-2">To subscribe to a plan:</p>
              <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                <li>Click "Back to Pricing" below</li>
                <li>Click "Sign In with Google"</li>
                <li>View the pricing plans</li>
                <li>Choose your plan</li>
              </ol>
            </div>
          )}
          
          <Button 
            onClick={() => setLocation('/#pricing')} 
            className="w-full" 
            data-testid="button-back-landing"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Pricing
          </Button>
        </Card>
        </div>
      </>
    );
  }

  // This should not be reached since we redirect immediately
  return (
    <>
      <SEOHead
        title={`Subscribe to Fizz ${plan} | Fizz AI`}
        description={`Subscribe to Fizz ${plan} at ${planPrice}. Get access to advanced AI features, custom personas, AI Debate Mode, and more.`}
        url={`https://fizzai.net/subscribe?plan=${plan}`}
      />
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <p className="text-muted-foreground">Redirecting to checkout...</p>
        </div>
      </div>
    </>
  );
}
