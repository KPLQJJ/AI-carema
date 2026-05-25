import React, { useState } from "react";
import { Compass, RefreshCw, Layers, Shield, Sparkles, MapPin, Target, Eye } from "lucide-react";
import { LandmarkAnalysis, ARHighlight } from "../presets.js";
import { motion, AnimatePresence } from "motion/react";

interface ArHUDVisualizerProps {
  landmark: LandmarkAnalysis;
  imageBlobUrl: string | null; // Selected custom image or preset URL
  onReset: () => void;
  isSimulated?: boolean;
}

export default function ArHUDVisualizer({ landmark, imageBlobUrl, onReset, isSimulated }: ArHUDVisualizerProps) {
  const [activeHighlight, setActiveHighlight] = useState<ARHighlight | null>(null);
  const [hoveredHighlight, setHoveredHighlight] = useState<ARHighlight | null>(null);
  const [showHUDOverlay, setShowHUDOverlay] = useState(true);

  const displayImageSrc = imageBlobUrl || landmark.image;

  return (
    <div className="space-y-6">
      {/* Header controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-zinc-950 p-4 rounded-2xl border border-zinc-800 shadow-xl">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 font-mono border border-emerald-500/20 shadow-md">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
              Landmark Recognized
            </span>
            {isSimulated && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 font-mono">
                Sandbox Mode
              </span>
            )}
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-zinc-100 tracking-tight mt-1 flex items-center gap-2">
            {landmark.landmarkName}
          </h1>
          <p className="text-sm text-zinc-400 flex items-center gap-1.5 mt-0.5 font-sans">
            <MapPin size={14} className="text-rose-400" />
            {landmark.city}, {landmark.country}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowHUDOverlay(!showHUDOverlay)}
            id="toggle_hud_btn"
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-all ${
              showHUDOverlay
                ? "bg-sky-500/15 border-sky-400 text-sky-300"
                : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-300"
            }`}
          >
            <Layers size={14} />
            {showHUDOverlay ? "Hide HUD" : "Show HUD"}
          </button>
          
          <button
            onClick={onReset}
            id="scan_new_btn"
            className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 hover:text-sky-400 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md"
          >
            <RefreshCw size={14} />
            Scan New Landmark
          </button>
        </div>
      </div>

      {/* AR Live Simulator Viewport */}
      <div className="relative w-full aspect-video md:aspect-[21/9] lg:aspect-[16/7] rounded-3xl overflow-hidden shadow-2xl bg-zinc-950 border border-zinc-800 select-none group">
        {/* Main image */}
        <img
          src={displayImageSrc}
          alt={landmark.landmarkName}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transition-transform duration-700"
        />

        {/* Scan lines / Ambient visual overlay */}
        {showHUDOverlay && (
          <>
            <div className="absolute inset-0 bg-radial-gradient from-transparent via-transparent to-black/50 pointer-events-none" />
            {/* Horizontal sweep laser scanline */}
            <div className="absolute inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-sky-400/40 to-transparent shadow-[0_0_8px_rgba(56,189,248,0.5)] animate-bounce pointer-events-none" style={{ animationDuration: "8s" }} />
            {/* Grid overlay */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(18,24,38,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(18,24,38,0.04)_1px,transparent_1px)] bg-[size:30px_30px] pointer-events-none" />
          </>
        )}

        {/* Dynamic Hud Telemetry Marks */}
        <AnimatePresence>
          {showHUDOverlay && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 pointer-events-none flex flex-col justify-between p-4 md:p-6"
            >
              {/* Top Corners HUD */}
              <div className="flex justify-between items-start w-full">
                {/* Top Left Compass & Coords */}
                <div className="flex items-center gap-3 bg-black/60 backdrop-blur-md p-3 rounded-2xl border border-zinc-700/40 text-xs font-mono text-sky-400 shadow-md">
                  <Compass size={20} className="text-sky-400 animate-spin" style={{ animationDuration: "25s" }} />
                  <div>
                    <div className="text-[10px] text-zinc-400 uppercase tracking-wider">Spatial GPS</div>
                    <div className="font-bold">
                      {landmark.latitude.toFixed(4)}° N | {landmark.longitude.toFixed(4)}° {landmark.longitude >= 0 ? "E" : "W"}
                    </div>
                  </div>
                </div>

                {/* Top Right Range Finder */}
                <div className="hidden sm:flex items-center gap-3 bg-black/60 backdrop-blur-md p-3 rounded-2xl border border-zinc-700/40 text-xs font-mono text-zinc-300 shadow-md">
                  <div className="text-right">
                    <div className="text-[10px] text-zinc-500 uppercase tracking-wider">Alt Range</div>
                    <div className="font-bold text-sky-400">1,240m Sightline</div>
                  </div>
                  <Target size={18} className="text-sky-400 animate-pulse" />
                </div>
              </div>

              {/* Center Crosshair pointer */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-none opacity-40">
                <div className="w-8 h-8 border border-sky-400 rounded-full animate-ping" style={{ animationDuration: "3s" }} />
                <div className="absolute w-4 h-4 border-2 border-sky-400 rounded-full" />
                <span className="absolute w-4 h-px bg-sky-400" />
                <span className="absolute h-4 w-px bg-sky-400" />
              </div>

              {/* Bottom Corners HUD */}
              <div className="flex justify-between items-end w-full">
                {/* Bottom Left Sensor Status */}
                <div className="bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-xl border border-zinc-700/40 text-[9px] font-mono text-emerald-400 flex items-center gap-1.5">
                  <Shield size={10} />
                  <span>AR CORE: ACTIVE / HD LINK</span>
                </div>

                {/* Bottom Right HUD Status */}
                <div className="bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-xl border border-zinc-700/40 text-[9px] font-mono text-zinc-400">
                  FOV: 85° • ZOOM: 1.0X
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Hotspots overlays (Pulsing AR targets) */}
        {landmark.arHighlights.map((highlight, idx) => {
          const isClicked = activeHighlight?.title === highlight.title;
          const isHovered = hoveredHighlight?.title === highlight.title;
          return (
            <div
              key={idx}
              className="absolute z-20"
              style={{
                left: `${highlight.xPercent}%`,
                top: `${highlight.yPercent}%`,
                transform: "translate(-50%, -50%)",
              }}
            >
              {/* Pulsing ring selector button */}
              <button
                onMouseEnter={() => setHoveredHighlight(highlight)}
                onMouseLeave={() => setHoveredHighlight(null)}
                onClick={() => setActiveHighlight(isClicked ? null : highlight)}
                id={`hotspot_${idx}`}
                className="relative p-3 shrink-0 flex items-center justify-center group focus:outline-none focus:ring-2 focus:ring-sky-400 rounded-full"
              >
                {/* Rippling sonar effects */}
                <span className="absolute w-8 h-8 rounded-full bg-sky-400/20 scale-100 group-hover:scale-150 animate-ping pointer-events-none" />
                <span className={`absolute w-6 h-6 rounded-full bg-sky-500/40 transition-transform ${isClicked ? "scale-125 bg-rose-500/40" : "scale-100 group-hover:scale-125"}`} />
                <span className={`absolute w-3.5 h-3.5 rounded-full border border-white/40 shadow-md transition-colors ${isClicked ? "bg-rose-500" : "bg-sky-400 group-hover:bg-white"}`} />
                
                {/* Small indicator line label popup */}
                {!isClicked && (
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-black/80 backdrop-blur-md px-2.5 py-1 rounded-lg border border-zinc-700/50 text-[10px] font-semibold text-zinc-100 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 shadow-md pointer-events-none">
                    <Eye size={10} className="text-sky-400" />
                    {highlight.title}
                  </div>
                )}
              </button>
            </div>
          );
        })}

        {/* Translucent Highlight Detail Display Overlay inside AR Simulator */}
        <AnimatePresence>
          {activeHighlight && (
            <motion.div
              initial={{ opacity: 0, x: -60 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -60 }}
              className="absolute left-4 bottom-4 top-4 max-w-sm w-[calc(100%-2rem)] md:w-80 bg-zinc-950/85 backdrop-blur-lg rounded-2xl border border-zinc-800 shadow-2xl p-5 flex flex-col justify-between pointer-events-auto z-30 overflow-y-auto"
            >
              <div>
                <div className="flex justify-between items-start gap-4">
                  <span className="flex items-center gap-1 text-[10px] font-mono font-bold uppercase tracking-wider text-sky-400">
                    <Sparkles size={11} />
                    AR Scan Point
                  </span>
                  <button
                    onClick={() => setActiveHighlight(null)}
                    className="p-1 rounded-md hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors"
                  >
                    ×
                  </button>
                </div>
                
                <h3 className="font-bold text-lg text-zinc-100 mt-2.5 leading-snug">
                  {activeHighlight.title}
                </h3>
                <p className="text-xs text-zinc-300 mt-2 leading-relaxed font-sans font-light">
                  {activeHighlight.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-zinc-800/80 flex items-center justify-between text-[10px] font-mono text-zinc-400">
                <span>COORD: X:{activeHighlight.xPercent}% Y:{activeHighlight.yPercent}%</span>
                <span className="text-sky-400 animate-pulse">LINK DEPLOYED</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Guide Note */}
      <div className="flex items-start gap-2 bg-zinc-900/40 p-4 rounded-xl border border-zinc-800/40 text-xs text-zinc-400">
        <span className="font-semibold text-sky-300 flex items-center gap-1">
          <Eye size={14} className="shrink-0" /> Tip:
        </span>
        <span>Click on any pulsing blue hotspot overlay directly on the landmark scenery to explore architectural secrets, hidden stories, and structural trivia!</span>
      </div>
    </div>
  );
}
