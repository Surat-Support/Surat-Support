import { useState, useEffect, useRef } from "react";
import { X } from "lucide-react";
import launchFeatureImg1 from "@/assets/launch-feature-dec2026.jpg";
import launchFeatureImg2 from "@/assets/launch-feature-collaboration.jpg";

interface UpcomingFeaturesPopupProps {
  forceOpen?: boolean;
  onClose?: () => void;
}

export function UpcomingFeaturesPopup({ forceOpen, onClose }: UpcomingFeaturesPopupProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0); // 0 = Feature 1 (Photos/Profiles), 1 = Feature 2 (Collaboration)
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(0); // 0 to 100 for current slide

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Listen for custom trigger to open popup from navbar strip or elsewhere
  useEffect(() => {
    const handleOpenEvent = () => {
      setActiveSlide(0);
      setProgress(0);
      setIsOpen(true);
    };

    window.addEventListener("open-upcoming-features-popup", handleOpenEvent);
    return () => {
      window.removeEventListener("open-upcoming-features-popup", handleOpenEvent);
    };
  }, []);

  // Auto-open on initial site entry / landing
  useEffect(() => {
    const initialDelay = setTimeout(() => {
      setIsOpen(true);
    }, 200);
    return () => clearTimeout(initialDelay);
  }, [forceOpen]);

  // Handle 5-second automatic progression: Slide 0 (5s) -> Slide 1 (5s) -> Close
  useEffect(() => {
    if (!isOpen || isPaused) {
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
      if (timerRef.current) clearTimeout(timerRef.current);
      return;
    }

    const duration = 5000; // 5 seconds per slide (do not change)
    const intervalTime = 40; // smooth 40ms updates
    const step = (intervalTime / duration) * 100;

    setProgress(0);

    progressIntervalRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) return 100;
        return prev + step;
      });
    }, intervalTime);

    timerRef.current = setTimeout(() => {
      if (activeSlide === 0) {
        // Move to 2nd slide (Collaboration image) after 5 seconds
        setActiveSlide(1);
        setProgress(0);
      } else {
        // Close popup after 5 seconds on 2nd slide
        handleClose();
      }
    }, duration);

    return () => {
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isOpen, activeSlide, isPaused]);

  const handleClose = () => {
    setIsOpen(false);
    if (onClose) onClose();
  };

  // Navigate to section on main page when clicked anywhere on popup (except close button)
  const handleGoToSection = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    handleClose();
    setTimeout(() => {
      if (typeof window !== "undefined") {
        const el = document.getElementById("upcoming-features");
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
        } else {
          window.location.href = "/#upcoming-features";
        }
      }
    }, 60);
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
    >
      {/* 3:4 Aspect Ratio Borderless Popup Container (Larger size for high visibility) */}
      <div 
        className="relative w-[94vw] max-w-[480px] sm:max-w-[520px] aspect-[3/4] max-h-[92vh] overflow-hidden rounded-2xl sm:rounded-3xl shadow-2xl bg-white cursor-pointer select-none group animate-in zoom-in-95 duration-200"
        onClick={handleGoToSection}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        title="Click to explore details on page"
      >
        {/* Floating Top-Right Cancel (X) Button (Closes popup only, no outline/border) */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleClose();
          }}
          className="absolute top-2.5 right-2.5 sm:top-3.5 sm:right-3.5 z-30 flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-black/50 hover:bg-black/80 text-white backdrop-blur-md transition-all duration-200 cursor-pointer shadow-lg hover:scale-105 active:scale-95"
          aria-label="Close popup"
          title="Close"
        >
          <X className="h-4 w-4 sm:h-5 sm:w-5 stroke-[2.5]" />
        </button>

        {/* Both Images (Slide 0: Profile Editing, Slide 1: Collaboration / Handshake Billboard) */}
        <div className="relative w-full h-full overflow-hidden bg-white">
          <img 
            src={activeSlide === 0 ? launchFeatureImg1 : launchFeatureImg2}
            alt={
              activeSlide === 0 
                ? "Now You Can Add Photos & Edit Your Profiles - Surat Support - Launching 1st December 2026"
                : "Connect Buyers & Suppliers on One Platform - Surat Support - Launching 1st December 2026"
            }
            className="w-full h-full object-cover transition-opacity duration-300"
          />
        </div>

        {/* Bottom 5-Second Filling Progress Bar without any outer border */}
        <div className="absolute bottom-0 inset-x-0 h-1.5 sm:h-2 bg-black/20 overflow-hidden z-20">
          <div 
            className="h-full bg-gradient-to-r from-amber-400 via-orange-500 to-amber-400 transition-all duration-75 ease-linear shadow-xs"
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          />
        </div>
      </div>
    </div>
  );
}
