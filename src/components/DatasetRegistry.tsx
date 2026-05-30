import React from "react";
import { FarmerRecord, DecisionChannel } from "../types";
import { Search, Upload, Download, Trash2, Plus, Info } from "lucide-react";

interface DatasetRegistryProps {
  farmers: FarmerRecord[];
  farmerSearch: string;
  setFarmerSearch: (val: string) => void;
  farmerPage: number;
  setFarmerPage: (val: number) => void;
  itemsPerPage: number;
  handleDeleteFarmer: (id: string) => void;
  handleCSVUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleExportCSV: () => void;
  handleAddFarmer: (e: React.FormEvent) => void;
  newFarmer: Omit<FarmerRecord, "id">;
  setNewFarmer: (val: Omit<FarmerRecord, "id">) => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
}

export default function DatasetRegistry({
  farmers,
  farmerSearch,
  setFarmerSearch,
  farmerPage,
  setFarmerPage,
  itemsPerPage,
  handleDeleteFarmer,
  handleCSVUpload,
  handleExportCSV,
  handleAddFarmer,
  newFarmer,
  setNewFarmer,
  fileInputRef
}: DatasetRegistryProps) {
  
  const filtered = farmers.filter(f => f.id.toLowerCase().includes(farmerSearch.toLowerCase()));
  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const paged = filtered.slice(farmerPage * itemsPerPage, (farmerPage + 1) * itemsPerPage);

  return (
    <div id="dataset-registry-component" className="space-y-6">
      
      {/* Search and Action Buttons */}
      <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-5 shadow-lg shadow-black/40 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-white drop-shadow-md uppercase tracking-wider font-mono">Farmer Records</h3>
            <p className="text-[10px] text-slate-400 font-sans">View, search, and delete individual farmer records</p>
          </div>

          <div className="flex flex-wrap gap-2 items-center">
            {/* Search Input bar */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                placeholder="Search Farmer ID..."
                value={farmerSearch}
                onChange={(e) => {
                  setFarmerSearch(e.target.value);
                  setFarmerPage(0);
                }}
                className="pl-8 pr-3 py-1.5 bg-slate-900/50 border border-white/10 rounded-lg text-xs font-sans text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 w-44"
              />
            </div>

            {/* CSV Import */}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 px-3 py-1.5 border border-white/10 bg-slate-900/50 text-slate-300 rounded-lg text-xs font-semibold hover:bg-white/10 hover:text-white cursor-pointer font-mono shadow-sm transition-colors"
            >
              <Upload className="w-3.5 h-3.5 text-amber-400 drop-shadow-[0_0_5px_rgba(251,191,36,0.6)]" /> Upload CSV
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleCSVUpload}
              accept=".csv"
              className="hidden"
            />

            {/* CSV Export */}
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-1.5 px-3 py-1.5 border border-white/10 bg-slate-900/50 text-slate-300 rounded-lg text-xs font-semibold hover:bg-white/10 hover:text-white cursor-pointer font-mono shadow-sm transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-amber-400 drop-shadow-[0_0_5px_rgba(251,191,36,0.6)]" /> Export CSV
            </button>
          </div>
        </div>

        {/* Data Table */}
        <div className="border border-white/10 rounded-lg overflow-hidden bg-transparent">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-900/80 border-b border-white/10 text-[10px] text-amber-400 drop-shadow-sm font-mono uppercase tracking-wider">
                <th className="p-3">Farmer ID</th>
                <th className="p-3">Distance to Mandi</th>
                <th className="p-3">Crop Type (Perishability)</th>
                <th className="p-3">Scale of Production</th>
                <th className="p-3">Mandi Price Bonus</th>
                <th className="p-3">Chosen Channel</th>
                <th className="p-3 text-right">Delete</th>
              </tr>
            </thead>
            <tbody>
              {paged.length > 0 ? (
                paged.map((f) => (
                  <tr key={f.id} className="hover:bg-white/5 border-b border-white/10 last:border-b-0 text-slate-300">
                    <td className="p-3 font-mono font-bold text-white drop-shadow-sm">{f.id}</td>
                    <td className="p-3 font-mono">{f.distance} km</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold leading-none border ${
                        f.perishability === 1
                          ? "bg-red-500/20 text-red-400 border-red-500/30 shadow-[0_0_8px_rgba(239,68,68,0.2)]"
                          : "bg-slate-700/50 text-slate-300 border-slate-600/50"
                      }`}>
                        {f.perishability === 1 ? "🍅 Fresh Perishable" : "🌾 Low Perish (Dry)"}
                      </span>
                    </td>
                    <td className="p-3 font-mono">{f.scale} Metric Tons</td>
                    <td className="p-3 font-mono text-slate-400">₹{f.priceDiff} / quintal</td>
                    <td className="p-3">
                      <span className={`font-semibold px-2 py-0.5 rounded text-[10px] ${
                        f.channel === 0
                          ? "bg-emerald-500/20 text-emerald-400 border border-emerald-400/30 shadow-[0_0_8px_rgba(52,211,153,0.2)]"
                          : f.channel === 1
                            ? "bg-amber-500/20 text-amber-400 border border-amber-400/30 shadow-[0_0_8px_rgba(251,191,36,0.2)]"
                            : "bg-blue-500/20 text-blue-400 border border-blue-400/30 shadow-[0_0_8px_rgba(96,165,250,0.2)]"
                      }`}>
                        {f.channel === 0 ? "APMC Mandi" : f.channel === 1 ? "Private Trader" : "FPO Cooperative"}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => handleDeleteFarmer(f.id)}
                        className="text-red-400 hover:text-red-300 hover:drop-shadow-[0_0_5px_rgba(248,113,113,0.8)] font-mono hover:scale-105 transition-all cursor-pointer"
                        title="Remove farmer option"
                      >
                        <Trash2 className="w-3.5 h-3.5 inline" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-500 font-mono">
                    No farmers matched this search string.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pager selection */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between font-mono text-xs text-slate-400 pt-1">
            <span>Page {farmerPage + 1} of {totalPages} ({filtered.length} total matched)</span>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setFarmerPage(Math.max(0, farmerPage - 1))}
                disabled={farmerPage === 0}
                className="px-2.5 py-1 bg-slate-800 border border-white/10 text-slate-300 hover:bg-slate-700 disabled:opacity-40 rounded cursor-pointer"
              >
                Previous
              </button>
              <button
                type="button"
                onClick={() => setFarmerPage(Math.min(totalPages - 1, farmerPage + 1))}
                disabled={farmerPage === totalPages - 1}
                className="px-2.5 py-1 bg-slate-800 border border-white/10 text-slate-300 hover:bg-slate-700 disabled:opacity-40 rounded cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Manual Input Form */}
      <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-5 shadow-lg shadow-black/40 space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-white drop-shadow-md uppercase tracking-wider font-mono">Manual Farmer Entry</h3>
          <p className="text-[10px] text-slate-400 font-sans">Manually add a new farmer to the database</p>
        </div>

        <form onSubmit={handleAddFarmer} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4 items-end">
          <div>
            <label className="block text-[10px] uppercase font-mono tracking-wider font-semibold text-slate-400 mb-1">
              Mandi Distance
            </label>
            <input
              type="number"
              min={1}
              max={150}
              value={newFarmer.distance}
              onChange={(e) => setNewFarmer({ ...newFarmer, distance: parseInt(e.target.value) || 12 })}
              className="w-full bg-slate-900/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400"
              required
            />
          </div>

          <div>
            <label className="block text-[10px] uppercase font-mono tracking-wider font-semibold text-slate-400 mb-1">
              Scale (Tons)
            </label>
            <input
              type="number"
              min={1}
              max={300}
              value={newFarmer.scale}
              onChange={(e) => setNewFarmer({ ...newFarmer, scale: parseInt(e.target.value) || 20 })}
              className="w-full bg-slate-900/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400"
              required
            />
          </div>

          <div>
            <label className="block text-[10px] uppercase font-mono tracking-wider font-semibold text-slate-400 mb-1">
              Mandi Premium (₹)
            </label>
            <input
              type="number"
              min={0}
              max={1000}
              value={newFarmer.priceDiff}
              onChange={(e) => setNewFarmer({ ...newFarmer, priceDiff: parseInt(e.target.value) || 50 })}
              className="w-full bg-slate-900/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400"
              required
            />
          </div>

          <div>
            <label className="block text-[10px] uppercase font-mono tracking-wider font-semibold text-slate-400 mb-1">
              Perishability
            </label>
            <select
              value={newFarmer.perishability}
              onChange={(e) => setNewFarmer({ ...newFarmer, perishability: parseInt(e.target.value) as 0 | 1 })}
              className="w-full bg-slate-900/50 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white font-sans focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400"
            >
              <option value={0}>🌾 Dry Grain (Low)</option>
              <option value={1}>🍅 Fresh Crop (High)</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] uppercase font-mono tracking-wider font-semibold text-slate-400 mb-1">
              Chosen Decision
            </label>
            <select
              value={newFarmer.channel}
              onChange={(e) => setNewFarmer({ ...newFarmer, channel: parseInt(e.target.value) as DecisionChannel })}
              className="w-full bg-slate-900/50 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white font-sans focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400"
            >
              <option value={0}>APMC Mandi</option>
              <option value={1}>Private Trader</option>
              <option value={2}>FPO Cooperative</option>
            </select>
          </div>

          <div className="sm:col-span-2 md:col-span-5 text-right">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-500 text-slate-900 rounded-lg text-xs font-semibold hover:bg-amber-400 shadow-[0_0_15px_rgba(251,191,36,0.4)] hover:shadow-[0_0_20px_rgba(251,191,36,0.6)] font-mono transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add Record to Database
            </button>
          </div>
        </form>
      </div>

    </div>
  );
}
