import React, { useState, useEffect } from 'react';
import { Car, Search, Filter, ShoppingCart, User, SlidersHorizontal, Image, RefreshCw, LogOut, X, Lock, Mail } from 'lucide-react';

export default function App() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  
  // Auth state configurations
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [userToken, setUserToken] = useState(localStorage.getItem('token') || null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState(null);
  const [authLoading, setAuthLoading] = useState(false);

  const categories = ['All', 'Electric', 'Sports', 'Sedan'];

  useEffect(() => {
    fetchVehicles();
  }, []);

  const fetchVehicles = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch('http://localhost:8080/api/vehicles');
      if (!response.ok) throw new Error(`Server status error: ${response.status}`);
      const data = await response.json();
      setVehicles(data);
    } catch (err) {
      setError(err.message || "Could not bridge connection to the backend database server.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      setAuthLoading(true);
      setAuthError(null);
      
      const response = await fetch('http://localhost:8080/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      // 1. Read the stream exactly ONCE as raw text right away
      const rawText = await response.text();

      // 2. Handle server failure states gracefully
      if (!response.ok) {
        let errorMessage = 'Authentication failed.';
        try {
          const errorData = JSON.parse(rawText);
          errorMessage = errorData.message || errorMessage;
        } catch (e) {
          if (rawText) errorMessage = rawText;
        }
        throw new Error(errorMessage);
      }

      // 3. Parse out the token data safely from our single variable string
      let tokenValue = '';
      try {
        const data = JSON.parse(rawText);
        tokenValue = data.token || data.jwt || rawText;
      } catch (e) {
        tokenValue = rawText; // If it's not JSON, the text itself is the token string
      }

      if (!tokenValue || tokenValue.trim() === '') {
        throw new Error("The backend authenticated successfully but returned an empty response body.");
      }

      // 4. Commit values to application state maps
      localStorage.setItem('token', tokenValue.trim());
      setUserToken(tokenValue.trim());
      setIsAuthModalOpen(false);
      setEmail('');
      setPassword('');
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUserToken(null);
  };

  const filteredVehicles = vehicles.filter(vehicle => {
    const matchesSearch = `${vehicle.make} ${vehicle.model}`.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || vehicle.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      {/* Global Navigation Bar */}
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
              <button className="p-2 text-gray-500 hover:text-blue-600 hover:bg-gray-100 rounded-full transition-all">
                <ShoppingCart className="w-5 h-5" />
              </button>
              
              {userToken ? (
                <button 
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-3 py-1.5 border border-red-200 bg-red-50 text-red-700 rounded-full hover:bg-red-100 transition-all text-sm font-medium cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              ) : (
                <button 
                  onClick={() => setIsAuthModalOpen(true)}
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

      {/* Main Content Showcase */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 p-6 sm:p-10 bg-gradient-to-r from-blue-700 to-indigo-800 rounded-2xl text-white shadow-md">
          <h1 className="text-2xl sm:text-4xl font-extrabold mb-2">Find Your Perfect Drive</h1>
          <p className="text-blue-100 text-sm sm:text-base max-w-md">Discover premium options synchronized directly with our running backend database state layer.</p>
        </div>

        {/* Live Search and Filters */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input 
              type="text" 
              placeholder="Search by brand or model..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
            />
          </div>
          
          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
            <SlidersHorizontal className="w-4 h-4 text-gray-400 shrink-0 hidden sm:block" />
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-all cursor-pointer ${
                  selectedCategory === category 
                    ? 'bg-blue-600 text-white shadow-xs' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* Grid Container Content */}
        {loading ? (
          <div className="text-center py-24 bg-white border border-gray-200 rounded-2xl">
            <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-3" />
            <p className="text-gray-500 font-medium text-sm">Synchronizing vehicle showroom components...</p>
          </div>
        ) : error ? (
          <div className="text-center py-16 bg-red-50 border border-red-200 rounded-2xl p-6">
            <p className="text-red-700 font-semibold mb-2">Database Connection Failed</p>
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        ) : filteredVehicles.length === 0 ? (
          <div className="text-center py-16 bg-white border border-gray-200 rounded-2xl">
            <Filter className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No results matched your parameters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredVehicles.map((vehicle) => (
              <div key={vehicle.id} className="group bg-white border border-gray-200 rounded-xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col">
                <div className="aspect-video bg-gray-100 border-b border-gray-200 flex items-center justify-center text-gray-400 relative">
                  <Image className="w-8 h-8 opacity-40 group-hover:scale-110 transition-transform" />
                  <span className="absolute top-3 right-3 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-white/90 text-gray-600 rounded-md border border-gray-200">
                    {vehicle.category}
                  </span>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-lg leading-tight mb-1 group-hover:text-blue-600 transition-colors">
                      {vehicle.make} <span className="text-gray-500 font-medium">{vehicle.model}</span>
                    </h3>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-2xl font-black text-gray-900">${vehicle.price.toLocaleString()}</span>
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-md ${vehicle.quantity > 0 ? 'text-green-700 bg-green-50' : 'text-red-600 bg-red-50'}`}>
                        {vehicle.quantity > 0 ? `${vehicle.quantity} left` : 'Sold out'}
                      </span>
                    </div>
                  </div>
                  <button 
                    disabled={vehicle.quantity === 0}
                    className={`w-full py-2 rounded-lg font-semibold text-sm transition-all cursor-pointer ${
                      vehicle.quantity > 0 ? 'bg-gray-950 text-white hover:bg-blue-600' : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    Purchase Vehicle
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* DYNAMIC AUTHENTICATION MODAL OVERLAY */}
      {isAuthModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-fade-in">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100 relative">
            <button 
              onClick={() => { setIsAuthModalOpen(false); setAuthError(null); }}
              className="absolute top-4 right-4 p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="p-6 sm:p-8">
              <div className="flex items-center gap-2 mb-6">
                <div className="p-2 bg-blue-600 rounded-lg text-white">
                  <Car className="w-5 h-5" />
                </div>
                <h2 className="text-xl font-bold tracking-tight">Sign In to ApexMotors</h2>
              </div>

              {authError && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 text-xs font-medium rounded-lg">
                  {authError}
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1.5">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input 
                      type="email" 
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="buyer@example.com"
                      className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1.5">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input 
                      type="password" 
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
                    />
                  </div>
                </div>

                <button 
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-2.5 bg-blue-600 text-white font-semibold text-sm rounded-lg hover:bg-blue-700 transition-all shadow-xs shadow-blue-100 flex items-center justify-center gap-2 cursor-pointer disabled:bg-blue-400"
                >
                  {authLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : 'Authenticate Context'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
