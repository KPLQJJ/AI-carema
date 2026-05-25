/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import {
  Camera,
  MapPin,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Compass,
  BookOpen,
  Sparkles,
  Info,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  Award,
  Globe,
  Flame,
  HelpCircle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import CameraUploader from "./components/CameraUploader.js";
import PresetSelector from "./components/PresetSelector.js";
import ArHUDVisualizer from "./components/ArHUDVisualizer.js";
import { LandmarkAnalysis } from "./presets.js";

// Audio state helper
type NarrationState = "stopped" | "loading" | "playing" | "paused";

export default function App() {
  const [selectedPresetId, setSelectedPresetId] = useState<string | null>(null);
  const [currentLandmark, setCurrentLandmark] = useState<LandmarkAnalysis | null>(null);
  const [imageBlobUrl, setImageBlobUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Audio / Voice narration states
  const [narrationState, setNarrationState] = useState<NarrationState>("stopped");
  const [selectedVoice, setSelectedVoice] = useState<string>("Kore"); // Kore, Zephyr, Puck, Fenrir
  const [useVoiceBackoff, setUseVoiceBackoff] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Stats / Badges simulated state
  const [visitedCount, setVisitedCount] = useState<number>(0);
  const [discoveredNames, setDiscoveredNames] = useState<string[]>([]);

  // Automatically load the first preset on launch to give user an immediate interactive wow-factor
  useEffect(() => {
    handleSelectPreset("eiffel_tower");
  }, []);

  // Track unique visits
  useEffect(() => {
    if (currentLandmark && !discoveredNames.includes(currentLandmark.landmarkName)) {
      setDiscoveredNames((prev) => [...prev, currentLandmark.landmarkName]);
      setVisitedCount((prev) => prev + 1);
    }
  }, [currentLandmark]);

  // Stop any active audios on current landmark transition
  useEffect(() => {
    stopNarration();
  }, [currentLandmark]);

  const handleSelectPreset = async (presetId: string) => {
    setIsLoading(true);
    setSelectedPresetId(presetId);
    setError(null);
    try {
      const response = await fetch("/api/landmark/recognize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ presetId }),
      });
      const data = await response.json();
      if (data.success && data.landmark) {
        setCurrentLandmark(data.landmark);
        setImageBlobUrl(null); // use the sample preset image instead
      } else {
        throw new Error(data.error || "Failed to load preset data");
      }
    } catch (err: any) {
      console.error(err);
      setError("Could not resolve landmark. Retrying server context...");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCustomImageScanned = async (base64Image: string) => {
    setIsLoading(true);
    setSelectedPresetId(null);
    setError(null);
    setImageBlobUrl(base64Image);
    try {
      const response = await fetch("/api/landmark/recognize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: base64Image }),
      });
      const data = await response.json();
      if (data.success && data.landmark) {
        setCurrentLandmark(data.landmark);
        if (data.warning) {
          // Soft notice if API Key is missing and simulation was triggered
          setError(data.warning);
        }
      } else {
        throw new Error(data.error || "Image identification failed");
      }
    } catch (err: any) {
      console.error(err);
      setError("Landmark recognition encountered an error or API key missing. Switch to custom presets to try the features!");
    } finally {
      setIsLoading(false);
    }
  };

  // Speaks using system browser WebSpeech API fallback
  const speakWebSpeech = (text: string) => {
    if (!window.speechSynthesis) {
      setError("Speech synthesis not supported on your terminal browser.");
      setNarrationState("stopped");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utteranceRef.current = utterance;
    
    utterance.onstart = () => setNarrationState("playing");
    utterance.onend = () => setNarrationState("stopped");
    utterance.onerror = (e) => {
      console.error("SpeechSynthesis error: ", e);
      setNarrationState("stopped");
    };

    window.speechSynthesis.speak(utterance);
  };

  const handleStartNarration = async () => {
    if (!currentLandmark) return;
    
    // Resume if already paused
    if (narrationState === "paused") {
      if (audioRef.current && !useVoiceBackoff) {
        audioRef.current.play().catch(() => {});
        setNarrationState("playing");
      } else if (window.speechSynthesis && useVoiceBackoff) {
        window.speechSynthesis.resume();
        setNarrationState("playing");
      }
      return;
    }

    setNarrationState("loading");
    const scriptText = currentLandmark.narratorVoiceText || currentLandmark.historySummary;

    try {
      const resp = await fetch("/api/landmark/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: scriptText, voice: selectedVoice }),
      });
      const data = await resp.json();

      if (data.success && data.audio) {
        setUseVoiceBackoff(false);
        const audioBytes = `data:audio/mp3;base64,${data.audio}`;
        if (audioRef.current) {
          audioRef.current.src = audioBytes;
        } else {
          audioRef.current = new Audio(audioBytes);
        }
        audioRef.current.onended = () => {
          setNarrationState("stopped");
        };
        audioRef.current.onerror = () => {
          console.warn("Audio element fail, backoff to web speech.");
          setUseVoiceBackoff(true);
          speakWebSpeech(scriptText);
        };
        await audioRef.current.play();
        setNarrationState("playing");
      } else {
        // Fallback to web browser SpeechSynthesis
        setUseVoiceBackoff(true);
        speakWebSpeech(scriptText);
      }
    } catch (err) {
      console.warn("TTS server call failed, trying browser-native presentation: ", err);
      setUseVoiceBackoff(true);
      speakWebSpeech(scriptText);
    }
  };

  const handlePauseNarration = () => {
    if (narrationState !== "playing") return;
    
    if (audioRef.current && !useVoiceBackoff) {
       audioRef.current.pause();
       setNarrationState("paused");
    } else if (window.speechSynthesis && useVoiceBackoff) {
       window.speechSynthesis.pause();
       setNarrationState("paused");
    }
  };

  const stopNarration = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = "";
    }
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setNarrationState("stopped");
  };

  const resetExplorer = () => {
    setCurrentLandmark(null);
    setImageBlobUrl(null);
    setSelectedPresetId(null);
    stopNarration();
    setError(null);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans selection:bg-sky-500/30 selection:text-white">
      {/* Upper Tech-Banner Navigation */}
      <header className="sticky top-0 z-50 border-b border-zinc-900 bg-zinc-950/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-tr from-sky-500 to-indigo-600 rounded-xl shadow-lg shadow-sky-500/10">
              <Compass size={22} className="text-white animate-spin-slow" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-sky-400 via-indigo-200 to-white bg-clip-text text-transparent">
                  AuraExplorer
                </span>
                <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-sky-950/50 text-sky-400 border border-sky-800/60 uppercase">
                  AR Tour Guide
                </span>
              </div>
              <p className="text-[10px] text-zinc-500 font-mono hidden sm:block">
                Powered by Gemini 3.5 & Google Search Grounding
              </p>
            </div>
          </div>

          {/* Gamified Travel HUD Indicators */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-zinc-900/80 px-3.5 py-1.5 rounded-xl border border-zinc-800 shadow-inner">
              <Flame size={14} className="text-rose-400" />
              <div className="text-right">
                <div className="text-[10px] text-zinc-500 leading-none">Visits logged</div>
                <div className="text-xs font-bold font-mono text-zinc-200 leading-tight">
                  {visitedCount} / 5 explorer destinations
                </div>
              </div>
            </div>

            <div className="hidden md:flex items-center gap-2 bg-zinc-900/80 px-3.5 py-1.5 rounded-xl border border-zinc-800 shadow-inner">
              <Award size={14} className="text-sky-400" />
              <div className="text-right">
                <div className="text-[10px] text-zinc-500 leading-none">Explorer Rank</div>
                <div className="text-xs font-bold font-mono text-zinc-200 leading-tight">
                  {visitedCount >= 3 ? "Globe Trotter" : "Novice Scout"}
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Soft floating error notices */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 flex gap-3 text-sm text-amber-300"
            >
              <Info size={18} className="shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-amber-200">Sandbox Guidance Notice</p>
                <p className="text-xs text-amber-300/80 mt-1 leading-relaxed">{error}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Dynamic State Layout split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Column A (Left): Interactive Inputs / Uploads (Takes columns on desktop) */}
          <div className="lg:col-span-12 space-y-8">
            {!currentLandmark ? (
              <div className="space-y-8">
                {/* Visual Intro Display */}
                <div className="text-center max-w-3xl mx-auto py-4 space-y-3">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-950/40 text-sky-400 border border-sky-800/50 text-xs font-mono">
                    <Sparkles size={12} className="animate-pulse" />
                    Revolutionizing City Sightseeing
                  </div>
                  <h1 className="text-4xl sm:text-5xl font-black text-slate-100 tracking-tight leading-none">
                    Snap Landmarks. Unlock Rich AR History.
                  </h1>
                  <p className="text-base text-zinc-400 max-w-2xl mx-auto font-light">
                    Take a live camera picture of a building or drop any travel photo. Our AI instantly identifies the landmark, accesses real-time historic publications, and creates an audio-guided AR tour workspace.
                  </p>
                </div>

                {/* Main Capture Box */}
                <div className="bg-zinc-950 border border-zinc-900 rounded-3xl p-6 shadow-xl">
                  <CameraUploader
                    isLoading={isLoading}
                    onImageSelected={handleCustomImageScanned}
                  />
                </div>

                {/* Preset Selector */}
                <div className="bg-zinc-950 border border-zinc-900 rounded-3xl p-6 shadow-xl">
                  <PresetSelector
                    onSelectPreset={handleSelectPreset}
                    selectedPresetId={selectedPresetId}
                    isLoading={isLoading}
                  />
                </div>
              </div>
            ) : (
              /* ACTIVE EXPLORER HUD DASHBOARD */
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Active HUD Simulator and Live View (Span 8) */}
                <div className="lg:col-span-8 space-y-6">
                  {/* AR Screen Stage */}
                  <div className="bg-zinc-950 border border-zinc-900 rounded-3xl p-4 md:p-6 shadow-2xl relative">
                    {isLoading && (
                      <div className="absolute inset-0 bg-black/70 backdrop-blur-md z-40 rounded-3xl flex flex-col items-center justify-center space-y-4">
                        <div className="w-10 h-10 border-4 border-sky-400 border-t-transparent rounded-full animate-spin" />
                        <div className="text-center">
                          <p className="font-mono text-xs text-sky-400 uppercase tracking-widest animate-pulse">Running Digital Analytics</p>
                          <p className="text-xs text-zinc-500 mt-1">Grounding search history & spatial overlays...</p>
                        </div>
                      </div>
                    )}

                    <ArHUDVisualizer
                      landmark={currentLandmark}
                      imageBlobUrl={imageBlobUrl}
                      onReset={resetExplorer}
                      isSimulated={!selectedPresetId && error?.includes("simulated")}
                    />
                  </div>

                  {/* Curated Historical Narrative & Sound Controls */}
                  <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-3xl p-6 shadow-xl space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-800/60">
                      <div>
                        <h2 className="text-sm uppercase tracking-wider font-mono font-bold text-sky-400 flex items-center gap-1.5">
                          <Volume2 size={16} /> Audio-Narrated Guide Clip
                        </h2>
                        <span className="text-[10px] text-zinc-500">
                          Select high-fidelity prebuilt AI voice models
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        {/* Prebuilt voices listing */}
                        <div className="flex items-center gap-1.5 bg-zinc-900 px-2 py-1 rounded-xl border border-zinc-800 text-xs">
                          <span className="text-[10px] text-zinc-500 font-mono">Voice:</span>
                          <select
                            value={selectedVoice}
                            onChange={(e) => {
                              setSelectedVoice(e.target.value);
                              stopNarration();
                            }}
                            className="bg-zinc-950 text-zinc-300 font-medium rounded-md px-1.5 py-0.5 border border-zinc-800 text-xs focus:ring-1 focus:ring-sky-500 outline-none cursor-pointer"
                          >
                            <option value="Kore">Kore (Balanced)</option>
                            <option value="Zephyr">Zephyr (Bright)</option>
                            <option value="Puck">Puck (Cheerful)</option>
                            <option value="Charon">Charon (Deeps)</option>
                            <option value="Fenrir">Fenrir (Classic)</option>
                          </select>
                        </div>

                        {/* Speech controls */}
                        <div className="flex items-center gap-1.5">
                          {narrationState === "playing" ? (
                            <button
                              onClick={handlePauseNarration}
                              className="p-2.5 bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 hover:text-sky-300 rounded-xl transition-all border border-sky-500/20"
                              title="Pause"
                            >
                              <Pause size={16} />
                            </button>
                          ) : (
                            <button
                              onClick={handleStartNarration}
                              disabled={narrationState === "loading"}
                              className="p-2.5 bg-sky-500 hover:bg-sky-600 text-white rounded-xl transition-all shadow-md disabled:bg-zinc-800 disabled:text-zinc-500 flex items-center gap-1.5 text-xs font-semibold"
                            >
                              {narrationState === "loading" ? (
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                              ) : (
                                <Play size={14} fill="currentColor" />
                              )}
                              Listen
                            </button>
                          )}

                          {narrationState !== "stopped" && (
                            <button
                              onClick={stopNarration}
                              className="p-2.5 bg-zinc-800 hover:bg-zinc-700 text-rose-400 rounded-xl transition-all border border-zinc-700"
                              title="Stop Audio"
                            >
                              <VolumeX size={16} />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Animated sound equalizer bars when active */}
                    {narrationState === "playing" && (
                      <div className="flex items-center gap-1.5 bg-sky-950/25 border border-sky-900/40 px-4 py-2.5 rounded-2xl">
                        <div className="flex items-end gap-0.5 h-4 shrink-0">
                          <span className="w-1 bg-sky-400 animate-[bounce_0.8s_infinite_100ms] h-2"></span>
                          <span className="w-1 bg-sky-400 animate-[bounce_0.5s_infinite_300ms] h-3"></span>
                          <span className="w-1 bg-sky-400 animate-[bounce_0.9s_infinite_200ms] h-1"></span>
                          <span className="w-1 bg-sky-400 animate-[bounce_0.7s_infinite_400ms] h-4"></span>
                          <span className="w-1 bg-sky-400 animate-[bounce_0.6s_infinite_150ms] h-2"></span>
                        </div>
                        <span className="text-xs font-mono text-sky-400">
                          {useVoiceBackoff ? "Synthesizing Local Browser Voice Narration..." : `Streaming Neural AI Audio (${selectedVoice} Model)...`}
                        </span>
                      </div>
                    )}

                    {/* Narrated Script Box */}
                    <div className="bg-zinc-950/80 p-5 rounded-2xl border border-zinc-800 shadow-inner relative overflow-hidden group">
                      <div className="absolute top-2 right-2 p-1 text-[10px] bg-zinc-900 font-mono text-sky-400 rounded-md border border-zinc-800 select-none">
                        ORAL COMPANION SCRIPT
                      </div>
                      <p className="text-sm md:text-base leading-relaxed text-zinc-300 italic">
                        "{currentLandmark.narratorVoiceText || "No narration text available."}"
                      </p>
                    </div>
                  </div>
                </div>

                {/* Historical data insights and references (Span 4) */}
                <div className="lg:col-span-4 space-y-6">
                  {/* Detailed History Card */}
                  <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-3xl p-6 shadow-xl space-y-5">
                    <h3 className="font-bold text-base text-zinc-200 flex items-center gap-2 pb-3 border-b border-zinc-800">
                      <BookOpen size={18} className="text-sky-400" />
                      Landmark Biography
                    </h3>
                    
                    <div className="space-y-4">
                      {/* Metric info list */}
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800/60">
                          <span className="text-[10px] text-zinc-500 uppercase font-mono block">Origination</span>
                          <span className="font-bold text-xs text-zinc-300 mt-1 block">Circa {currentLandmark.yearBuilt}</span>
                        </div>
                        <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800/60">
                          <span className="text-[10px] text-zinc-500 uppercase font-mono block">Accuracy</span>
                          <span className="font-bold text-xs text-emerald-400 mt-1 block flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span> Verified Search
                          </span>
                        </div>
                      </div>

                      <p className="text-xs md:text-sm text-zinc-300 leading-relaxed font-sans">
                        {currentLandmark.historySummary}
                      </p>
                    </div>
                  </div>

                  {/* Fun Facts Spotlights */}
                  <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-3xl p-6 shadow-xl space-y-4">
                    <h3 className="font-bold text-sm uppercase tracking-wider font-mono text-zinc-400 flex items-center gap-2">
                      <Sparkles size={16} className="text-sky-400" />
                      Insider Trivia Spotlights
                    </h3>

                    <ul className="space-y-3">
                      {currentLandmark.scenicFunFacts?.map((fact, fIdx) => (
                        <li key={fIdx} className="flex gap-2.5 text-xs text-zinc-300 leading-relaxed bg-zinc-950/40 p-3 rounded-xl border border-zinc-800/50 hover:border-zinc-700 transition-colors">
                          <span className="text-sky-400 font-bold font-mono">#{fIdx + 1}</span>
                          <span>{fact}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Verified Search Grounding Sources */}
                  {currentLandmark.groundingSources && currentLandmark.groundingSources.length > 0 && (
                    <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-3xl p-6 shadow-xl space-y-4">
                      <h3 className="font-bold text-xs uppercase tracking-wider font-mono text-zinc-400 flex items-center gap-2">
                        <Globe size={15} className="text-emerald-400" />
                        Search Grounding Sources
                      </h3>
                      
                      <div className="space-y-2">
                        {currentLandmark.groundingSources.map((src, sIdx) => (
                          <a
                            key={sIdx}
                            href={src.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between p-2.5 bg-zinc-950 hover:bg-zinc-900 border border-zinc-800/60 hover:border-zinc-750 rounded-xl text-xs text-sky-400 hover:text-sky-300 transition-all text-left"
                          >
                            <span className="truncate max-w-[85%] font-medium text-zinc-300">
                              {src.title}
                            </span>
                            <ExternalLink size={12} className="shrink-0 text-zinc-500 group-hover:text-sky-400 ml-1" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Dynamic Sandbox Selector bottom banner when active */}
        {currentLandmark && (
          <div className="bg-zinc-900/40 border border-zinc-800 p-6 rounded-3xl shadow-xl space-y-6">
            <PresetSelector
              onSelectPreset={handleSelectPreset}
              selectedPresetId={selectedPresetId}
              isLoading={isLoading}
            />
          </div>
        )}
      </main>

      {/* Aesthetic Footer */}
      <footer className="border-t border-zinc-900 bg-zinc-950 py-8 mt-auto text-center text-xs text-zinc-500 font-mono">
        <div className="max-w-7xl mx-auto px-4">
          <p>AuraExplorer • High-Fidelity Spatial AR Interactive Guide & Vision Grounding Engine</p>
          <p className="text-[10px] text-zinc-600 mt-1">
            Built using Gemini Models, Google Search APIs & React State Engines. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
