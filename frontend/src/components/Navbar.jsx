import React from 'react';
import { Car, ShoppingCart, LogOut, User } from 'lucide-react';

export default function Navbar({ userToken, onSignOutClick, onSignInClick, onCartClick }) {
  return (
    <nav className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-blue-600 rounded-lg text-white">
              <Car className="w-6 h-6" />
            </div>
            <span className="font-bold text-xl tracking-tight">
              Apex<span className="text-blue-600">Motors</span>
            </span>
          </div>

          <div className="flex items-center gap-4">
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
