import { useEffect, useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X, RotateCw, Circle } from "lucide-react";
import { useCamera } from "@/hooks/useCamera";
import { motion, AnimatePresence } from "framer-motion";

interface CameraModalProps {
  open: boolean;
  onClose: () => void;
  onCapture: (imageData: string) => void;
}

export function CameraModal({ open, onClose, onCapture }: CameraModalProps) {
  const { videoRef, facingMode, isReady, error, startPreview, switchFacingMode, captureFrame, stop } = useCamera();
  const [capturing, setCapturing] = useState(false);

  useEffect(() => {
    if (open) {
      startPreview();
    } else {
      stop();
    }

    // Cleanup on unmount
    return () => {
      stop();
    };
  }, [open, startPreview, stop]);

  const handleCapture = () => {
    const imageData = captureFrame();
    if (imageData) {
      setCapturing(true);
      
      // Brief flash animation
      setTimeout(() => {
        onCapture(imageData);
        onClose();
        setCapturing(false);
      }, 200);
    }
  };

  const handleClose = () => {
    stop();
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && handleClose()}>
      <DialogContent 
        className="max-w-4xl p-0 gap-0 overflow-hidden border-0 bg-black"
        data-testid="camera-modal"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ 
            type: "spring",
            stiffness: 300,
            damping: 30
          }}
          className="relative w-full h-full"
        >
          {/* Video Preview */}
          <div className="relative bg-black aspect-[4/3] max-h-[80vh]">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
              data-testid="camera-video"
            />

            {/* Loading Overlay */}
            <AnimatePresence>
              {!isReady && !error && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm"
                >
                  <div className="text-center space-y-3">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto"></div>
                    <p className="text-white text-sm">Starting camera...</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Error Overlay */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 flex items-center justify-center bg-black/80 backdrop-blur-sm"
                  data-testid="camera-error"
                >
                  <div className="text-center space-y-3 px-6">
                    <svg
                      className="h-12 w-12 text-white/60 mx-auto"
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
                    <p className="text-white text-sm max-w-xs">{error}</p>
                    <Button
                      variant="secondary"
                      onClick={startPreview}
                      aria-label="Retry camera access"
                      data-testid="button-retry-camera"
                    >
                      Try Again
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Capture Flash */}
            <AnimatePresence>
              {capturing && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.1 }}
                  className="absolute inset-0 bg-white"
                />
              )}
            </AnimatePresence>

            {/* Top Controls */}
            <div className="absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/60 to-transparent">
              <div className="flex justify-between items-center">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleClose}
                  className="text-white hover:bg-white/20"
                  aria-label="Close camera"
                  data-testid="button-close-camera"
                >
                  <X className="h-6 w-6" />
                </Button>

                <span className="text-white text-sm font-medium">
                  {facingMode === 'user' ? 'Front Camera' : 'Back Camera'}
                </span>

                <div className="w-10" />
              </div>
            </div>

            {/* Bottom Controls */}
            <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/60 to-transparent">
              <div className="flex items-center justify-between max-w-sm mx-auto">
                <div className="w-16" />
                
                {/* Capture Button */}
                <motion.button
                  onClick={handleCapture}
                  disabled={!isReady}
                  aria-label="Capture photo"
                  whileTap={{ scale: 0.9 }}
                  transition={{ 
                    type: "spring",
                    stiffness: 400,
                    damping: 17
                  }}
                  className="relative group disabled:opacity-50"
                  data-testid="button-capture"
                >
                  <div className="w-20 h-20 rounded-full border-4 border-white flex items-center justify-center">
                    <div className="w-16 h-16 rounded-full bg-white group-active:scale-90 transition-transform" />
                  </div>
                </motion.button>

                {/* Flip Camera Button */}
                <motion.div whileTap={{ scale: 0.9 }}>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={switchFacingMode}
                    disabled={!isReady}
                    aria-label="Flip camera"
                    className="text-white hover:bg-white/20 w-16 h-16 rounded-full disabled:opacity-50"
                    data-testid="button-flip-camera"
                  >
                    <RotateCw className="h-7 w-7" />
                  </Button>
                </motion.div>
              </div>
            </div>
          </div>
        </motion.div>
      </DialogContent>
    </Dialog>
  );
}
