import React, { useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import GestureController from "./GestureController";
import { Loader2 } from "lucide-react";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

// ✅ THE VITE WORKER FIX: Uses import.meta.url to safely bundle the worker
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

  function onDocumentLoadSuccess({ numPages }: { numPages: number }) {
    setNumPages(numPages);
  }

  const nextSlide = () => {
    setPageNumber((prev) => (numPages && prev < numPages ? prev + 1 : prev));
  };

  const prevSlide = () => {
    setPageNumber((prev) => (prev > 1 ? prev - 1 : prev));
  };

  return (
    <div className="relative w-full h-[calc(100vh-2rem)] flex flex-col items-center justify-center">
      <GestureController onSwipeLeft={nextSlide} onSwipeRight={prevSlide} />

      {/* Presentation Wrapper with Glass styling */}
      <div className="relative z-10 shadow-[0_0_50px_rgba(168,85,247,0.15)] border border-white/10 rounded-xl overflow-hidden flex justify-center items-center bg-black/50 backdrop-blur-sm min-h-[50vh] min-w-[50vw]">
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
            width={900}
            className="transition-all duration-500 ease-in-out"
          />
        </Document>
      </div>

      {/* Sleek Floating Slide Counter */}
      <div className="absolute bottom-8 flex gap-4 items-center glass border border-white/10 px-6 py-2.5 rounded-full shadow-lg z-20 bg-black/40 backdrop-blur-md">
        <p className="text-gray-300 font-mono text-sm tracking-wider">
          SLIDE <span className="text-white font-bold">{pageNumber}</span>{" "}
          <span className="text-gray-500">/</span> {numPages || "-"}
        </p>
      </div>
    </div>
  );
}
