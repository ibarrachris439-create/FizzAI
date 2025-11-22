import { useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';

interface AdNetworkProps {
  className?: string;
}

export function AdNetwork({ className = '' }: AdNetworkProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const scriptLoadedRef = useRef(false);

  const { data: user } = useQuery({
    queryKey: ['/api/auth/user'],
  });

  const { data: subscriptionData } = useQuery<{
    plan: string;
    status: string;
    hasActiveSubscription: boolean;
  }>({
    queryKey: ['/api/subscription-status'],
    enabled: !!user,
  });

  const isPaidUser = subscriptionData?.plan === 'plus' || subscriptionData?.plan === 'pro';

  useEffect(() => {
    if (isPaidUser || scriptLoadedRef.current || !containerRef.current) {
      return;
    }

    const script = document.createElement('script');
    script.type = 'text/javascript';
    script.async = true;
    script.src = '//pl28101188.effectivegatecpm.com/2b/4a/2b/2b4a2b54ba0279fbb714038962a90c59.js';

    containerRef.current.appendChild(script);
    scriptLoadedRef.current = true;

    return () => {
      if (containerRef.current && script.parentNode === containerRef.current) {
        containerRef.current.removeChild(script);
      }
    };
  }, [isPaidUser]);

  if (isPaidUser) {
    return null;
  }

  return (
    <div className={className} ref={containerRef} data-testid="ad-network">
    </div>
  );
}
