import React from 'react';
import { X, Trash2, ShieldAlert, Plus } from 'lucide-react';

export default function AdminPanel({ isOpen, onClose, vehicles, userToken, onDeleteVehicle }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-fade-in">
      <div className="w-full max-w-3xl bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100 flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-900 text-white">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-bold">Dealership Control Hub</h2>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg cursor-pointer transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Controls */}
        <div className="p-4 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
          <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
            Active Catalog Assets ({vehicles.length})
          </span>
          <button className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-lg transition-all shadow-xs cursor-pointer">
            <Plus className="w-4 h-4" />
            <span>Add Live Asset</span>
          </button>
        </div>

        {/* Content Table Area */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="overflow-x-auto border border-gray-200 rounded-xl">
            <table className="min-w-full divide-y divide-gray-200 text-sm text-left">
              <thead className="bg-gray-50 text-xs font-bold uppercase tracking-wider text-gray-500 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3">ID</th>
                  <th className="px-6 py-3">Vehicle Details</th>
                  <th className="px-6 py-3">Category</th>
                  <th className="px-6 py-3">Pricing</th>
                  <th className="px-6 py-3">Stock</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white font-medium text-gray-700">
                {vehicles.map((v) => (
                  <tr key={v.id} className="hover:bg-gray-50/70 transition-all">
                    <td className="px-6 py-4 font-bold text-gray-400">#{v.id}</td>
                    <td className="px-6 py-4">
                      <span className="font-extrabold text-gray-900">{v.make}</span> {v.model}
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs px-2 py-0.5 bg-gray-100 border border-gray-200 text-gray-600 rounded-md">
                        {v.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-bold text-gray-900">${v.price.toLocaleString()}</td>
                    <td className="px-6 py-4">
                      <span className={`text-xs px-2 py-0.5 font-bold rounded-md ${v.quantity > 0 ? 'text-green-700 bg-green-50' : 'text-red-700 bg-red-50'}`}>
                        {v.quantity} units
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => onDeleteVehicle(v.id, v.make, v.model)}
                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-100 rounded-lg transition-all cursor-pointer"
                        title="Delete Asset"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
