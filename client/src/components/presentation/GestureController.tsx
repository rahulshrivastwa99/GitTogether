import React, { useEffect, useRef, useState } from "react";
import Webcam from "react-webcam";
import { FilesetResolver, HandLandmarker } from "@mediapipe/tasks-vision";

interface GestureControllerProps {
  onSwipeLeft: () => void;
  onSwipeRight: () => void;
}

export default function GestureController({
  onSwipeLeft,
  onSwipeRight,
}: GestureControllerProps) {
  const webcamRef = useRef<Webcam>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const handLandmarkerRef = useRef<HandLandmarker | null>(null);

  // We use this to lock in the starting position of your swipe
  const startXRef = useRef<number | null>(null);
  const cooldownRef = useRef(false);

  useEffect(() => {
    const initializeTracker = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm",
        );
        const handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
            delegate: "GPU",
          },
          runningMode: "VIDEO",
          numHands: 1,
        });

        handLandmarkerRef.current = handLandmarker;
        setIsLoaded(true);
      } catch (error) {
        console.error("Error initializing vision tracker:", error);
      }
    };

    initializeTracker();
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    let animationFrameId: number;

    const detectHand = () => {
      const webcam = webcamRef.current;
      if (
        webcam &&
        webcam.video &&
        webcam.video.readyState === 4 &&
        handLandmarkerRef.current
      ) {
        const video = webcam.video as HTMLVideoElement;
        const startTimeMs = performance.now();

        const results = handLandmarkerRef.current.detectForVideo(
          video,
          startTimeMs,
        );

        // Point 8 is the tip of your index finger
        if (results.landmarks && results.landmarks.length > 0) {
          const indexFingerTip = results.landmarks[0][8];
          const currentX = indexFingerTip.x;

          if (!cooldownRef.current) {
            // 1. Anchor the starting position when hand is detected
            if (startXRef.current === null) {
              startXRef.current = currentX;
            } else {
              // 2. Calculate total distance moved from the anchor
              const deltaX = currentX - startXRef.current;

              // 3. Trigger swipe if finger moves across 20% of the screen
              if (deltaX > 0.2) {
                onSwipeRight(); // Swiped Right
                triggerCooldown();
              } else if (deltaX < -0.2) {
                onSwipeLeft(); // Swiped Left
                triggerCooldown();
              }
            }
          }
        } else {
          // Reset the anchor if you put your hand down
          startXRef.current = null;
        }
      }
      animationFrameId = requestAnimationFrame(detectHand);
    };

    detectHand();
    return () => cancelAnimationFrame(animationFrameId);
  }, [isLoaded, onSwipeLeft, onSwipeRight]);

  // 1-second cooldown so you don't accidentally skip 5 slides at once
  const triggerCooldown = () => {
    cooldownRef.current = true;
    startXRef.current = null;
    setTimeout(() => {
      cooldownRef.current = false;
    }, 1000);
  };

  return (
    <div className="absolute top-6 right-6 z-50 rounded-2xl overflow-hidden shadow-[0_0_30px_rgba(168,85,247,0.2)] border border-white/10 bg-black/50 backdrop-blur-md w-56 aspect-video">
      {!isLoaded && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-xs text-purple-400 z-10 font-mono bg-black/80 backdrop-blur-sm gap-2">
          <div className="w-4 h-4 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
          INITIALIZING AI...
        </div>
      )}
      <Webcam
        ref={webcamRef}
        audio={false}
        mirrored={true}
        className="w-full h-full object-cover opacity-80"
      />

      {/* HUD overlay effect */}
      <div className="absolute inset-0 border border-purple-500/20 rounded-2xl pointer-events-none" />
      <div className="absolute top-3 left-3 flex items-center gap-2 bg-black/40 px-2 py-0.5 rounded-full border border-white/10">
        <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.8)]" />
        <span className="text-[9px] font-mono font-bold text-white tracking-widest uppercase opacity-80">
          Vision Active
        </span>
      </div>
    </div>
  );
}
