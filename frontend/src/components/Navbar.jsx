import React from 'react';
import { Car, ShoppingCart, LogOut, User, ShieldCheck, PlusCircle } from 'lucide-react';

export default function Navbar({ 
  userToken, userRole, isAdminModeActive, onAdminToggle, onAddVehicleClick, onSignOutClick, onSignInClick, onCartClick 
}) {
  // Check if token claims confirm administrator credentials
  const isAdmin = userRole === 'ADMIN' || userRole === 'ROLE_ADMIN';

  return (
    <nav className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-blue-600 rounded-lg text-white">
              <Car className="w-6 h-6" />
            </div>
            <span className="font-bold text-xl tracking-tight">Apex<span className="text-blue-600">Motors</span></span>
          </div>
          
          <div className="flex items-center gap-4">
            {/* NEW: Add Vehicle Button for Admin */}
            {userToken && isAdmin && (
              <button 
                onClick={onAddVehicleClick}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white rounded-full text-xs font-bold uppercase tracking-wider hover:bg-blue-700 transition-all cursor-pointer shadow-xs"
              >
                <PlusCircle className="w-4 h-4" />
                <span className="hidden sm:inline">Add Vehicle</span>
              </button>
            )}

            {/* NEW: Admin Console Toggle Switch Button */}
            {userToken && isAdmin && (
              <button 
                onClick={onAdminToggle}
                className={`flex items-center gap-1.5 px-3 py-1.5 border rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  isAdminModeActive 
                    ? 'bg-amber-600 text-white border-amber-600 shadow-sm shadow-amber-100' 
                    : 'bg-white text-amber-700 border-amber-200 hover:bg-amber-50'
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                <span className="hidden sm:inline">{isAdminModeActive ? 'Exit Admin' : 'Admin Mode'}</span>
              </button>
            )}

            <button 
              onClick={onCartClick}
              className="p-2 text-gray-500 hover:text-blue-600 hover:bg-gray-100 rounded-full transition-all cursor-pointer"
            >
              <ShoppingCart className="w-5 h-5" />
            </button>
            
            {userToken ? (
              <button 
                onClick={onSignOutClick}
                className="flex items-center gap-2 px-3 py-1.5 border border-red-200 bg-red-50 text-red-700 rounded-full hover:bg-red-100 transition-all text-sm font-medium cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            ) : (
              <button 
                onClick={onSignInClick}
                className="flex items-center gap-2 px-3 py-1.5 border border-gray-200 rounded-full hover:bg-gray-50 transition-all text-sm font-medium cursor-pointer"
              >
                <User className="w-4 h-4 text-gray-500" />
                <span>Sign In</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
