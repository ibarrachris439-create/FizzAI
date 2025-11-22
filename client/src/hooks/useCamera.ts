import { useRef, useState, useCallback, useEffect } from 'react';

type FacingMode = 'user' | 'environment';

export function useCamera() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [facingMode, setFacingMode] = useState<FacingMode>('environment');
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startPreview = useCallback(async () => {
    try {
      setError(null);
      setIsReady(false);

      // Stop any existing stream
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: facingMode,
          width: { ideal: 3840 },  // 4K resolution for maximum clarity on homework
          height: { ideal: 2160 },
          aspectRatio: { ideal: 16/9 }
        }
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setIsReady(true);
      }
    } catch (err: any) {
      console.error('Camera error:', err);
      setError(err.name === 'NotAllowedError' 
        ? 'Camera access denied. Please allow camera permissions.'
        : 'Failed to start camera. Please try again.');
      setIsReady(false);
    }
  }, [facingMode]);

  const switchFacingMode = useCallback(() => {
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
  }, []);

  const captureFrame = useCallback((): string | null => {
    if (!videoRef.current || !isReady) return null;

    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.drawImage(video, 0, 0);
    // Use 0.95 quality for homework - ensures text/equations are crystal clear
    return canvas.toDataURL('image/jpeg', 0.95);
  }, [isReady]);

  const stop = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsReady(false);
    setError(null);
  }, []);

  // Restart preview when facing mode changes
  useEffect(() => {
    if (streamRef.current) {
      startPreview();
    }
  }, [facingMode, startPreview]);

  return {
    videoRef,
    facingMode,
    isReady,
    error,
    startPreview,
    switchFacingMode,
    captureFrame,
    stop
  };
}
