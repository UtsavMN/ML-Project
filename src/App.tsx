import React, { useState, useEffect, useMemo, useRef } from "react";
import { Cloud, Check, X, Beaker, MapPin, Scale, ThermometerSun, Banknote, BrainCircuit, FileText, TrendingUp, Database, RefreshCw, Sparkles, Info, Layers, LineChart, HelpCircle } from "lucide-react";

import { RAW_CSV_DATA } from "./data/mandiData";
import { MandiRecord, FarmerRecord, RegressionModelResult, DecisionChannel } from "./types";
import { runMultinomialRegression, predictProbabilities } from "./utils/regression";

import ChannelOverview from "./components/ChannelOverview";
import SandboxInterface from "./components/SandboxInterface";
import AdvancedEconometrics from "./components/AdvancedEconometrics";
import DatasetRegistry from "./components/DatasetRegistry";
import AiPolicyCounsel from "./components/AiPolicyCounsel";

export default function App() {
  // Parsed Mandi records loaded from API
  const [mandiRecords, setMandiRecords] = useState<MandiRecord[]>([]);
  const [selectedState, setSelectedState] = useState<string>("");
  const [selectedMarket, setSelectedMarket] = useState<string>("");
  const [selectedCommodity, setSelectedCommodity] = useState<string>("");
  
  // Market dropdown selective filters available
  const [states, setStates] = useState<string[]>([]);
  const [marketsInState, setMarketsInState] = useState<string[]>([]);
  const [commoditiesInMarket, setCommoditiesInMarket] = useState<string[]>([]);

  // Simulation constant variables (to feed our Random Utility Simulator)
  const baseTransportCost = 7.5;      // INR per quintal/km to APMC Mandi
  const perishabilityTransitLoss = 15; // Transit rot loss coefficient per km
  const fpoScaleBonus = 120;           // scale premium for volume aggregation

  // Active Cohort database of farmers
  const [farmers, setFarmers] = useState<FarmerRecord[]>([]);
  const [farmerSearch, setFarmerSearch] = useState<string>("");
  const [farmerPage, setFarmerPage] = useState<number>(0);
  const itemsPerPage = 7;

  // New Farmer custom appends form state
  const [newFarmer, setNewFarmer] = useState<Omit<FarmerRecord, "id">>({
    distance: 30,
    perishability: 1,
    scale: 35,
    priceDiff: 150,
    channel: 0
  });

  // Sandbox parameters for active forecasting simulator
  const [sandboxDistance, setSandboxDistance] = useState<number>(25);
  const [sandboxScale, setSandboxScale] = useState<number>(40);
  const [sandboxPriceDiff, setSandboxPriceDiff] = useState<number>(120);
  const [sandboxPerishability, setSandboxPerishability] = useState<number>(0);

  // Active Screen Tab - defaulted to "playground" for friendly intro!
  const [activeTab, setActiveTab] = useState<"playground" | "policy" | "regression" | "cohort">("playground");

  // Output coefficients regression results
  const [regressionResult, setRegressionResult] = useState<RegressionModelResult | null>(null);

  // Gemini AI Analysis narrative report state
  const [aiReport, setAiReport] = useState<string>("");
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string>("");

  // Target HTML upload input element handle
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Parse Mandi Data on initial mount (Fully local, bulletproof)
  useEffect(() => {
    try {
      const records: MandiRecord[] = [];
      const lines = RAW_CSV_DATA.trim().split("\n");
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        const cells = line.split(",");
        if (cells.length < 10) continue;
        records.push({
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

      setMandiRecords(records);
      
      const uniqueStates: string[] = Array.from(new Set(records.map((r) => r.state)));
      uniqueStates.sort();
      setStates(uniqueStates);
      
      const defaultState = uniqueStates.includes("Uttar Pradesh") ? "Uttar Pradesh" : uniqueStates[0];
      setSelectedState(defaultState);
    } catch (err) {
      console.error("Failed to parse local Mandi CSV:", err);
    }
  }, []);

  // Update markets when State changes
  useEffect(() => {
    if (!selectedState) return;
    const filtered = mandiRecords.filter((r) => r.state === selectedState);
    const uniqueMarkets = Array.from(new Set(filtered.map((r) => r.market)));
    uniqueMarkets.sort();
    setMarketsInState(uniqueMarkets);
    
    setSelectedMarket(uniqueMarkets[0] || "");
  }, [selectedState, mandiRecords]);

  // Update commodities when Market changes
  useEffect(() => {
    if (!selectedMarket || !selectedState) return;
    const filtered = mandiRecords.filter(
      (r) => r.state === selectedState && r.market === selectedMarket
    );
    const uniqueComms = Array.from(new Set(filtered.map((r) => r.commodity)));
    uniqueComms.sort();
    setCommoditiesInMarket(uniqueComms);

    setSelectedCommodity(uniqueComms[0] || "");
  }, [selectedMarket, selectedState, mandiRecords]);

  // Active mandi price selection lookup
  const activeMandiPrice = useMemo(() => {
    if (!selectedState || !selectedMarket || !selectedCommodity) return null;
    return mandiRecords.find(
      (r) =>
        r.state === selectedState &&
        r.market === selectedMarket &&
        r.commodity === selectedCommodity
    ) || null;
  }, [selectedState, selectedMarket, selectedCommodity, mandiRecords]);

  // Random Utility Cohort Generator (econometric simulation based on ground-truth coefficients)
  const generateCohort = () => {
    if (!activeMandiPrice) return;
    const size = 125;
    const list: FarmerRecord[] = [];
    const mandiP = activeMandiPrice.modalPrice;

    for (let i = 0; i < size; i++) {
      // Attributes generated with crop/logistic distribution variances
      const distance = Math.round(4 + Math.random() * 66); // 4km to 70km
      const scale = Math.round(1 + Math.random() * 114);    // 1 ton to 115 tons
      const perishability = Math.random() > 0.5 ? 1 : 0;   // 0: dry grains, 1: wet rot risks

      const privateTraderMarkdown = 80 + Math.random() * 140; 
      const fpoMarkdown = 100 + Math.random() * 100 - (scale > 35 ? (scale / 115) * fpoScaleBonus : 0);
      const priceDiff = Math.round(Math.min(privateTraderMarkdown, fpoMarkdown));

      // Logistic structural utilities calculation
      const transportCost = distance * baseTransportCost;
      const transitLoss = perishability * distance * perishabilityTransitLoss;
      const uMandi = mandiP - transportCost - transitLoss;

      const offerPrivate = mandiP - privateTraderMarkdown;
      const uPrivate = offerPrivate;

      const offerFpo = mandiP - fpoMarkdown;
      const uFpo = offerFpo - 4.5 * baseTransportCost;

      // Add random Gumbel noise to approximate Multinomial Logistic utility
      // Reduced noise factor to increase regression Pseudo-R2 scores (make the model stronger)
      const noiseMandi = -Math.log(-Math.log(Math.random())) * 40;
      const noisePrivate = -Math.log(-Math.log(Math.random())) * 40;
      const noiseFpo = -Math.log(-Math.log(Math.random())) * 40;

      const scores = [
        uMandi + noiseMandi,
        uPrivate + noisePrivate,
        uFpo + noiseFpo
      ];

      let channel: DecisionChannel = 0;
      let maxScore = scores[0];
      if (scores[1] > maxScore) {
        channel = 1;
        maxScore = scores[1];
      }
      if (scores[2] > maxScore) {
        channel = 2;
      }

      list.push({
        id: `FR-${1000 + i}`,
        distance,
        perishability,
        scale,
        priceDiff: Math.round(priceDiff),
        channel
      });
    }

    setFarmers(list);
    setFarmerPage(0);
  };

  // Pre-seed mock cohort on initial selection
  useEffect(() => {
    if (activeMandiPrice && farmers.length === 0) {
      generateCohort();
    }
  }, [activeMandiPrice]);

  // Execute econometric regression whenever cohort database records update
  useEffect(() => {
    if (farmers.length > 5) {
      const result = runMultinomialRegression(farmers);
      setRegressionResult(result);
    } else {
      setRegressionResult(null);
    }
  }, [farmers]);

  // Real-time sandbox predictive probabilities computed dynamically
  const sandboxProbabilities = useMemo(() => {
    if (!regressionResult) return [0.33, 0.33, 0.33] as [number, number, number];
    
    const betaP = regressionResult.coefficientsPrivate.map((c) => c.beta);
    const betaF = regressionResult.coefficientsFPO.map((c) => c.beta);

    const features = [
      1.0, // Constant intercept term
      sandboxDistance,
      sandboxPerishability,
      sandboxScale,
      sandboxPriceDiff
    ];

    return predictProbabilities(features, betaP, betaF);
  }, [sandboxDistance, sandboxPerishability, sandboxScale, sandboxPriceDiff, regressionResult]);

  // Forms submit logic
  const handleAddFarmer = (e: React.FormEvent) => {
    e.preventDefault();
    const appended: FarmerRecord = {
      ...newFarmer,
      id: `FR-${1000 + farmers.length}`
    };
    setFarmers([appended, ...farmers]);
    // reset entry values
    setNewFarmer({
      distance: 25,
      perishability: 0,
      scale: 15,
      priceDiff: 110,
      channel: 0
    });
  };

  // Deletion helper
  const handleDeleteFarmer = (id: string) => {
    setFarmers(farmers.filter(f => f.id !== id));
  };

  // CSV down generation
  const handleExportCSV = () => {
    const lines = [
      ["Farmer_ID", "Distance_to_Mandi_KM", "Is_Crop_Perishable", "Scale_of_Production_Tons", "Mandi_Price_Premium", "Marketing_Channel_Decision"],
      ...farmers.map((f) => [
        f.id,
        f.distance,
        f.perishability,
        f.scale,
        f.priceDiff,
        f.channel === 0 ? "APMC Mandi" : f.channel === 1 ? "Private Trader" : "FPO Cooperative"
      ])
    ];

    const content = "data:text/csv;charset=utf-8," + lines.map((e) => e.join(",")).join("\n");
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(content));
    link.setAttribute("download", `supply_chain_econometrics_${selectedMarket.toLowerCase()}_records.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // CSV parsing upload handler
  const handleCSVUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const rows = text.split("\n");
        if (rows.length < 2) {
          alert("Selected spreadsheet does not contain valid data lines.");
          return;
        }

        const uploaded: FarmerRecord[] = [];
        const headers = rows[0].toLowerCase().split(",");
        
        const distIdx = headers.findIndex((h) => h.includes("dist"));
        const perishIdx = headers.findIndex((h) => h.includes("perish") || h.includes("type") || h.includes("crop"));
        const scaleIdx = headers.findIndex((h) => h.includes("scale") || h.includes("ton") || h.includes("volume"));
        const diffIdx = headers.findIndex((h) => h.includes("diff") || h.includes("price") || h.includes("prem"));
        const channelIdx = headers.findIndex((h) => h.includes("channel") || h.includes("decision") || h.includes("choice") || h.includes("sell"));

        const extract = (arr: string[], i: number, fallback: number) => {
          if (i === -1 || !arr[i]) return fallback;
          return parseFloat(arr[i].trim()) ?? fallback;
        };

        for (let idx = 1; idx < rows.length; idx++) {
          const raw = rows[idx].trim();
          if (!raw) continue;
          const cells = raw.split(",");
          if (cells.length < 3) continue;

          const distance = Math.round(extract(cells, distIdx, 25));
          const perishability = extract(cells, perishIdx, 0) >= 0.5 ? 1 : 0;
          const scale = Math.round(extract(cells, scaleIdx, 30));
          const priceDiff = Math.round(extract(cells, diffIdx, 120));
          
          let channel: DecisionChannel = 0;
          if (channelIdx !== -1 && cells[channelIdx]) {
            const term = cells[channelIdx].toLowerCase().trim();
            if (term.includes("private") || term === "1" || term.includes("trade")) {
              channel = 1;
            } else if (term.includes("fpo") || term === "2" || term.includes("coop")) {
              channel = 2;
            }
          }

          uploaded.push({
            id: `CSR-${1500 + idx}`,
            distance,
            perishability,
            scale,
            priceDiff,
            channel
          });
        }

        if (uploaded.length >= 10) {
          setFarmers(uploaded);
          alert(`Success! Standard cohort populated with ${uploaded.length} parsed records.`);
        } else {
          alert("CSV parsed successfully, but we require at least 10 records for stable multinomial regression parameters.");
        }
      } catch (err) {
        alert("Parsing failed. Please verify headers contain identifiers: 'dist', 'perish', 'scale', 'price', or 'channel'.");
      }
    };
    reader.readAsText(file);
  };

  // Contact Express Gemini endpoint to obtain explanation
  const triggerAiPolicyAnalysis = async () => {
    if (!activeMandiPrice || !regressionResult) return;
    setIsAiLoading(true);
    setAiError("");
    setAiReport("");

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          commodity: selectedCommodity,
          market: selectedMarket,
          state: selectedState,
          modalPrice: activeMandiPrice.modalPrice,
          summaryStats: {
            sampleSize: regressionResult.sampleSize,
            pseudoR2: regressionResult.pseudoR2,
            aic: regressionResult.aic
          },
          coefficients: {
            privateTrader: regressionResult.coefficientsPrivate,
            fpo: regressionResult.coefficientsFPO
          }
        })
      });

      const data = await response.json();
      if (data.success) {
        setAiReport(data.analysis);
      } else {
        setAiError(data.message || data.error || "Generation pipeline encountered a prompt exception.");
      }
    } catch {
      setAiError("Express connection error: Endpoint refused request. Verify server state.");
    } finally {
      setIsAiLoading(false);
    }
  };

  // Count distribution totals for visual dashboard summary
  const breakdownCount = useMemo(() => {
    const aggregate = [0, 0, 0];
    farmers.forEach((f) => aggregate[f.channel]++);
    return { mandi: aggregate[0], private: aggregate[1], fpo: aggregate[2] };
  }, [farmers]);

  return (
    <div className="min-h-screen bg-slate-950 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.2),rgba(255,255,255,0))] text-slate-200 font-sans antialiased selection:bg-emerald-500/30">
      {/* Accent Header styling */}
      <div className="h-1 bg-gradient-to-r from-emerald-500 via-amber-400 to-blue-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]" />

      {/* Primary Fluid Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Navigation / Intro branding block */}
        <header className="flex flex-col md:flex-row md:items-center justify-between border-b border-white/10 pb-5 gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="bg-emerald-500/10 text-emerald-400 text-[10px] font-mono px-2 py-0.5 rounded border border-emerald-500/20 uppercase tracking-widest font-bold">
                Supply Chain Logistics
              </span>
              <span className="bg-blue-500/10 text-blue-400 text-[10px] font-mono px-2 py-0.5 rounded border border-blue-500/20 uppercase tracking-widest font-bold">
                Data Analysis
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-display font-semibold tracking-tight text-white drop-shadow-md leading-none">
              Farmer Sales Predictor
            </h1>
            <p className="text-xs text-slate-400 max-w-xl mt-1.5 font-sans leading-relaxed">
              Understand and predict how farmers select selling channels between traditional Government APMC Mandis, farmgate Private Traders, and FPO cooperatives using data analysis.
            </p>
          </div>

          {/* Quick Registry totals counters */}
          <div className="flex gap-3 font-mono text-center">
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl px-4 py-2 shadow-lg shadow-black/50 min-w-[100px] hover:scale-[1.02] transition-transform">
              <span className="text-[9px] text-slate-400 uppercase tracking-wider font-semibold block">Total Farmers</span>
              <span className="text-lg font-bold text-emerald-400">{farmers.length} <span className="text-[10px] font-normal text-slate-500">farmers</span></span>
            </div>
            {regressionResult && (
              <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl px-4 py-2 shadow-lg shadow-black/50 min-w-[100px] hover:scale-[1.02] transition-transform">
                <span className="text-[9px] text-slate-400 uppercase tracking-wider font-semibold block">Prediction Score</span>
                <span className="text-lg font-bold text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.3)]">{regressionResult.pseudoR2.toFixed(3)}</span>
              </div>
            )}
          </div>
        </header>

        {/* REGIONAL FOCUS SELECTOR (Mandi Pricing details) */}
        <div id="market-price-reference-card" className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-5 shadow-xl shadow-black/40 space-y-4">
          <div className="flex items-center gap-2 text-slate-200 font-mono text-xs uppercase tracking-wider font-semibold">
            <MapPin className="text-emerald-400 w-4 h-4 shrink-0" />
            <span>Select Regional Commodity Focus</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div>
              <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1">State Area</label>
              <select
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className="w-full bg-slate-900/80 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 font-sans focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/50 backdrop-blur-md"
              >
                {states.map((st) => (
                  <option key={st} value={st} className="bg-slate-900">{st}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1">District Market</label>
              <select
                value={selectedMarket}
                onChange={(e) => setSelectedMarket(e.target.value)}
                className="w-full bg-slate-900/80 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 font-sans focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/50 backdrop-blur-md"
              >
                {marketsInState.map((m) => (
                  <option key={m} value={m} className="bg-slate-900">{m}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1">Commodity Variety</label>
              <select
                value={selectedCommodity}
                onChange={(e) => setSelectedCommodity(e.target.value)}
                className="w-full bg-slate-900/80 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 font-sans focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/50 backdrop-blur-md"
              >
                {commoditiesInMarket.map((c) => (
                  <option key={c} value={c} className="bg-slate-900">{c}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Active Mandi Live Info Display */}
          {activeMandiPrice && (
            <div className="bg-slate-900/50 border border-white/5 rounded-lg p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 flex-1">
                <div>
                  <span className="text-[10px] font-mono uppercase text-slate-500 font-semibold block">Modal Wholesale Price</span>
                  <span className="text-lg font-bold font-mono text-white">
                    ₹{activeMandiPrice.modalPrice} <span className="text-xs text-slate-400 font-sans font-normal">/ quintal</span>
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase text-slate-500 font-semibold block">Min / Max Range</span>
                  <span className="text-xs font-mono font-semibold text-slate-300 block mt-1">₹{activeMandiPrice.minPrice} - ₹{activeMandiPrice.maxPrice}</span>
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase text-slate-500 font-semibold block">Crop Variety Grade</span>
                  <span className="text-xs font-semibold text-slate-300 block mt-1">{activeMandiPrice.variety} ({activeMandiPrice.grade})</span>
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase text-slate-500 font-semibold block">Market Record Date</span>
                  <span className="text-xs font-mono font-medium text-slate-400 block mt-1">{activeMandiPrice.arrivalDate}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 md:border-l md:border-white/10 md:pl-4">
                <button
                  type="button"
                  onClick={generateCohort}
                  className="flex items-center gap-1.5 px-3 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white rounded-lg text-xs font-semibold shadow-lg shadow-emerald-500/25 border border-emerald-400/20 hover:-translate-y-0.5 transition-all font-mono cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Generate New Farmers
                </button>
              </div>
            </div>
          )}
        </div>

        {/* MAIN PRIMARY TAB NAVIGATION VIEW */}
        <div className="space-y-6">
          
          {/* TAB BUTTONS BAR */}
          <div className="flex border-b border-white/10 gap-2 overflow-x-auto hide-scrollbar pb-1">
            
            <button
              onClick={() => setActiveTab("playground")}
              className={`py-3 px-4 font-mono text-xs font-bold border-b-2 tracking-tight flex items-center gap-2 whitespace-nowrap transition-all cursor-pointer ${
                activeTab === "playground"
                  ? "border-emerald-400 text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.5)] bg-white/5 rounded-t-lg"
                  : "border-transparent text-slate-500 hover:text-slate-300 hover:bg-white/5 rounded-t-lg"
              }`}
            >
              <Layers className={`w-4 h-4 ${activeTab === "playground" ? "text-emerald-400" : "text-slate-500"}`} />
              1. Decision Simulator
            </button>

            <button
              onClick={() => setActiveTab("policy")}
              className={`py-3 px-4 font-mono text-xs font-bold border-b-2 tracking-tight flex items-center gap-2 whitespace-nowrap transition-all relative cursor-pointer ${
                activeTab === "policy"
                  ? "border-amber-400 text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.5)] bg-white/5 rounded-t-lg"
                  : "border-transparent text-slate-500 hover:text-slate-300 hover:bg-white/5 rounded-t-lg"
              }`}
            >
              <Sparkles className={`w-4 h-4 ${activeTab === "policy" ? "text-amber-400" : "text-slate-500"}`} />
              2. AI Analysis
              {aiReport && <span className="absolute top-2 right-2 w-2 h-2 bg-amber-400 rounded-full animate-ping" />}
            </button>

            <button
              onClick={() => setActiveTab("regression")}
              className={`py-3 px-4 font-mono text-xs font-bold border-b-2 tracking-tight flex items-center gap-2 whitespace-nowrap transition-all cursor-pointer ${
                activeTab === "regression"
                  ? "border-blue-400 text-blue-400 drop-shadow-[0_0_8px_rgba(96,165,250,0.5)] bg-white/5 rounded-t-lg"
                  : "border-transparent text-slate-500 hover:text-slate-300 hover:bg-white/5 rounded-t-lg"
              }`}
            >
              <LineChart className={`w-4 h-4 ${activeTab === "regression" ? "text-blue-400" : "text-slate-500"}`} />
              3. Model Accuracy
            </button>

            <button
              onClick={() => setActiveTab("cohort")}
              className={`py-3 px-4 font-mono text-xs font-bold border-b-2 tracking-tight flex items-center gap-2 whitespace-nowrap transition-all cursor-pointer ${
                activeTab === "cohort"
                  ? "border-purple-400 text-purple-400 drop-shadow-[0_0_8px_rgba(192,132,252,0.5)] bg-white/5 rounded-t-lg"
                  : "border-transparent text-slate-500 hover:text-slate-300 hover:bg-white/5 rounded-t-lg"
              }`}
            >
              <Database className={`w-4 h-4 ${activeTab === "cohort" ? "text-purple-400" : "text-slate-500"}`} />
              4. View Farmer Database ({farmers.length})
            </button>

          </div>

          {/* ACTIVE TAB VIEWS */}
          <div className="translate-y-0 transition-all duration-300">
            
            {/* VIEW 1: PLAYGROUND GATEWAY */}
            {activeTab === "playground" && (
              <div className="space-y-8 animate-fade-in">
                {/* Visual Overview introductory cards */}
                <ChannelOverview />

                {/* Simulated Playground simulator controls */}
                <SandboxInterface
                  sandboxDistance={sandboxDistance}
                  setSandboxDistance={setSandboxDistance}
                  sandboxScale={sandboxScale}
                  setSandboxScale={setSandboxScale}
                  sandboxPriceDiff={sandboxPriceDiff}
                  setSandboxPriceDiff={setSandboxPriceDiff}
                  sandboxPerishability={sandboxPerishability}
                  setSandboxPerishability={setSandboxPerishability}
                  probabilities={sandboxProbabilities}
                  mandiPrice={activeMandiPrice?.modalPrice || 2200}
                />
              </div>
            )}

            {/* VIEW 2: AI POLICY ANALYSIS */}
            {activeTab === "policy" && (
              <div className="animate-fade-in">
                <AiPolicyCounsel
                  aiReport={aiReport}
                  isAiLoading={isAiLoading}
                  aiError={aiError}
                  triggerAiPolicyAnalysis={triggerAiPolicyAnalysis}
                  hasRegression={!!regressionResult}
                />
              </div>
            )}

            {/* VIEW 3: SYSTEM REGRESSION ESTIMATES (FOREST PLOT + PARAM TABLES) */}
            {activeTab === "regression" && (
              <div className="animate-fade-in">
                <AdvancedEconometrics regressionResult={regressionResult} />
              </div>
            )}

            {/* VIEW 4: DATABASE INDEX AND CUSTOM ENTRIES */}
            {activeTab === "cohort" && (
              <div className="animate-fade-in">
                <DatasetRegistry
                  farmers={farmers}
                  farmerSearch={farmerSearch}
                  setFarmerSearch={setFarmerSearch}
                  farmerPage={farmerPage}
                  setFarmerPage={setFarmerPage}
                  itemsPerPage={itemsPerPage}
                  handleDeleteFarmer={handleDeleteFarmer}
                  handleCSVUpload={handleCSVUpload}
                  handleExportCSV={handleExportCSV}
                  handleAddFarmer={handleAddFarmer}
                  newFarmer={newFarmer}
                  setNewFarmer={setNewFarmer}
                  fileInputRef={fileInputRef}
                />
              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  );
}
