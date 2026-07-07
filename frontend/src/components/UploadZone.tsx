"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { UploadCloud, FileImage, FileVideo, FileAudio, FileText } from "lucide-react";

export function UploadZone() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isHovering, setIsHovering] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [taskId, setTaskId] = useState<string | null>(null);

  // Fallback to localhost:8000 for local runs 
  const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch(`${API_BASE}/v1/forensics/analyze`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Upload failed");

      const data = await res.json();
      setTaskId(data.task_id);

    } catch (error) {
      console.error(error);
      setIsProcessing(false);
      alert("Failed to analyze media. Please ensure the backend is running.");
    }
  };

  // Poll for completion status
  useEffect(() => {
    if (!taskId) return;

    const interval = setInterval(async () => {
      try {
        const res = await fetch(`${API_BASE}/v1/forensics/status/${taskId}`);
        const data = await res.json();
        
        if (data.status === "completed") {
          clearInterval(interval);
          router.push(`/dashboard?taskId=${taskId}`);
        }
      } catch (error) {
        console.error("Polling error:", error);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [taskId, router, API_BASE]);

  return (
    <div className="w-full max-w-2xl mx-auto">
      <input 
        type="file" 
        className="hidden" 
        ref={fileInputRef} 
        onChange={handleFileChange}
      />
      
      <div 
        className={`relative w-full h-64 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center transition-all duration-300 ${
          isHovering 
            ? "border-electric-purple bg-electric-purple/5 glow-box-purple scale-[1.02]" 
            : "border-zinc-700 bg-black/40 hover:border-electric-purple/50"
        } glass-panel cursor-pointer overflow-hidden`}
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
        onClick={() => !isProcessing && fileInputRef.current?.click()}
      >
        
        {isProcessing ? (
          <div className="flex flex-col items-center w-full px-12">
            <div className="text-electric-purple font-mono mb-4 animate-pulse">
              [ SCANNING MEDIA SIGNATURES: {taskId ? "ANALYZING" : "UPLOADING"} ]
            </div>
            <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden relative">
              <div className="absolute top-0 left-0 h-full bg-gradient-to-r from-electric-purple to-cyber-blue w-full origin-left animate-[scale-x_2s_ease-in-out_infinite]" />
            </div>
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-electric-purple/10 to-transparent animate-[translate-y_2s_linear_infinite]" />
          </div>
        ) : (
          <>
            <div className="flex gap-4 mb-6 z-10 text-zinc-400">
              <FileImage className="w-8 h-8" />
              <FileVideo className="w-8 h-8" />
              <FileAudio className="w-8 h-8" />
              <FileText className="w-8 h-8" />
            </div>
            <div className="text-center z-10">
              <p className="text-lg font-medium text-zinc-200 mb-1">
                Click or squish files here
              </p>
              <p className="text-sm text-zinc-500">
                Supports .jpg, .png, .mp4, .wav, .pdf
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
