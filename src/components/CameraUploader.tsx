import React, { useRef, useState, useEffect } from "react";
import { Camera, Upload, RefreshCw, AlertCircle, Sparkles } from "lucide-react";
import { motion } from "motion/react";

interface CameraUploaderProps {
  onImageSelected: (base64Data: string) => void;
  isLoading: boolean;
}

export default function CameraUploader({ onImageSelected, isLoading }: CameraUploaderProps) {
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Stop camera stream when component unmounts
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    setError(null);
    setIsCameraActive(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err: any) {
      console.error("Camera access failed:", err);
      setError("Please allow camera permissions or upload an image instead.");
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  const captureSnapshot = () => {
    if (videoRef.current) {
      const canvas = document.createElement("canvas");
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const base64Data = canvas.toDataURL("image/jpeg", 0.85);
        onImageSelected(base64Data);
        stopCamera();
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onImageSelected(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-4">
      {isCameraActive ? (
        <div className="relative aspect-video rounded-3xl overflow-hidden shadow-2xl bg-black border-2 border-dashed border-sky-400/50">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            className="w-full h-full object-cover"
          />
          {/* Scanning Overlay Visual effect */}
          <div className="absolute inset-0 border-[3px] border-sky-400/30 rounded-3xl pointer-events-none">
            <div className="absolute top-4 left-4 w-6 h-6 border-t-[3px] border-l-[3px] border-sky-400"></div>
            <div className="absolute top-4 right-4 w-6 h-6 border-t-[3px] border-r-[3px] border-sky-400"></div>
            <div className="absolute bottom-4 left-4 w-6 h-6 border-b-[3px] border-l-[3px] border-sky-400"></div>
            <div className="absolute bottom-4 right-4 w-6 h-6 border-b-[3px] border-r-[3px] border-sky-400"></div>
          </div>

          <div className="absolute bottom-6 inset-x-0 flex justify-center gap-4 z-10 px-4">
            <button
              onClick={captureSnapshot}
              id="capture_btn"
              disabled={isLoading}
              className="px-6 py-3 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-600 hover:to-indigo-700 disabled:opacity-50 text-white rounded-full font-semibold flex items-center gap-2 shadow-lg transition-transform hover:scale-105 active:scale-95"
            >
              <Camera size={20} />
              Take Photo
            </button>
            <button
              onClick={stopCamera}
              id="cancel_camera_btn"
              className="px-5 py-3 bg-zinc-800 hover:bg-zinc-700 text-white rounded-full font-medium transition-colors"
            >
              Back
            </button>
          </div>
        </div>
      ) : (
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          className={`relative flex flex-col items-center justify-center aspect-video rounded-3xl border-2 border-dashed transition-all p-8 text-center cursor-pointer ${
            dragActive
              ? "border-sky-500 bg-sky-50/10"
              : "border-zinc-700 hover:border-zinc-500 bg-zinc-900/50"
          }`}
        >
          <input
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            id="file_upload_input"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />

          <div className="p-4 rounded-full bg-zinc-800/80 mb-4 border border-zinc-700 shadow-inner group transition-transform hover:scale-110">
            <Upload size={32} className="text-zinc-400 group-hover:text-sky-400 transition-colors" />
          </div>

          <h3 className="text-lg font-semibold text-zinc-100 flex items-center gap-2">
            Upload custom city photo
          </h3>
          <p className="text-xs text-zinc-400 mt-1 max-w-sm">
            Drag & drop your file here, or click to browse. Take a photo of any city building or landmark to try!
          </p>

          <div className="flex items-center gap-4 my-4">
            <div className="h-px w-12 bg-zinc-800" />
            <span className="text-xs text-zinc-500 font-mono">OR</span>
            <div className="h-px w-12 bg-zinc-800" />
          </div>

          <button
            onClick={startCamera}
            id="start_camera_btn"
            disabled={isLoading}
            className="relative px-6 py-3 bg-zinc-800 hover:bg-zinc-700 hover:text-sky-400 text-zinc-200 rounded-2xl font-semibold border border-zinc-700 shadow-md flex items-center gap-2 group transition-all z-10"
          >
            <Camera size={18} className="transition-transform group-hover:rotate-6" />
            Open Camera Stream
          </button>
        </div>
      )}

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-start gap-2 text-xs bg-amber-500/10 text-amber-400 p-3 rounded-2xl border border-amber-500/20"
        >
          <AlertCircle size={14} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </motion.div>
      )}
    </div>
  );
}
