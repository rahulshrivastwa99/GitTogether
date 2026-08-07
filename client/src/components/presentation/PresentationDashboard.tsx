import React, { useState } from "react";
import { motion } from "framer-motion";
import { UploadCloud, Sparkles } from "lucide-react";
import DeckViewer from "./DeckViewer";

export default function PresentationDashboard() {
  const [file, setFile] = useState<File | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile && selectedFile.type === "application/pdf") {
      setFile(selectedFile);
    } else {
      alert("Please upload a PDF file.");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] w-full relative">
      {/* Ambient background glow to match GitTogether theme */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-purple-500/10 blur-[120px] rounded-full pointer-events-none" />

      {!file ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center w-full max-w-xl p-12 bg-black/40 backdrop-blur-xl border border-white/5 rounded-3xl relative z-10 text-center shadow-2xl"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-semibold text-purple-300 mb-6 uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            The Future of Hackathon Pitches
          </div>

          <h2 className="text-5xl font-extrabold mb-4 tracking-tight text-white">
            Hands-Free <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500">
              Pitch Deck.
            </span>
          </h2>

          <p className="text-muted-foreground text-lg mb-8 max-w-md mx-auto">
            Upload your presentation as a PDF. Stand back and use{" "}
            <strong className="text-white">hand gestures</strong> to swipe
            between your slides magically.
          </p>

          <label className="relative group cursor-pointer inline-flex items-center justify-center gap-2 bg-black/50 hover:bg-black border border-white/10 hover:border-purple-500/50 text-white font-semibold py-3 px-8 rounded-full transition-all duration-300 overflow-hidden shadow-[0_0_20px_rgba(168,85,247,0.15)] hover:shadow-[0_0_30px_rgba(168,85,247,0.4)]">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
            <UploadCloud className="w-5 h-5 relative z-10" />
            <span className="relative z-10">Upload PDF Deck &rarr;</span>
            <input
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={handleFileChange}
            />
          </label>
        </motion.div>
      ) : (
        <DeckViewer file={file} />
      )}
    </div>
  );
}
