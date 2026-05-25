import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Modality } from "@google/genai";
import dotenv from "dotenv";
import { PRESET_LANDMARKS, LandmarkAnalysis } from "./src/presets.js";

dotenv.config();

const app = express();
const PORT = 3000;

// Increase request size limit to support rich base64 image uploads
app.use(express.json({ limit: "30mb" }));
app.use(express.urlencoded({ limit: "30mb", extended: true }));

let aiInstance: GoogleGenAI | null = null;

function getAI(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
    throw new Error("GEMINI_API_KEY is not configured or is a placeholder");
  }
  if (!aiInstance) {
    aiInstance = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiInstance;
}

// Landmark recognition with search grounding
app.post("/api/landmark/recognize", async (req, res) => {
  try {
    const { image, presetId } = req.body;

    // Check if the user specified a known preset
    if (presetId) {
      const preset = PRESET_LANDMARKS.find((p) => p.presetId === presetId);
      if (preset) {
        return res.json({ success: true, landmark: preset, isPreset: true });
      }
    }

    if (!image) {
      return res.status(400).json({ error: "Missing image file or presetId in request body" });
    }

    // Attempt to invoke model, fallback to smart matching if no API key is specified
    let ai;
    try {
      ai = getAI();
    } catch (err: any) {
      // Mock analysis for unknown custom uploads when key is missing so user doesn't crash
      console.warn("API key error, using simulated match: ", err.message);
      
      // Select a random preset as "Recognized Sim" or a general response
      const randomPreset = PRESET_LANDMARKS[Math.floor(Math.random() * PRESET_LANDMARKS.length)];
      return res.json({
        success: true,
        isSimulated: true,
        warning: "We've simulated this landmark recognition because your GEMINI_API_KEY is not configured yet. Configure your key in Settings > Secrets to unlock genuine landmark recognition on custom uploads!",
        landmark: {
          ...randomPreset,
          landmarkName: `${randomPreset.landmarkName} (Simulated Demo)`,
          historySummary: `[Demo Sandbox Mode] ${randomPreset.historySummary}`
        }
      });
    }

    // Clean base64 string
    const base64Data = image.replace(/^data:image\/\w+;base64,/, "");

    const prompt = `Analyze this image of a city street, landmark, historic building, monument, or natural attraction.
Identify the specific landmark or point of interest.
Run high-fidelity Google Search to fetch up-to-date, deep history, location coordinate context, facts, and engaging tour-guide narratives.

Return your analysis strictly of type JSON with the following structure:
{
  "landmarkName": "The identified landmark",
  "city": "City name where landmark resides",
  "country": "Country name",
  "latitude": 0.0, // Floating Lat
  "longitude": 0.0, // Floating Lng
  "yearBuilt": "Year built or opened",
  "historySummary": "A robust paragraph outlining historical origin, architect, key event, and cultural significance.",
  "scenicFunFacts": [
    "Interesting trivia point 1",
    "Interesting trivia point 2",
    "Interesting trivia point 3"
  ],
  "narratorVoiceText": "A welcoming and highly engaging oral script of about 80-100 words written in first-person tour guide voice, explaining to visitors what they are looking at, their surroundings, and inviting them to explore the interactive points.",
  "arHighlights": [
    {
      "title": "Architectural/Historic Feature 1",
      "description": "Short, striking fact about this exact feature or part of the landmark",
      "xPercent": 50, // Guess an approximate X percentage (0-100) on the landscape image of this specific highlight
      "yPercent": 25  // Guess an approximate Y percentage (0-100) on the landscape image
    },
    {
      "title": "Architectural/Historic Feature 2",
      "description": "Another short engaging detail",
      "xPercent": 35,
      "yPercent": 60
    },
    {
      "title": "Architectural/Historic Feature 3",
      "description": "A final noteworthy highlight point",
      "xPercent": 65,
      "yPercent": 75
    }
  ]
}

Position the "arHighlights" points logically relative to the height/aspect of the landmark. Ensure all fields are populated and valid JSON. Do not include any Markdown wrappers (\`\`\`json) inside the string block.`;

    const imagePart = {
      inlineData: {
        mimeType: "image/jpeg",
        data: base64Data,
      },
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: { parts: [imagePart, { text: prompt }] },
      config: {
        responseMimeType: "application/json",
        tools: [{ googleSearch: {} }]
      }
    });

    const rawText = response.text || "";
    let landmarkData: any;
    try {
      landmarkData = JSON.parse(rawText.trim());
    } catch (parseErr) {
      console.error("Failed to parse Gemini output as JSON, attempting cleanup", rawText);
      // Fallback cleanup if the model included formatting
      const cleanJson = rawText.replace(/```json/gi, "").replace(/```/gi, "").trim();
      landmarkData = JSON.parse(cleanJson);
    }

    // Extract search grounding citations
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const citations = chunks
      .map((chunk: any) => ({
        title: chunk.web?.title || chunk.maps?.title || "Search Authority Source",
        url: chunk.web?.uri || chunk.maps?.uri || "#"
      }))
      .filter((c: any) => c.url && c.url !== "#");

    landmarkData.groundingSources = citations;

    return res.json({
      success: true,
      landmark: landmarkData
    });
  } catch (err: any) {
    console.error("Landmark recognition error: ", err);
    res.status(500).json({ error: err.message || "Failed to recognize landmark" });
  }
});

// Text to Speech endpoint for narration
app.post("/api/landmark/tts", async (req, res) => {
  try {
    const { text, voice } = req.body;
    if (!text) {
      return res.status(400).json({ error: "Missing text for TTS" });
    }

    try {
      const ai = getAI();
      const response = await ai.models.generateContent({
        model: "gemini-3.1-flash-tts-preview",
        contents: [{ parts: [{ text: `Say cheerfully in a professional tour-guide speaker voice: ${text}` }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: voice || "Kore" }, // Kore, Zephyr, Puck, Fenrir, Charon
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        return res.json({ success: true, audio: base64Audio });
      } else {
        return res.status(500).json({ error: "TTS model output contains no audio bytes" });
      }
    } catch (ttsErr: any) {
      console.warn("Neural TTS error, signaling use of Web Speech SpeechSynthesis fallback:", ttsErr.message);
      return res.json({
        success: false,
        fallbackToWebSpeech: true,
        reason: ttsErr.message
      });
    }
  } catch (err: any) {
    res.status(500).json({ error: err.message || "TTS Service failed" });
  }
});

// Configure Vite middleware or production file serving
async function start() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error("Failed to start server: ", err);
});
