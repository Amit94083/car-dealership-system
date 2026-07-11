import React, { useState, useEffect } from 'react';
import { X, Save, Car, IndianRupee, Package, Tag } from 'lucide-react';
import { API_BASE_URL } from '../config';

export default function EditVehicleModal({ isOpen, onClose, userToken, vehicle, onVehicleUpdated }) {
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [price, setPrice] = useState('');
  const [quantity, setQuantity] = useState('');
  const [category, setCategory] = useState('Electric');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Sync form inputs with the selected vehicle whenever it opens
  useEffect(() => {
    if (vehicle) {
      setMake(vehicle.make || '');
      setModel(vehicle.model || '');
      setPrice(vehicle.price || '');
      setQuantity(vehicle.quantity || '');
      setCategory(vehicle.category || 'Electric');
    }
  }, [vehicle, isOpen]);

  if (!isOpen || !vehicle) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`${API_BASE_URL}/api/vehicles/${vehicle.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${userToken}`
        },
        body: JSON.stringify({
          make,
          model,
          price: parseFloat(price),
          quantity: parseInt(quantity, 10),
          category,
          imageUrl: vehicle.imageUrl // Preserving original graphic mapping path
        })
      });

      if (!response.ok) throw new Error('Failed to update inventory record on backend server.');

      onVehicleUpdated();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100 relative animate-in fade-in zoom-in-95 duration-150">
        <button onClick={onClose} className="absolute top-4 right-4 p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg cursor-pointer transition-all">
          <X className="w-5 h-5" />
        </button>
        
        <div className="p-6 sm:p-8">
          <div className="flex items-center gap-2 mb-6">
            <div className="p-2 bg-blue-600 rounded-lg text-white">
              <Car className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold tracking-tight text-gray-900">Modify Asset Configurations</h2>
          </div>

          {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 text-xs font-medium rounded-lg">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1.5">Brand / Make</label>
                <input type="text" required value={make} onChange={(e) => setMake(e.target.value)} className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-all" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1.5">Model Variant</label>
                <input type="text" required value={model} onChange={(e) => setModel(e.target.value)} className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-all" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1.5">Adjusted Price (₹)</label>
                <div className="relative">
                  <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input type="number" min="0" required value={price} onChange={(e) => setPrice(e.target.value)} className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-all" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1.5">Update Stock</label>
                <div className="relative">
                  <Package className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input type="number" min="0" required value={quantity} onChange={(e) => setQuantity(e.target.value)} className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-all" />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1.5">Classification Category</label>
              <div className="relative">
                <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-all appearance-none cursor-pointer">
                  <option value="Electric">Electric</option>
                  <option value="Sports">Sports</option>
                  <option value="Sedan">Sedan</option>
                </select>
              </div>
            </div>

            <button type="submit" disabled={loading} className="w-full py-2.5 bg-blue-600 text-white font-semibold text-sm rounded-lg hover:bg-blue-700 transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer">
              <Save className="w-4 h-4" />
              <span>{loading ? 'Saving Updates...' : 'Commit Variations'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
