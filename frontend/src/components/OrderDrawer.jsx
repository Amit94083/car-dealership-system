import React, { useState, useEffect } from 'react';
import { X, ClipboardList, RefreshCw, AlertCircle } from 'lucide-react';
import { API_BASE_URL } from '../config';

export default function OrderDrawer({ isOpen, onClose, userToken }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isOpen && userToken) {
      fetchUserOrders();
    }
  }, [isOpen, userToken]);

  const fetchUserOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`${API_BASE_URL}/api/orders/my-orders`, {
        headers: {
          'Authorization': `Bearer ${userToken}`
        }
      });

      if (!response.ok) throw new Error('Failed to retrieve transactional order logs.');
      const data = await response.json();
      setOrders(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Dark overlay backdrop */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-xs transition-opacity" onClick={onClose} />

      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-xl flex flex-col">
          {/* Header */}
          <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50">
            <div className="flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-blue-600" />
              <h2 className="text-lg font-bold text-gray-900">Your Purchase History</h2>
            </div>
            <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg cursor-pointer transition-all">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content Area */}
          <div className="flex-1 overflow-y-auto p-6">
            {loading ? (
              <div className="text-center py-12">
                <RefreshCw className="w-6 h-6 text-blue-600 animate-spin mx-auto mb-2" />
                <p className="text-gray-500 text-xs font-medium">Loading transactional parameters...</p>
              </div>
            ) : error ? (
              <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            ) : orders.length === 0 ? (
              <div className="text-center py-16 border-2 border-dashed border-gray-200 rounded-xl px-4">
                <ClipboardList className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                <p className="text-gray-500 font-medium text-sm">No recorded vehicle purchases found.</p>
                <p className="text-gray-400 text-xs mt-1">Vehicles you buy will appear listed right here.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div key={order.id} className="p-4 border border-gray-200 rounded-xl bg-white shadow-xs hover:border-blue-200 transition-all">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100">
                          Order #{order.id}
                        </span>
                        <h4 className="font-bold text-gray-900 mt-2 text-sm">
                          Vehicle Reference Allocation ID: {order.vehicleId}
                        </h4>
                      </div>
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t border-gray-100 text-xs text-gray-500 font-medium">
                      <span>Quantity Secured: {order.quantityOrdered || order.quantity}</span>
                      <span className="text-gray-400 font-normal">{order.userEmail}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
