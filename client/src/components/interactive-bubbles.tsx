import { useEffect, useRef, useState } from "react";

interface Bubble {
  id: number;
  x: number;
  y: number;
  size: number;
  opacity: number;
  duration: number;
  delay: number;
  type: 'single' | 'double' | 'triple';
}

export function InteractiveBubbles() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    // Generate random bubbles with varied sizes and types - much bigger and more coverage
    const newBubbles: Bubble[] = [];
    const sizes = [180, 220, 280, 320, 200, 260, 300, 240, 290, 210, 250, 270, 190, 310, 230];
    const types: ('single' | 'double' | 'triple')[] = ['single', 'double', 'triple', 'single', 'triple', 'double', 'single', 'triple', 'double', 'single', 'triple', 'double', 'single', 'double', 'triple'];
    for (let i = 0; i < 15; i++) {
      newBubbles.push({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: sizes[i],
        opacity: 0.35 + Math.random() * 0.25,
        duration: 18 + Math.random() * 12,
        delay: Math.random() * 6,
        type: types[i],
      });
    }
    setBubbles(newBubbles);
  }, []);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      setMousePos({
        x: ((e.clientX - rect.left) / rect.width) * 100,
        y: ((e.clientY - rect.top) / rect.height) * 100,
      });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  const getBubbleTransform = (bubble: Bubble) => {
    const dx = bubble.x - mousePos.x;
    const dy = bubble.y - mousePos.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const maxDistance = 35; // Increased from 20 for larger reaction radius

    if (distance < maxDistance) {
      const force = (maxDistance - distance) / maxDistance;
      const moveX = (dx / distance) * force * 60; // Increased from 30 for more movement
      const moveY = (dy / distance) * force * 60;
      return `translate(${moveX}px, ${moveY}px) scale(${1 + force * 0.15})`; // Added scale effect
    }
    return "translate(0, 0) scale(1)";
  };

  return (
    <div ref={containerRef} className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {bubbles.map((bubble) => (
        <div
          key={bubble.id}
          className="absolute transition-transform duration-300 ease-out animate-float"
          style={{
            left: `${bubble.x}%`,
            top: `${bubble.y}%`,
            transform: getBubbleTransform(bubble),
            opacity: bubble.opacity,
            animationDuration: `${bubble.duration}s`,
            animationDelay: `${bubble.delay}s`,
          }}
        >
          <div className="relative" style={{ width: bubble.size, height: bubble.size }}>
            {bubble.type === 'single' && (
              <div
                className="absolute inset-0 rounded-full bg-gradient-to-tl from-foreground/20 via-foreground/12 to-transparent dark:from-foreground/25 dark:via-foreground/15 dark:to-transparent backdrop-blur-sm border border-foreground/15 dark:border-foreground/20 shadow-lg"
                style={{ boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1), inset 0 1px 1px rgba(255, 255, 255, 0.1)' }}
              />
            )}
            {bubble.type === 'double' && (
              <>
                <div
                  className="absolute top-0 left-0 rounded-full bg-gradient-to-tr from-foreground/20 via-foreground/12 to-transparent dark:from-foreground/25 dark:via-foreground/15 dark:to-transparent backdrop-blur-sm border border-foreground/15 dark:border-foreground/20 shadow-lg"
                  style={{ width: "70%", height: "70%", boxShadow: '0 8px 24px rgba(0, 0, 0, 0.08), inset 0 1px 1px rgba(255, 255, 255, 0.1)' }}
                />
                <div
                  className="absolute bottom-0 right-0 rounded-full bg-gradient-to-bl from-foreground/20 via-foreground/12 to-transparent dark:from-foreground/25 dark:via-foreground/15 dark:to-transparent backdrop-blur-sm border border-foreground/18 dark:border-foreground/22 shadow-lg"
                  style={{ width: "55%", height: "55%", boxShadow: '0 6px 20px rgba(0, 0, 0, 0.08), inset 0 1px 1px rgba(255, 255, 255, 0.1)' }}
                />
              </>
            )}
            {bubble.type === 'triple' && (
              <>
                <div
                  className="absolute top-0 left-0 rounded-full bg-gradient-to-br from-foreground/20 via-foreground/12 to-transparent dark:from-foreground/25 dark:via-foreground/15 dark:to-transparent backdrop-blur-sm border border-foreground/15 dark:border-foreground/20 shadow-lg"
                  style={{ width: "62%", height: "62%", boxShadow: '0 8px 24px rgba(0, 0, 0, 0.08), inset 0 1px 1px rgba(255, 255, 255, 0.1)' }}
                />
                <div
                  className="absolute rounded-full bg-gradient-to-tl from-foreground/20 via-foreground/12 to-transparent dark:from-foreground/25 dark:via-foreground/15 dark:to-transparent backdrop-blur-sm border border-foreground/15 dark:border-foreground/20 shadow-lg"
                  style={{ width: "50%", height: "50%", top: "32%", right: "0", boxShadow: '0 6px 20px rgba(0, 0, 0, 0.08), inset 0 1px 1px rgba(255, 255, 255, 0.1)' }}
                />
                <div
                  className="absolute rounded-full bg-gradient-to-tr from-foreground/20 via-foreground/12 to-transparent dark:from-foreground/25 dark:via-foreground/15 dark:to-transparent backdrop-blur-sm border border-foreground/18 dark:border-foreground/22 shadow-lg"
                  style={{ width: "38%", height: "38%", bottom: "0", left: "24%", boxShadow: '0 4px 16px rgba(0, 0, 0, 0.08), inset 0 1px 1px rgba(255, 255, 255, 0.1)' }}
                />
              </>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
