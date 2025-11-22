import { useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';

interface AdsterraProps {
  className?: string;
}

export function Adsterra({ className = '' }: AdsterraProps) {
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
    script.setAttribute('data-cfasync', 'false');
    script.src = '//pl28101209.effectivegatecpm.com/d81eea8f36a7c2ec06d67f075aa50f7c/invoke.js';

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
    <div className={className} ref={containerRef} data-testid="adsterra">
      <div id="container-d81eea8f36a7c2ec06d67f075aa50f7c"></div>
    </div>
  );
}
