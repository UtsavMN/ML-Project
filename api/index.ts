import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import { RAW_CSV_DATA } from "../src/data/mandiData.js";

dotenv.config();

// Lazily initialized Gemini Client (to avoid startup crash if API key is missing)
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is not defined. Please set it in Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

interface MandiRecord {
  state: string;
  district: string;
  market: string;
  commodity: string;
  variety: string;
  grade: string;
  arrivalDate: string;
  minPrice: number;
  maxPrice: number;
  modalPrice: number;
}

// Parse the raw CSV
const mandiRecords: MandiRecord[] = [];
try {
  const lines = RAW_CSV_DATA.trim().split("\n");
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const cells = line.split(",");
    if (cells.length < 10) continue;
    mandiRecords.push({
      state: cells[0].trim(),
      district: cells[1].trim(),
      market: cells[2].trim(),
      commodity: cells[3].trim(),
      variety: cells[4].trim(),
      grade: cells[5].trim(),
      arrivalDate: cells[6].trim(),
      minPrice: parseFloat(cells[7]) || 0,
      maxPrice: parseFloat(cells[8]) || 0,
      modalPrice: parseFloat(cells[9]) || 0,
    });
  }
} catch (err) {
  console.error("Error parsing Mandi CSV:", err);
}

const app = express();
const PORT = 3000;

app.use(express.json());

  // API Route: Fetch Mandi Records
  app.all("*", async (req, res, next) => {
    try {
      if (req.url.includes("mandi-records")) {
        return res.json({ success: true, records: mandiRecords });
      }
      
      if (req.url.includes("analyze") && req.method === "POST") {
        const {
          commodity,
          market,
          state,
          modalPrice,
          summaryStats,
          coefficients
        } = req.body;

        let ai;
        try {
          ai = getGeminiClient();
        } catch (keyErr: any) {
          return res.status(400).json({
            success: false,
            error: "API Key Not Found",
            message: "Please configure your GEMINI_API_KEY inside the secrets panel."
          });
        }

        const promptText = `
          You are an advanced agricultural economist and development policy advisor specializing in South Asian agri-supply chains.
          Your task is to analyze the results of a Multinomial Logistic Regression model fit on a cohort of farmers determining where they sell their produce.
          
          CONTEXT:
          Crop Market Focus: ${commodity} in ${market}, ${state} (APMC Mandi reference modal price: INR ${modalPrice}/quintal).
          
          REGRESSION RESULTS SUMMARY:
          - Reference Channel: APMC Mandi
          - Sample Size: ${summaryStats.sampleSize} farmers
          - McFadden's Pseudo R²: ${summaryStats.pseudoR2.toFixed(3)}
          - AIC: ${summaryStats.aic.toFixed(1)}
          
          COEFFICIENTS & ODDS RATIOS:
          ${JSON.stringify(coefficients, null, 2)}
          
          The coefficients translate to the log-odds of a farmer choosing 'Private Trader' (Farmgate Pick-up) or 'FPO' (Farmer Producer Organization) instead of the traditional 'APMC Mandi'.
          
          Please generate a comprehensive, highly engaging Research & Policy Brief (around 400-600 words) containing:
          1. Executive Review: A clear, plain-language breakdown of which factors (Distance, Crop Perishability, Price Differential, Scale of Production) are the most significant predictors (p < 0.05).
          2. Economics & Odds Ratio Interpretation: Provide a profound, qualitative explaining of the computed Odds Ratios (OR). For example, explain how the OR of Distance shows that farmgate collection by private traders becomes highly favored over Mandi as distance increases, or how FPOs serve bulk contracts for larger scale producers.
          3. Structural Bottleneck Analysis: Connect the data back to real-world structural challenges, such as cold chain storage, transportation distress, volume thresholds, and FPO capitalization.
          4. Strategic Policy Interventions: Concrete recommendations for agricultural ministries, cooperative leaders, or development agencies to optimize market efficiency, strengthen FPOs, and protect marginal farmers.

          Format your final response in luxurious, beautifully readable Markdown with clean sub-headings, key metric highlights, and bullet points. Do not include engineering labels, folder structures, or console logging notes. Speak with professional, academic poise.
        `;

        const response = await ai.models.generateContent({
          model: "gemini-2.5-flash",
          contents: promptText,
        });

        return res.json({ success: true, analysis: response.text });
      }

      // If it reaches here, let it pass to Vite middleware or production static handler
      next();
    } catch (err: any) {
      console.error("API error:", err);
      res.status(500).json({ success: false, error: err.message || "An unexpected error occurred." });
    }
  });

// Serve static UI assets and handle Dev/Prod proxying
if (process.env.NODE_ENV !== "production" && !process.env.VERCEL) {
  // Local development with Vite middleware
  createViteServer({
    server: { middlewareMode: true },
    appType: "spa",
    root: process.cwd() // Point Vite to project root
  }).then((vite) => {
    app.use(vite.middlewares);
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Development server running on port ${PORT}`);
    });
  }).catch((err) => {
    console.error("Failed to start Vite server:", err);
  });
} else if (!process.env.VERCEL) {
  // Local production mode
  const distPath = path.join(process.cwd(), "dist");
  app.use(express.static(distPath));
  app.get("*", (req, res) => {
    res.sendFile(path.join(distPath, "index.html"));
  });
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Production server running on port ${PORT}`);
  });
}

// Export for Vercel Serverless
export default app;
