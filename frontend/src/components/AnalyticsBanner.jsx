import React from 'react';
import { IndianRupee, CarFront, BarChart3, TrendingUp } from 'lucide-react';

export default function AnalyticsBanner({ vehicles, isAdminModeActive }) {
  // If the admin mode toggle isn't flipped on, keep the view clean and compact
  if (!isAdminModeActive) return null;

  // Compute metrics dynamically from the active data loop array
  const totalCapital = vehicles.reduce((sum, v) => sum + (v.price * v.quantity), 0);
  const totalFleetCount = vehicles.reduce((sum, v) => sum + v.quantity, 0);
  const averageValue = vehicles.length > 0 ? vehicles.reduce((sum, v) => sum + v.price, 0) / vehicles.length : 0;

  return (
    <div className="mb-8 grid grid-cols-1 sm:grid-cols-3 gap-4 animate-in fade-in slide-in-from-top-4 duration-200">
      {/* Metric 1: Capital Allocation */}
      <div className="bg-white border border-amber-200 rounded-xl p-5 shadow-xs flex items-center justify-between">
        <div>
          <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">Total Vault Capital</span>
          <h3 className="text-2xl font-black text-gray-900">₹{totalCapital.toLocaleString()}</h3>
        </div>
        <div className="p-3 bg-amber-50 rounded-xl text-amber-600">
          <IndianRupee className="w-6 h-6" />
        </div>
      </div>

      {/* Metric 2: Inventory Volume */}
      <div className="bg-white border border-amber-200 rounded-xl p-5 shadow-xs flex items-center justify-between">
        <div>
          <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">Fleet Stock Volume</span>
          <h3 className="text-2xl font-black text-gray-900">{totalFleetCount} units</h3>
        </div>
        <div className="p-3 bg-amber-50 rounded-xl text-amber-600">
          <CarFront className="w-6 h-6" />
        </div>
      </div>

      {/* Metric 3: Valuation Average */}
      <div className="bg-white border border-amber-200 rounded-xl p-5 shadow-xs flex items-center justify-between">
        <div>
          <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">Average Fleet Ask</span>
          <h3 className="text-2xl font-black text-gray-900">₹{Math.round(averageValue).toLocaleString()}</h3>
        </div>
        <div className="p-3 bg-amber-50 rounded-xl text-amber-600">
          <TrendingUp className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
}
