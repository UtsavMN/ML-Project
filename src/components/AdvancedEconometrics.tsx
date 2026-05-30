import React, { useState } from "react";
import { RegressionModelResult } from "../types";
import { CheckCircle, AlertTriangle, TrendingUp, Info, HelpCircle, ChevronDown, ChevronUp } from "lucide-react";

interface AdvancedEconometricsProps {
  regressionResult: RegressionModelResult | null;
}

export default function AdvancedEconometrics({ regressionResult }: AdvancedEconometricsProps) {
  const [showFaq, setShowFaq] = useState(false);

  if (!regressionResult) {
    return (
      <div className="flex flex-col items-center justify-center p-12 bg-slate-900/50 border border-white/10 rounded-xl text-center">
        <AlertTriangle className="w-10 h-10 text-amber-400 mb-2 drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]" />
        <h3 className="font-semibold text-white drop-shadow-md text-sm">Model Not Ready</h3>
        <p className="text-xs text-slate-400 max-w-sm mt-1">
          Please click "Re-Seed Farmers" above to run the analysis.
        </p>
      </div>
    );
  }

  // Draw forest plot logs (log scale projection onto SVG pixels)
  const getX = (odds: number) => {
    // 350 is the middle value corresponding to Odds Ratio = 1.0
    // If odds > 1.0, stretch right; if odds < 1.0, stretch left
    if (odds <= 0) return 100;
    const logVal = Math.log(odds);
    return 355 + Math.sign(logVal) * Math.min(235, Math.abs(logVal) * 140);
  };

  const gridVals = [0.1, 0.25, 0.5, 1.0, 2.0, 4.0, 8.0];

  return (
    <div id="advanced-econometrics-dashboard" className="space-y-8">
      
      {/* 1. Diagnostics Grid */}
      <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-5 shadow-lg shadow-black/40">
        <h3 className="text-sm font-semibold text-white drop-shadow-md uppercase tracking-wider font-mono mb-4">
          Model Accuracy Metrics
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 font-mono">
          <div className="bg-slate-900/50 rounded-lg p-3 border border-white/10">
            <div className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">Prediction Score</div>
            <div className="text-xl font-bold text-white drop-shadow-sm mt-1">{regressionResult.pseudoR2.toFixed(4)}</div>
            <span className={`text-[9px] font-sans font-medium px-1.5 py-0.5 rounded leading-none mt-1 inline-block ${
              regressionResult.pseudoR2 > 0.30
                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
                : "bg-amber-500/20 text-amber-300 border border-amber-400/30"
            }`}>
              {regressionResult.pseudoR2 > 0.30 ? "Strong Accuracy" : "Acceptable Accuracy"}
            </span>
          </div>

          <div className="bg-slate-900/50 rounded-lg p-3 border border-white/10">
            <div className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">Error Rate (AIC)</div>
            <div className="text-xl font-bold text-white drop-shadow-sm mt-1">{regressionResult.aic.toFixed(1)}</div>
            <span className="text-[10px] text-[10px] text-slate-500 font-sans block mt-1">Lower error implies better predictions</span>
          </div>

          <div className="bg-slate-900/50 rounded-lg p-3 border border-white/10">
            <div className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">Complexity Penalty</div>
            <div className="text-xl font-bold text-white drop-shadow-sm mt-1">{regressionResult.bic.toFixed(1)}</div>
            <span className="text-[10px] text-slate-500 font-sans block mt-1">Lower score is better</span>
          </div>

          <div className="bg-slate-900/50 rounded-lg p-3 border border-white/10">
            <div className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">Calculation Status</div>
            <div className="text-lg font-bold text-white drop-shadow-sm mt-1 flex items-center gap-1">
              {regressionResult.converged ? (
                <>
                  <CheckCircle className="text-emerald-400 w-4.5 h-4.5 drop-shadow-[0_0_5px_rgba(52,211,153,0.5)]" />
                  <span className="text-emerald-400 text-xs font-sans">Calculation complete</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="text-amber-400 w-4.5 h-4.5 drop-shadow-[0_0_5px_rgba(251,191,36,0.5)]" />
                  <span className="text-amber-400 text-xs font-sans">Still calculating...</span>
                </>
              )}
            </div>
            <span className="text-[10px] text-slate-500 font-sans block mt-1">Finished in {regressionResult.iterations} steps</span>
          </div>
        </div>
      </div>

      {/* 2. Forest Plot visualizer */}
      <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-5 shadow-lg shadow-black/40">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 border-b border-white/10 pb-3">
          <div>
            <h3 className="text-sm font-semibold text-white drop-shadow-md uppercase tracking-wider font-mono">
              Impact Visualizer
            </h3>
            <p className="text-[11px] text-slate-400 font-sans">
              Compared to the APMC Mandi option (baseline = 1.0)
            </p>
          </div>
          <div className="flex gap-4 text-[10px] font-mono">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-amber-400 rounded-sm inline-block shadow-[0_0_5px_rgba(251,191,36,0.8)]" /> Private Trader</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-blue-400 rounded-sm inline-block shadow-[0_0_5px_rgba(96,165,250,0.8)]" /> FPO Cooperative</span>
          </div>
        </div>

        {/* Custom SVG Odds-Ratio Forest Plot with dynamic rendering */}
        <div className="overflow-x-auto">
          <svg viewBox="0 0 620 250" className="w-full min-w-[550px] h-60">
            {/* Variable Rows */}
            <g className="text-xs font-mono font-medium fill-slate-300">
              <text x="10" y="45">Distance (per km)</text>
              <text x="10" y="95">Perishability (High Risk)</text>
              <text x="10" y="145">Scale of Crop (tons)</text>
              <text x="10" y="195">Mandi Price Premium (per INR)</text>
            </g>

            {/* Vertical grid lines mapping Log-odds to X coordinate pixels */}
            {gridVals.map((val) => {
              const x = getX(val);
              return (
                <g key={val}>
                  <line
                    x1={x}
                    y1="20"
                    x2={x}
                    y2="210"
                    className={val === 1.0 ? "stroke-white/30 stroke-[1.5]" : "stroke-white/10 stroke-1"}
                    strokeDasharray={val === 1.0 ? "4,4" : undefined}
                  />
                  <text x={x} y="225" className="text-[9px] font-mono fill-slate-400 text-anchor-middle" textAnchor="middle">
                    {val}
                  </text>
                </g>
              );
            })}

            {/* Plot coefficients for Private (Offset higher: y - 7) */}
            {regressionResult.coefficientsPrivate.slice(1).map((coef, idx) => {
              const y = 45 + idx * 50 - 7;
              const xCenter = getX(coef.oddsRatio);
              const xLeft = getX(coef.ciLower);
              const xRight = getX(coef.ciUpper);

              return (
                <g key={`private-${idx}`} className="group">
                  <title>{`${coef.variable}: OR=${coef.oddsRatio.toFixed(3)} [95% CI: ${coef.ciLower.toFixed(2)}-${coef.ciUpper.toFixed(2)}]`}</title>
                  {/* CI horizontal connector */}
                  <line x1={xLeft} y1={y} x2={xRight} y2={y} className="stroke-amber-400 drop-shadow-[0_0_5px_rgba(251,191,36,0.8)] stroke-2" />
                  {/* Ticks */}
                  <line x1={xLeft} y1={y - 3} x2={xLeft} y2={y + 3} className="stroke-amber-400 stroke-1.5" />
                  <line x1={xRight} y1={y - 3} x2={xRight} y2={y + 3} className="stroke-amber-400 stroke-1.5" />
                  {/* Square center */}
                  <rect x={xCenter - 4} y={y - 4} width="8" height="8" className="fill-amber-400 stroke-amber-200" />
                </g>
              );
            })}

            {/* Plot coefficients for FPO (Offset lower: y + 7) */}
            {regressionResult.coefficientsFPO.slice(1).map((coef, idx) => {
              const y = 45 + idx * 50 + 7;
              const xCenter = getX(coef.oddsRatio);
              const xLeft = getX(coef.ciLower);
              const xRight = getX(coef.ciUpper);

              return (
                <g key={`fpo-${idx}`} className="group">
                  <title>{`${coef.variable}: OR=${coef.oddsRatio.toFixed(3)} [95% CI: ${coef.ciLower.toFixed(2)}-${coef.ciUpper.toFixed(2)}]`}</title>
                  {/* CI horizontal connector */}
                  <line x1={xLeft} y1={y} x2={xRight} y2={y} className="stroke-blue-400 drop-shadow-[0_0_5px_rgba(96,165,250,0.8)] stroke-2" />
                  {/* Ticks */}
                  <line x1={xLeft} y1={y - 3} x2={xLeft} y2={y + 3} className="stroke-blue-400 stroke-1.5" />
                  <line x1={xRight} y1={y - 3} x2={xRight} y2={y + 3} className="stroke-blue-400 stroke-1.5" />
                  {/* Circle center */}
                  <circle cx={xCenter} cy={y} r="4.5" className="fill-blue-400 stroke-blue-200" />
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* 3. Parameter Tables */}
      <div className="grid grid-cols-1 gap-6">
        
        {/* Equation 1: Private vs Mandi */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl overflow-hidden shadow-lg shadow-black/40">
          <div className="bg-amber-900/20 px-4 py-2.5 border-b border-white/10 flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-amber-400">Option 1: Private Trader (Farmgate Pick-up)</span>
            <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded font-mono font-medium tracking-tight">Compared to APMC Mandi</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-900/50 border-b border-white/10 text-[10px] text-slate-400 font-mono uppercase">
                  <th className="p-3">Factor</th>
                  <th className="p-3">Raw Weight</th>
                  <th className="p-3">Error Margin</th>
                  <th className="p-3">Impact Multiplier</th>
                  <th className="p-3">Confidence Range</th>
                  <th className="p-3">Significance</th>
                </tr>
              </thead>
              <tbody>
                {regressionResult.coefficientsPrivate.map((coef) => (
                  <tr key={coef.variable} className="hover:bg-white/5 border-b border-white/10 last:border-b-0 text-slate-300">
                    <td className="p-3 font-semibold text-white">{coef.variable === "Intercept" ? "Constant Intercept" : coef.variable}</td>
                    <td className="p-3 font-mono">{coef.beta.toFixed(4)}</td>
                    <td className="p-3 font-mono text-slate-500">{coef.se.toFixed(4)}</td>
                    <td className="p-3 font-mono font-semibold text-amber-300 bg-amber-900/20">{coef.oddsRatio.toFixed(3)}</td>
                    <td className="p-3 font-mono text-slate-400">[{coef.ciLower.toFixed(2)}, {coef.ciUpper.toFixed(2)}]</td>
                    <td className="p-3">
                      <span className={`font-mono font-bold px-1.5 py-0.5 rounded text-[10px] ${
                        coef.pValue < 0.05
                          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 font-semibold"
                          : "text-slate-500"
                      }`}>
                        {coef.pValue < 0.001 ? "p < 0.001" : `p = ${coef.pValue.toFixed(3)}`}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Equation 2: FPO vs Mandi */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl overflow-hidden shadow-lg shadow-black/40">
          <div className="bg-blue-900/20 px-4 py-2.5 border-b border-white/10 flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-blue-400">Option 2: FPO Cooperative</span>
            <span className="text-[10px] bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded font-mono font-medium tracking-tight">Compared to APMC Mandi</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-900/50 border-b border-white/10 text-[10px] text-slate-400 font-mono uppercase">
                  <th className="p-3">Factor</th>
                  <th className="p-3">Raw Weight</th>
                  <th className="p-3">Error Margin</th>
                  <th className="p-3">Impact Multiplier</th>
                  <th className="p-3">Confidence Range</th>
                  <th className="p-3">Significance</th>
                </tr>
              </thead>
              <tbody>
                {regressionResult.coefficientsFPO.map((coef) => (
                  <tr key={coef.variable} className="hover:bg-white/5 border-b border-white/10 last:border-b-0 text-slate-300">
                    <td className="p-3 font-semibold text-white">{coef.variable === "Intercept" ? "Constant Intercept" : coef.variable}</td>
                    <td className="p-3 font-mono">{coef.beta.toFixed(4)}</td>
                    <td className="p-3 font-mono text-slate-500">{coef.se.toFixed(4)}</td>
                    <td className="p-3 font-mono font-semibold text-blue-300 bg-blue-900/20">{coef.oddsRatio.toFixed(3)}</td>
                    <td className="p-3 font-mono text-slate-400">[{coef.ciLower.toFixed(2)}, {coef.ciUpper.toFixed(2)}]</td>
                    <td className="p-3">
                      <span className={`font-mono font-bold px-1.5 py-0.5 rounded text-[10px] ${
                        coef.pValue < 0.05
                          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 font-semibold"
                          : "text-slate-500"
                      }`}>
                        {coef.pValue < 0.001 ? "p < 0.001" : `p = ${coef.pValue.toFixed(3)}`}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* 4. Mini Econometrics FAQ Under Toggle */}
      <div className="bg-white/5 border border-white/10 rounded-xl p-4 shadow-lg shadow-black/40">
        <button
          onClick={() => setShowFaq(!showFaq)}
          className="w-full flex items-center justify-between text-left text-xs font-semibold uppercase tracking-wider text-slate-300 font-mono focus:outline-none cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-slate-400" />
            How to Read These Charts
          </span>
          {showFaq ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showFaq && (
          <div className="border-t border-white/10 mt-3 pt-3 text-xs text-slate-400 space-y-3 font-sans leading-relaxed">
            <p>
              <strong>What is an Odds Ratio (OR)?</strong>
              <br />
              An Odds Ratio shows how a single extra unit of a trait impacts choice probability:
              <ul className="list-disc pl-4 mt-1 space-y-1">
                <li>If <code className="bg-white/10 px-1 rounded text-red-400 font-mono">OR &gt; 1.0</code> for a variable in Private Trader, it means higher values of represent a greater likelihood of choosing Private Trader instead of the APMC Mandi.</li>
                <li>If <code className="bg-white/10 px-1 rounded text-emerald-400 font-mono">OR &lt; 1.0</code>, it means high levels reduce chances, pushing the farmer back towards wholesale APMC Mandis.</li>
              </ul>
            </p>
            <p>
              <strong>How do I check for Statistical Significance?</strong>
              <br />
              Observe the <strong className="text-white">p-value</strong> column. If <code className="font-mono bg-white/10 px-1">p &lt; 0.05</code>, the trait exerts a scientifically significant structural pull. Likewise, the 95% Confidence Interval coordinates will not cross the neutral <code className="font-mono bg-white/10 px-1">1.0</code> baseline.
            </p>
          </div>
        )}
      </div>

    </div>
  );
}
