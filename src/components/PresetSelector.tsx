import React from "react";
import { PRESET_LANDMARKS, LandmarkAnalysis } from "../presets.js";
import { MapPin, ArrowRight } from "lucide-react";
import { motion } from "motion/react";

interface PresetSelectorProps {
  onSelectPreset: (presetId: string) => void;
  selectedPresetId: string | null;
  isLoading: boolean;
}

export default function PresetSelector({ onSelectPreset, selectedPresetId, isLoading }: PresetSelectorProps) {
  return (
    <div className="space-y-4">
      <div className="text-center">
        <h4 className="text-xs uppercase tracking-widest text-sky-400 font-mono font-bold">
          Destination Virtual Explorer
        </h4>
        <h2 className="text-xl md:text-2xl font-bold text-zinc-100 tracking-tight mt-1">
          Or Select a Famous City Landmark to Demo
        </h2>
        <p className="text-sm text-zinc-400 max-w-lg mx-auto mt-2">
          Don't have a custom photo ready? Tap any preset destination below to instantly launch the AR tour overlay and speech-synthesized narration!
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 pt-4">
        {PRESET_LANDMARKS.map((preset, index) => {
          const isSelected = selectedPresetId === preset.presetId;
          return (
            <motion.div
              key={preset.presetId}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ scale: 1.03, y: -2 }}
              onClick={() => !isLoading && onSelectPreset(preset.presetId)}
              className={`group relative aspect-[3/4] rounded-2xl overflow-hidden cursor-pointer shadow-lg border-2 transition-all duration-300 ${
                isSelected
                  ? "border-sky-400 ring-4 ring-sky-500/20"
                  : "border-zinc-800 hover:border-zinc-700 hover:shadow-sky-500/5"
              } ${isLoading ? "pointer-events-none opacity-50" : ""}`}
            >
              {/* Image background with gradient overlay */}
              <img
                src={preset.image}
                alt={preset.landmarkName}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent flex flex-col justify-end p-3">
                <span className="flex items-center gap-1 text-[10px] text-sky-300 font-mono font-medium">
                  <MapPin size={10} />
                  {preset.city}
                </span>
                <h3 className="font-bold text-sm text-zinc-100 mt-1 leading-tight group-hover:text-sky-300 transition-colors">
                  {preset.landmarkName}
                </h3>
                <span className="text-[10px] text-zinc-400 font-mono mt-0.5">
                  Est. {preset.yearBuilt}
                </span>

                <div className="absolute top-2 right-2 p-1.5 rounded-full bg-zinc-900/80 border border-zinc-700/50 backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity">
                  <ArrowRight size={12} className="text-sky-400" />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
