import React, { useState, useEffect, useRef } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import GestureController from "./GestureController";
import { Loader2, Mic, ZoomIn, ZoomOut } from "lucide-react";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

// ✅ THE VITE WORKER FIX
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

interface DeckViewerProps {
  file: File;
}

export default function DeckViewer({ file }: DeckViewerProps) {
  const [numPages, setNumPages] = useState<number | null>(null);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [scale, setScale] = useState<number>(1.0);
  const [isListening, setIsListening] = useState<boolean>(false);

  // We use a ref for numPages so the Voice AI always knows the max slide count
  const numPagesRef = useRef<number | null>(null);

  function onDocumentLoadSuccess({ numPages }: { numPages: number }) {
    setNumPages(numPages);
    numPagesRef.current = numPages;
  }

  // --- CONTROL LOGIC ---
  const nextSlide = () => {
    setPageNumber((prev) => {
      const maxPages = numPagesRef.current;
      return maxPages && prev < maxPages ? prev + 1 : prev;
    });
  };

  const prevSlide = () => {
    setPageNumber((prev) => (prev > 1 ? prev - 1 : prev));
  };

  const zoomIn = () => {
    setScale((prev) => Math.min(prev + 0.1, 3.0)); // Adds 10%, max 300%
  };

  const zoomOut = () => {
    setScale((prev) => Math.max(prev - 0.1, 0.5)); // Subtracts 10%, min 50%
  };

  // --- VOICE AI SETUP ---
  useEffect(() => {
    // @ts-ignore - Standard TS doesn't have WebkitSpeechRecognition fully typed
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      console.warn("Speech recognition is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = "en-US";

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => {
      setIsListening(false);
      // Automatically restart listening so the assistant is always on
      try {
        recognition.start();
      } catch (e) {}
    };

    recognition.onresult = (event: any) => {
      const current = event.resultIndex;
      const transcript = event.results[current][0].transcript
        .toLowerCase()
        .trim();
      console.log("🗣️ Voice Command Heard:", transcript);

      if (transcript.includes("next")) {
        nextSlide();
      } else if (
        transcript.includes("previous") ||
        transcript.includes("back")
      ) {
        prevSlide();
      } else if (transcript.includes("zoom in")) {
        zoomIn();
      } else if (transcript.includes("zoom out")) {
        zoomOut();
      }
    };

    recognition.start();

    return () => {
      recognition.onend = null; // Prevent a restart loop when the component unmounts
      recognition.stop();
    };
  }, []);

  return (
    <div className="relative w-full h-[calc(100vh-2rem)] flex flex-col items-center justify-center overflow-hidden">
      {/* Hand Gesture AI */}
      <GestureController onSwipeLeft={nextSlide} onSwipeRight={prevSlide} />

      {/* Presentation Wrapper - Added max-h/max-w and overflow-auto for Zooming */}
      <div className="relative z-10 shadow-[0_0_50px_rgba(168,85,247,0.15)] border border-white/10 rounded-xl overflow-auto flex justify-center items-center bg-black/50 backdrop-blur-sm min-h-[50vh] min-w-[50vw] max-h-[85vh] max-w-[90vw]">
        <Document
          file={file}
          onLoadSuccess={onDocumentLoadSuccess}
          loading={
            <div className="flex flex-col items-center justify-center h-64 text-purple-400 gap-4">
              <Loader2 className="w-8 h-8 animate-spin" />
              <p className="font-medium animate-pulse">Loading Document...</p>
            </div>
          }
        >
          <Page
            pageNumber={pageNumber}
            renderTextLayer={false}
            renderAnnotationLayer={false}
            scale={scale} // Passes the 10% zoom state to the renderer
            className="transition-transform duration-300 ease-out"
          />
        </Document>
      </div>

      {/* Sleek Floating HUD Controls */}
      <div className="absolute bottom-8 flex gap-6 items-center glass border border-white/10 px-8 py-3 rounded-full shadow-lg z-20 bg-black/40 backdrop-blur-md">
        {/* Voice Status Indicator */}
        <div className="flex items-center gap-2 pr-4 border-r border-white/10">
          <Mic
            className={`w-4 h-4 ${isListening ? "text-green-400 animate-pulse" : "text-gray-500"}`}
          />
          <span
            className={`text-[10px] font-mono font-bold tracking-widest uppercase ${isListening ? "text-green-400" : "text-gray-500"}`}
          >
            {isListening ? "Voice Active" : "Mic Off"}
          </span>
        </div>

        {/* Manual Zoom Out Button */}
        <button
          onClick={zoomOut}
          className="text-gray-400 hover:text-white transition-colors"
          title="Zoom Out (10%)"
        >
          <ZoomOut className="w-5 h-5" />
        </button>

        <p className="text-gray-300 font-mono text-sm tracking-wider w-32 text-center">
          SLIDE <span className="text-white font-bold">{pageNumber}</span>{" "}
          <span className="text-gray-500">/</span> {numPages || "-"}
        </p>

        {/* Manual Zoom In Button */}
        <button
          onClick={zoomIn}
          className="text-gray-400 hover:text-white transition-colors"
          title="Zoom In (10%)"
        >
          <ZoomIn className="w-5 h-5" />
        </button>

        {/* Zoom Percentage Display */}
        <div className="pl-4 border-l border-white/10 text-[10px] font-mono text-gray-400 uppercase tracking-widest">
          {(scale * 100).toFixed(0)}%
        </div>
      </div>
    </div>
  );
}
