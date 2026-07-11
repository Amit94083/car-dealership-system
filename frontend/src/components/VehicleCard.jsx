import React from 'react';
import { Image, Trash2, Edit } from 'lucide-react';

export default function VehicleCard({ vehicle, isAdminModeActive, onPurchase, onDelete, onEdit }) {
  return (
    <div className="group bg-white border border-gray-200 rounded-xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col relative">
      
      {/* Visual Overlay Image Frame */}
      <div className="aspect-video bg-gray-100 border-b border-gray-200 flex items-center justify-center text-gray-400 relative overflow-hidden">
        {vehicle.imageUrl ? (
          <img 
            src={vehicle.imageUrl} 
            alt={`${vehicle.make} ${vehicle.model}`} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={(e) => {
              // fallback if URL fails to load
              e.target.onerror = null;
              e.target.style.display = 'none';
              // Display a fallback icon instead
              const parent = e.target.parentNode;
              if (parent) {
                const fallback = parent.querySelector('.fallback-icon');
                if (fallback) fallback.style.display = 'block';
              }
            }}
          />
        ) : null}
        <div className="fallback-icon hidden" style={{ display: vehicle.imageUrl ? 'none' : 'block' }}>
          <Image className="w-8 h-8 opacity-40 group-hover:scale-110 transition-transform" />
        </div>
        <span className="absolute top-3 right-3 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-white/90 text-gray-600 rounded-md border border-gray-200 shadow-xs">
          {vehicle.category}
        </span>
      </div>

      {/* Information Details Card Body Context Area */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="font-bold text-lg leading-tight mb-1 group-hover:text-blue-600 transition-colors">
            {vehicle.make} <span className="text-gray-500 font-medium">{vehicle.model}</span>
          </h3>
          <div className="flex items-center justify-between mb-4">
            <span className="text-2xl font-black text-gray-900">₹{vehicle.price.toLocaleString()}</span>
            <span className={`text-xs font-bold px-2 py-0.5 rounded-md ${vehicle.quantity > 0 ? 'text-green-700 bg-green-50' : 'text-red-600 bg-red-50'}`}>
              {vehicle.quantity > 0 ? `${vehicle.quantity} left` : 'Sold out'}
            </span>
          </div>
        </div>

        {/* Dynamic Action Buttons Conditional Scope */}
        {isAdminModeActive ? (
          <div className="grid grid-cols-2 gap-2">
            <button 
              onClick={() => onEdit(vehicle)}
              className="py-2 bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-600 hover:text-white rounded-lg font-bold text-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Edit className="w-4 h-4" />
              <span>Edit</span>
            </button>
            <button 
              onClick={() => onDelete(vehicle.id, vehicle.make, vehicle.model)}
              className="py-2 bg-red-50 text-red-600 border border-red-200 hover:bg-red-600 hover:text-white rounded-lg font-bold text-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete</span>
            </button>
          </div>
        ) : (
          <button 
            disabled={vehicle.quantity === 0}
            onClick={() => onPurchase(vehicle.id, vehicle.make, vehicle.model)}
            className={`w-full py-2 rounded-lg font-semibold text-sm transition-all shadow-xs cursor-pointer ${
              vehicle.quantity > 0 ? 'bg-gray-950 text-white hover:bg-blue-600' : 'bg-gray-100 text-gray-400 cursor-not-allowed'
            }`}
          >
            Purchase Vehicle
          </button>
        )}
      </div>
    </div>
  );
}
