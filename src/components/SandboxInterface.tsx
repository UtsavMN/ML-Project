import React from "react";
import { motion } from "motion/react";
import { Sliders, MapPin, Scale, Wheat, Landmark, Truck, Users2, HelpCircle } from "lucide-react";

interface SandboxInterfaceProps {
  sandboxDistance: number;
  setSandboxDistance: (val: number) => void;
  sandboxScale: number;
  setSandboxScale: (val: number) => void;
  sandboxPriceDiff: number;
  setSandboxPriceDiff: (val: number) => void;
  sandboxPerishability: number;
  setSandboxPerishability: (val: number) => void;
  probabilities: [number, number, number];
  mandiPrice: number;
}

export default function SandboxInterface({
  sandboxDistance,
  setSandboxDistance,
  sandboxScale,
  setSandboxScale,
  sandboxPriceDiff,
  setSandboxPriceDiff,
  sandboxPerishability,
  setSandboxPerishability,
  probabilities,
  mandiPrice
}: SandboxInterfaceProps) {
  const maxProb = Math.max(...probabilities);
  const chosenIndex = probabilities.indexOf(maxProb); // 0: Mandi, 1: Trader, 2: FPO

  // Human Counseling text
  const getInsightText = () => {
    if (chosenIndex === 0) {
      return `The Mandi Price Premium of ₹${sandboxPriceDiff}/ql is high enough for this farmer to accept the transit rot risks and travel the distance of ${sandboxDistance} km. The higher potential revenue overrides the physical travel challenges.`;
    } else if (chosenIndex === 1) {
      return `Convenience wins! Because Mandi is far away (${sandboxDistance} km) and the crop is highly perishable (e.g. fresh fruits), traveling would likely lead to massive crop rot. Selling directly to the Private Trader right at the farm gate is much safer, even at a lower price.`;
    } else {
      return `The scale of production is substantial (${sandboxScale} tons). This allows the farmer to secure premium collective bargains, volume pooling incentives, and lower transportation overhead at the local FPO aggregation yard nearby.`;
    }
  };

  const channels = [
    { name: "APMC Mandi", color: "emerald", icon: Landmark, desc: "Traditional Government Wholesale Yard" },
    { name: "Private Trader", color: "amber", icon: Truck, desc: "Instant Farmgate Settlement" },
    { name: "FPO Cooperative", color: "blue", icon: Users2, desc: "Collective Contract Aggregator" }
  ];

  return (
    <div id="sandbox-simulator-card" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      
      {/* Visual Input Panel (Left Column) */}
      <div className="lg:col-span-5 bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-5 shadow-lg shadow-black/40 space-y-6 transition-all hover:shadow-black/50 hover:border-white/20 hover:scale-[1.01]">
        <div className="flex items-center gap-2 border-b border-white/10 pb-3">
          <Sliders className="text-emerald-400 drop-shadow-md w-5 h-5" />
          <div>
            <h3 className="text-sm font-semibold text-white drop-shadow-md uppercase tracking-wider font-mono">1. Farmer Attributes</h3>
            <p className="text-[10px] text-slate-400 font-sans">Configure a hypothetical farmer scenario in real-time</p>
          </div>
        </div>

        <div className="space-y-5">
          {/* Slider 1: Distance */}
          <div className="space-y-1">
            <div className="flex justify-between items-center text-xs font-mono text-slate-300">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                Distance to Wholesale Mandi
              </span>
              <span className="bg-white/10 px-2 py-0.5 rounded font-bold text-white border border-white/20 drop-shadow-sm">
                {sandboxDistance} km
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={100}
              value={sandboxDistance}
              onChange={(e) => setSandboxDistance(parseInt(e.target.value))}
              className="w-full accent-emerald-400 cursor-pointer h-1.5 bg-slate-700 rounded-lg appearance-none shadow-[0_0_10px_rgba(52,211,153,0.2)]"
            />
            <div className="flex justify-between text-[9px] text-slate-500 font-mono">
              <span>Next door (1km)</span>
              <span>Remote (100km)</span>
            </div>
          </div>

          {/* Slider 2: Scale */}
          <div className="space-y-1">
            <div className="flex justify-between items-center text-xs font-mono text-slate-300">
              <span className="flex items-center gap-1">
                <Scale className="w-3.5 h-3.5 text-slate-400" />
                Scale of Crop Volume
              </span>
              <span className="bg-white/10 px-2 py-0.5 rounded font-bold text-white border border-white/20 drop-shadow-sm">
                {sandboxScale} Metric Tons
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={120}
              value={sandboxScale}
              onChange={(e) => setSandboxScale(parseInt(e.target.value))}
              className="w-full accent-emerald-400 cursor-pointer h-1.5 bg-slate-700 rounded-lg appearance-none shadow-[0_0_10px_rgba(52,211,153,0.2)]"
            />
            <div className="flex justify-between text-[9px] text-slate-500 font-mono">
              <span>Marginal (1 ton)</span>
              <span>Heavy Commercial (120 tons)</span>
            </div>
          </div>

          {/* Slider 3: Price Diff */}
          <div className="space-y-1">
            <div className="flex justify-between items-center text-xs font-mono text-slate-300">
              <span className="flex items-center gap-1">
                <Wheat className="w-3.5 h-3.5 text-slate-400" />
                Mandi Price Premium
              </span>
              <span className="bg-white/10 px-2 py-0.5 rounded font-bold text-white border border-white/20 drop-shadow-sm">
                ₹{sandboxPriceDiff} / quintal
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={300}
              value={sandboxPriceDiff}
              onChange={(e) => setSandboxPriceDiff(parseInt(e.target.value))}
              className="w-full accent-emerald-400 cursor-pointer h-1.5 bg-slate-700 rounded-lg appearance-none shadow-[0_0_10px_rgba(52,211,153,0.2)]"
            />
            <div className="flex justify-between text-[9px] text-slate-500 font-mono">
              <span>Zero difference (₹0)</span>
              <span>Extreme Mandi premium (₹300)</span>
            </div>
          </div>

          {/* Crop Perishability Selective buttons */}
          <div className="space-y-1.5">
            <label className="block text-xs font-mono text-slate-400 uppercase tracking-wider font-semibold">
              Crop Perishability (Transit Risk)
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSandboxPerishability(0)}
                className={`py-2 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
                  sandboxPerishability === 0
                    ? "bg-emerald-500/20 border-emerald-400 text-emerald-400 drop-shadow-[0_0_5px_rgba(52,211,153,0.5)] shadow-lg shadow-emerald-500/20"
                    : "bg-white/5 border-white/10 text-slate-400 hover:bg-white/10 hover:text-slate-300"
                }`}
              >
                🌾 Low Perish (Grains/Pulses)
              </button>
              <button
                type="button"
                onClick={() => setSandboxPerishability(1)}
                className={`py-2 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
                  sandboxPerishability === 1
                    ? "bg-red-500/20 border-red-400 text-red-400 drop-shadow-[0_0_5px_rgba(248,113,113,0.5)] shadow-lg shadow-red-500/20"
                    : "bg-white/5 border-white/10 text-slate-400 hover:bg-white/10 hover:text-slate-300"
                }`}
              >
                🍅 High Perish (Fruits/Veggies)
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Visual Simulation Dashboard (Right Column) */}
      <div className="lg:col-span-7 bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-5 shadow-lg shadow-black/40 space-y-6 flex flex-col justify-between">
        
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div>
              <span className="text-[10px] bg-white/10 text-slate-300 font-mono font-bold tracking-widest px-2 py-0.5 rounded border border-white/20">
                Interactive Prediction Path
              </span>
              <h3 className="text-base font-semibold text-white drop-shadow-md mt-1">
                Live Prediction Model
              </h3>
            </div>
            
            <div className="text-right">
              <span className="text-[10px] text-slate-400 font-mono block">Estimated Winner:</span>
              <span className={`text-xs font-mono font-bold uppercase rounded px-2 py-0.5 shadow-sm ${
                chosenIndex === 0 ? "bg-emerald-500/20 text-emerald-400 border border-emerald-400/30" :
                chosenIndex === 1 ? "bg-amber-500/20 text-amber-400 border border-amber-400/30" :
                "bg-blue-500/20 text-blue-400 border border-blue-400/30"
              }`}>
                {channels[chosenIndex].name}
              </span>
            </div>
          </div>

          {/* Farmer Decision Road Map Visualization */}
          <div className="bg-slate-900/50 rounded-xl p-6 border border-white/10 relative overflow-hidden h-48 flex items-center justify-between">
            {/* Background grid lines */}
            <div className="absolute inset-0 grid grid-cols-4 pointer-events-none opacity-[0.03]">
              <div className="border-r border-white" />
              <div className="border-r border-white" />
              <div className="border-r border-white" />
            </div>

            {/* FARM SITE (Left End) */}
            <div className="flex flex-col items-center space-y-1.5 z-10">
              <div className="w-12 h-12 bg-slate-800 text-white rounded-full flex items-center justify-center font-mono font-bold text-lg shadow-[0_0_15px_rgba(255,255,255,0.1)] border-2 border-slate-600">
                🚜
              </div>
              <span className="text-[11px] font-mono font-bold text-slate-300">Farmer Gate</span>
            </div>

            {/* Connecting Pathways */}
            <div className="absolute left-16 right-16 top-1/2 -translate-y-1/2 h-20 pointer-events-none opacity-40">
              <svg className="w-full h-full" overflow="visible">
                {/* Path 0: Upward curve to Mandi */}
                <path
                  d="M 10,40 Q 110,5 230,10"
                  fill="none"
                  className={chosenIndex === 0 ? "stroke-emerald-400 stroke-[3] drop-shadow-[0_0_8px_rgba(52,211,153,0.8)]" : "stroke-slate-600 stroke-1"}
                  strokeDasharray={chosenIndex === 0 ? "6,3" : "4,4"}
                />
                {/* Path 1: Straight to Trader */}
                <path
                  d="M 10,40 L 230,40"
                  fill="none"
                  className={chosenIndex === 1 ? "stroke-amber-400 stroke-[3] drop-shadow-[0_0_8px_rgba(251,191,36,0.8)]" : "stroke-slate-600 stroke-1"}
                  strokeDasharray={chosenIndex === 1 ? "6,3" : "4,4"}
                />
                {/* Path 2: Downward curve to FPO */}
                <path
                  d="M 10,40 Q 110,75 230,70"
                  fill="none"
                  className={chosenIndex === 2 ? "stroke-blue-400 stroke-[3] drop-shadow-[0_0_8px_rgba(96,165,250,0.8)]" : "stroke-slate-600 stroke-1"}
                  strokeDasharray={chosenIndex === 2 ? "6,3" : "4,4"}
                />
              </svg>
            </div>

            {/* ANIMATED FARMER VEHICLE MOVING */}
            <div className="absolute left-[80px] right-[80px] h-20 pointer-events-none">
              <motion.div
                animate={{
                  y: chosenIndex === 0 ? -25 : chosenIndex === 1 ? 0 : 25,
                  x: "50%",
                }}
                transition={{ type: "spring", stiffness: 85, damping: 15 }}
                className="absolute top-1/2 -translate-y-1/2 -ml-3 w-8 h-8 rounded-full shadow-[0_0_15px_rgba(255,255,255,0.2)] bg-slate-800 border border-slate-600 text-white flex items-center justify-center text-sm"
              >
                👨‍🌾
              </motion.div>
            </div>

            {/* THREE DESTINATION OPTIONS (Right End) */}
            <div className="flex flex-col justify-between h-full z-10 text-right pr-2">
              {channels.map((ch, idx) => {
                const Icon = ch.icon;
                const isSelected = chosenIndex === idx;
                const classColor = isSelected
                  ? idx === 0 ? "emerald" : idx === 1 ? "amber" : "blue"
                  : "neutral";

                return (
                  <div
                    key={idx}
                    className={`flex items-center gap-2 transition-all p-1 rounded-lg ${
                      isSelected ? "scale-105 font-semibold" : "opacity-60"
                    }`}
                  >
                    <span className="text-[10px] font-mono leading-none hidden sm:inline text-slate-400">
                      {(probabilities[idx] * 100).toFixed(0)}% Likelihood
                    </span>
                    <div
                      className={`w-9 h-9 rounded-lg border flex items-center justify-center shadow-sm ${
                        isSelected
                          ? idx === 0 ? "bg-emerald-500/20 border-emerald-400 text-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.3)]"
                          : idx === 1 ? "bg-amber-500/20 border-amber-400 text-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.3)]"
                          : "bg-blue-500/20 border-blue-400 text-blue-400 shadow-[0_0_10px_rgba(96,165,250,0.3)]"
                          : "bg-white/5 border-white/10 text-slate-500"
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Diagnostic probability indicators & Human Narrative Guidance */}
        <div className="space-y-3.5">
          {/* Progress Bars */}
          <div className="grid grid-cols-3 gap-3">
            {channels.map((ch, idx) => {
              const capColor = ch.color;
              return (
                <div key={idx} className="bg-slate-900/50 rounded-lg p-2.5 border border-white/10 flex flex-col justify-between hover:bg-white/5 transition-colors">
                  <span className="text-[10px] font-mono text-slate-400 block truncate">{ch.name}</span>
                  <div className="flex items-baseline gap-1.5 mt-1.5">
                    <span className="text-base font-bold font-mono">
                      {(probabilities[idx] * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden mt-1">
                    <div
                      className={`h-full transition-all duration-300 ${
                        idx === 0 ? "bg-emerald-400 drop-shadow-[0_0_5px_rgba(52,211,153,0.8)]" : idx === 1 ? "bg-amber-400 drop-shadow-[0_0_5px_rgba(251,191,36,0.8)]" : "bg-blue-400 drop-shadow-[0_0_5px_rgba(96,165,250,0.8)]"
                      }`}
                      style={{ width: `${probabilities[idx] * 100}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Human Explanatory counsel */}
          <div className="bg-white/5 border border-white/10 backdrop-blur-sm rounded-lg p-4 text-[12px] leading-relaxed relative flex gap-2 shadow-lg">
            <span className="text-base leading-none">💡</span>
            <div>
              <p className="text-slate-200 font-sans">
                <strong>How to read this decision:</strong>
              </p>
              <p className="text-slate-400 font-sans mt-1">
                {getInsightText()}
              </p>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
