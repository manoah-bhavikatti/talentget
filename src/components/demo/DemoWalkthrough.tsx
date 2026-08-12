import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { X, ChevronRight, ChevronLeft, Flag } from "lucide-react";

interface DemoWalkthroughProps {
    steps: {
        target: string;
        title: string;
        content: string;
        position?: "top" | "bottom" | "left" | "right";
    }[];
    onComplete?: () => void;
    onSkip?: () => void;
}

export const DemoWalkthrough = ({ steps, onComplete, onSkip }: DemoWalkthroughProps) => {
    // 1. Position State
    const [currentStep, setCurrentStep] = useState(0);
    const [tooltipStyles, setTooltipStyles] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
    const [spotlightStyles, setSpotlightStyles] = useState<{ top: number; left: number; width: number; height: number }>({ top: 0, left: 0, width: 0, height: 0 });
    const [isVisible, setIsVisible] = useState(false);
    const [isDismissed, setIsDismissed] = useState(false);

    // 2. Update Logic
    useEffect(() => {
        if (isDismissed) return;

        // Find element
        const step = steps[currentStep];
        if (!step) return;

        const element = document.getElementById(step.target);
        if (element) {
            const update = () => {
                const rect = element.getBoundingClientRect();
                const scrollX = window.scrollX;
                const scrollY = window.scrollY;

                setSpotlightStyles({
                    top: rect.top + scrollY,
                    left: rect.left + scrollX,
                    width: rect.width,
                    height: rect.height,
                });

                // Simple positioning logic
                // Default: below
                let top = rect.bottom + scrollY + 16;
                let left = rect.left + scrollX;

                // Check viewport bounds
                if (top + 200 > window.innerHeight + scrollY) {
                    // Place above if too low
                    top = rect.top + scrollY - 200;
                }

                // Ensure left doesn't overflow
                if (left + 320 > window.innerWidth) {
                    left = window.innerWidth - 340;
                }

                setTooltipStyles({ top, left });
                setIsVisible(true);
            };

            update();
            window.addEventListener('resize', update);
            setTimeout(update, 100); // Wait for layout shifts

            // Scroll into view
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });

            return () => window.removeEventListener('resize', update);
        } else {
            console.warn("Target element not found:", step.target);
            setIsVisible(false);
        }
    }, [currentStep, steps, isDismissed]);

    if (!isVisible || isDismissed) return null;

    const handleDismiss = () => {
        setIsDismissed(true);
        if (onSkip) onSkip();
    };

    const handleNext = () => {
        if (currentStep < steps.length - 1) {
            setCurrentStep(currentStep + 1);
        } else {
            setIsDismissed(true);
            if (onComplete) onComplete();
        }
    };

    const handlePrev = () => {
        if (currentStep > 0) setCurrentStep(currentStep - 1);
    };

    return (
        <div className="fixed inset-0 z-[100] isolate">
            {/* Backdrop using huge borders trick or SVG mask */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none">
                <defs>
                    <mask id="spotlight-mask">
                        <rect x="0" y="0" width="100%" height="100%" fill="white" />
                        <rect
                            x={spotlightStyles.left - window.scrollX}
                            y={spotlightStyles.top - window.scrollY}
                            width={spotlightStyles.width}
                            height={spotlightStyles.height}
                            rx="12"
                            fill="black"
                        />
                    </mask>
                </defs>
                <rect
                    x="0"
                    y="0"
                    width="100%"
                    height="100%"
                    fill="rgba(0,0,0,0.6)"
                    mask="url(#spotlight-mask)"
                />
            </svg>

            {/* Spotlight Border */}
            <motion.div
                initial={false}
                animate={{
                    top: spotlightStyles.top - window.scrollY,
                    left: spotlightStyles.left - window.scrollX,
                    width: spotlightStyles.width,
                    height: spotlightStyles.height
                }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className="fixed border-2 border-primary/50 shadow-[0_0_30px_rgba(59,130,246,0.5)] rounded-xl pointer-events-none z-[101]"
            />

            {/* Tooltip */}
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0, top: tooltipStyles.top - window.scrollY, left: tooltipStyles.left - window.scrollX }}
                transition={{ duration: 0.3 }}
                className="fixed z-[102] w-80 bg-background border border-border shadow-2xl rounded-xl p-5"
            >
                <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-2">
                        <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold">
                            {currentStep + 1}
                        </span>
                        <h3 className="font-bold text-sm text-foreground">{steps[currentStep].title}</h3>
                    </div>
                    <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-foreground" onClick={handleDismiss}>
                        <X className="w-4 h-4" />
                    </Button>
                </div>

                <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                    {steps[currentStep].content}
                </p>

                <div className="flex items-center justify-between mt-4 border-t border-border pt-3">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
                        disabled={currentStep === 0}
                        className="text-muted-foreground"
                    >
                        Back
                    </Button>
                    <Button size="sm" onClick={handleNext}>
                        {currentStep === steps.length - 1 ? 'Finish' : 'Next'}
                    </Button>
                </div>
            </motion.div>
        </div>
    );
};
