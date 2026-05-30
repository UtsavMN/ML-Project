import React from "react";
import { Landmark, Truck, Users2, ArrowRight, ShieldCheck, Coins, AlertOctagon } from "lucide-react";

export default function ChannelOverview() {
  return (
    <div id="channel-overview-section" className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h2 className="text-xl font-display font-semibold text-white drop-shadow-md tracking-tight">
            Understanding Farmer Sales Choices
          </h2>
          <p className="text-sm text-slate-400 mt-0.5">
            Farmers in developing regions stand at a three-way crossroads. Here is what they evaluate:
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Channel 1: APMC Mandi */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 hover:border-emerald-400/50 hover:shadow-[0_0_25px_rgba(52,211,153,0.15)] rounded-xl p-5 shadow-lg shadow-black/40 transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="bg-emerald-500/10 text-emerald-400 p-2.5 rounded-lg border border-emerald-500/20 shadow-[0_0_15px_rgba(52,211,153,0.2)]">
                <Landmark className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 shadow-[0_0_10px_rgba(52,211,153,0.3)] px-2 py-0.5 rounded uppercase">
                Traditional APMC
              </span>
            </div>
            
            <h3 className="text-base font-semibold text-white mb-2">APMC Mandi</h3>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              The main government wholesale market. Offers the highest prices, but farmers must pay for transport and risk crop damage during the journey.
            </p>

            <div className="space-y-2 border-t border-white/10 pt-3">
              <div className="flex items-center gap-1.5 text-xs">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span className="text-slate-300 font-medium">Highest bidding prices</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs">
                <Coins className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span className="text-slate-300">Open licensing auctions</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-amber-400 font-medium">
                <AlertOctagon className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>Transit rot & transport fee risk</span>
              </div>
            </div>
          </div>
        </div>

        {/* Channel 2: Private Traders */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 hover:border-amber-400/50 hover:shadow-[0_0_25px_rgba(251,191,36,0.15)] rounded-xl p-5 shadow-lg shadow-black/40 transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="bg-amber-500/10 text-amber-400 p-2.5 rounded-lg border border-amber-500/20 shadow-[0_0_15px_rgba(251,191,36,0.2)]">
                <Truck className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-400/30 shadow-[0_0_10px_rgba(251,191,36,0.3)] px-2 py-0.5 rounded uppercase">
                Farmgate Pick-up
              </span>
            </div>
            
            <h3 className="text-base font-semibold text-white mb-2">Private Trader</h3>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Local buyers who purchase crops right at the farm. Very convenient, saving farmers a trip, but they offer lower prices than the Mandi.
            </p>

            <div className="space-y-2 border-t border-white/10 pt-3">
              <div className="flex items-center gap-1.5 text-xs">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="text-slate-300 font-medium">Zero transport required</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs">
                <Coins className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="text-slate-300">Instant cash settling</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-red-400 font-medium">
                <AlertOctagon className="w-3.5 h-3.5 text-red-400 shrink-0" />
                <span>Priced significantly below Mandi</span>
              </div>
            </div>
          </div>
        </div>

        {/* Channel 3: FPOs & Cooperatives */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 hover:border-blue-400/50 hover:shadow-[0_0_25px_rgba(96,165,250,0.15)] rounded-xl p-5 shadow-lg shadow-black/40 transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="bg-blue-500/10 text-blue-400 p-2.5 rounded-lg border border-blue-500/20 shadow-[0_0_15px_rgba(96,165,250,0.2)]">
                <Users2 className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-mono font-bold bg-blue-500/20 text-blue-300 border border-blue-400/30 shadow-[0_0_10px_rgba(96,165,250,0.3)] px-2 py-0.5 rounded uppercase">
                Collective Pooling
              </span>
            </div>
            
            <h3 className="text-base font-semibold text-white mb-2">FPO / Cooperative</h3>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Farmer groups. Small farmers combine their crops to sell together in bulk. This helps them get better prices and share costs, but requires coordination.
            </p>

            <div className="space-y-2 border-t border-white/10 pt-3">
              <div className="flex items-center gap-1.5 text-xs">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                <span className="text-slate-300 font-medium">Bulk scale volume premiums</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs">
                <Coins className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                <span className="text-slate-300">Contract security checks</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-amber-400 font-medium">
                <AlertOctagon className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>Requires group aggregation steps</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
