import { useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';

interface AdsterraIframeProps {
  className?: string;
}

export function AdsterraIframe({ className = '' }: AdsterraIframeProps) {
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
    script.src = '//www.highperformanceformat.com/45fa17c8183cd4d7e66021aeee7defe9/invoke.js';
    
    // Set window.atOptions for the ad script
    (window as any).atOptions = {
      'key': '45fa17c8183cd4d7e66021aeee7defe9',
      'format': 'iframe',
      'height': 250,
      'width': 300,
      'params': {}
    };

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
    <div className={className} ref={containerRef} data-testid="adsterra-iframe">
    </div>
  );
}
