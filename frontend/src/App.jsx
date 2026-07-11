import React, { useState, useEffect } from 'react';
import { Search, Filter, SlidersHorizontal, RefreshCw, X, CheckCircle } from 'lucide-react';
import { jwtDecode } from 'jwt-decode'; // <-- Import the decoder plugin
import { API_BASE_URL } from './config';
import Navbar from './components/Navbar';
import VehicleCard from './components/VehicleCard';
import AuthModal from './components/AuthModal';
import OrderDrawer from './components/OrderDrawer';
import AddVehicleModal from './components/AddVehicleModal';
import EditVehicleModal from './components/EditVehicleModal';
import AnalyticsBanner from './components/AnalyticsBanner';

export default function App() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isOrderDrawerOpen, setIsOrderDrawerOpen] = useState(false);
  const [userToken, setUserToken] = useState(localStorage.getItem('token') || null);
  const [userRole, setUserRole] = useState(null); // Tracking roles dynamically
  const [isAdminModeActive, setIsAdminModeActive] = useState(false); // Admin toggle indicator
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isAppInitializing, setIsAppInitializing] = useState(true); // New boot-up guard flag
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedVehicleForEdit, setSelectedVehicleForEdit] = useState(null);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [purchaseSuccessMessage, setPurchaseSuccessMessage] = useState(null);
  const [purchaseError, setPurchaseError] = useState(null);

  const categories = ['All', 'Electric', 'Sports', 'Sedan'];

  // Old token and fetch effects have been replaced by the dynamic session initializer below

  const fetchVehicles = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`${API_BASE_URL}/api/vehicles`);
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
      
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const rawText = await response.text();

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

      let tokenValue = '';
      try {
        const data = JSON.parse(rawText);
        tokenValue = data.token || data.jwt || rawText;
      } catch (e) {
        tokenValue = rawText;
      }

      localStorage.setItem('token', tokenValue.trim());
      setUserToken(tokenValue.trim());

      try {
        const decoded = jwtDecode(tokenValue.trim());
        const extractedRole = decoded.role || decoded.roles || decoded.authorities || 'USER';
        setUserRole(String(extractedRole));
        if (extractedRole === 'ADMIN' || extractedRole === 'ROLE_ADMIN') {
          setIsAdminModeActive(true);
        }
      } catch (e) {
        console.error("Error decoding token in handleLogin:", e);
      }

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
    setUserRole(null);
    setIsAdminModeActive(false);
    setPurchaseSuccessMessage(null);
    setPurchaseError(null);
    setIsOrderDrawerOpen(false);
  };

  const handlePurchase = async (vehicleId, make, model) => {
    if (!userToken) {
      setAuthError("Please sign into your user profile context to complete a vehicle order.");
      setIsAuthModalOpen(true);
      return;
    }

    try {
      setPurchaseError(null);
      setPurchaseSuccessMessage(null);

      const response = await fetch(`${API_BASE_URL}/api/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${userToken}`
        },
        body: JSON.stringify({ vehicleId: vehicleId, quantity: 1 })
      });

      if (!response.ok) {
        let errorMsg = "Could not finalize transactional allocation.";
        try {
          const errorData = await response.json();
          errorMsg = errorData.message || errorMsg;
        } catch (e) {
          const textErr = await response.text();
          errorMsg = textErr || errorMsg;
        }
        throw new Error(errorMsg);
      }

      setPurchaseSuccessMessage(`Congratulations! Your vehicle allocation checkout for the ${make} ${model} has been finalized.`);
      fetchVehicles();
    } catch (err) {
      setPurchaseError(err.message);
    }
  };

  // NEW: Secure Administrative Deletion Handshake Route
  const handleDeleteVehicle = async (vehicleId, make, model) => {
    if (!window.confirm(`Are you absolutely sure you want to delete the ${make} ${model} permanently from the warehouse catalog inventory?`)) {
      return;
    }

    try {
      setPurchaseError(null);
      setPurchaseSuccessMessage(null);

      const response = await fetch(`${API_BASE_URL}/api/vehicles/${vehicleId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${userToken}`
        }
      });

      if (!response.ok) {
        throw new Error("Administrative clearing privileges denied or missing resource mapping.");
      }

      setPurchaseSuccessMessage(`Successfully removed the ${make} ${model} from the dealership warehouse records.`);
      fetchVehicles(); // Sync display array
    } catch (err) {
      setPurchaseError(err.message);
    }
  };

  // 1. DYNAMIC SESSION INITIALIZER HOOK
  useEffect(() => {
    const initializeSession = () => {
      const savedToken = localStorage.getItem('token');
      if (savedToken) {
        try {
          const decoded = jwtDecode(savedToken);
          
          // Check if token has expired (exp is in seconds)
          const currentTime = Date.now() / 1000;
          if (decoded.exp && decoded.exp < currentTime) {
            console.warn("Stored JWT session expired. Clearing context.");
            handleLogout();
          } else {
            // Token is active and valid! Restore profile credentials
            setUserToken(savedToken);
            const extractedRole = decoded.role || decoded.roles || decoded.authorities || 'USER';
            setUserRole(String(extractedRole));
            
            // Auto-restore Admin Mode preference if they were an admin
            if (extractedRole === 'ADMIN' || extractedRole === 'ROLE_ADMIN') {
              setIsAdminModeActive(true);
            }
          }
        } catch (e) {
          console.error("Error restoring corrupted session token:", e);
          handleLogout();
        }
      }
      setIsAppInitializing(false);
    };

    initializeSession();
    fetchVehicles();
  }, []);

  const filteredVehicles = vehicles.filter(vehicle => {
    const matchesSearch = `${vehicle.make} ${vehicle.model}`.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || vehicle.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Step 2: Add the Boot-up Initialization Guard
  if (isAppInitializing) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-3" />
          <p className="text-gray-500 font-semibold text-sm">Resuming secure terminal session...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <Navbar 
        userToken={userToken} 
        userRole={userRole}
        isAdminModeActive={isAdminModeActive}
        onAdminToggle={() => setIsAdminModeActive(!isAdminModeActive)}
        onAddVehicleClick={() => setIsAddModalOpen(true)}
        onSignOutClick={handleLogout} 
        onSignInClick={() => setIsAuthModalOpen(true)} 
        onCartClick={() => {
          if (!userToken) {
            setAuthError("Please sign in to view your personalized purchase records.");
            setIsAuthModalOpen(true);
          } else {
            setIsOrderDrawerOpen(true);
          }
        }}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {purchaseSuccessMessage && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-800 text-sm font-semibold rounded-xl flex items-center gap-3 shadow-xs">
            <CheckCircle className="w-5 h-5 text-green-600 shrink-0" />
            <div>{purchaseSuccessMessage}</div>
          </div>
        )}

        {purchaseError && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-800 text-sm font-semibold rounded-xl flex items-center gap-3 shadow-xs">
            <X className="w-5 h-5 text-red-600 shrink-0" />
            <div>{purchaseError}</div>
          </div>
        )}

        {/* Dynamic Admin Notification Bar Header */}
        {isAdminModeActive && (
          <div className="mb-6 p-4 bg-amber-50 border border-amber-200 text-amber-900 text-sm font-bold rounded-xl shadow-xs">
            ⚠️ Administrative Terminal Scope Active: Destructive catalog editing mutations are now unlocked.
          </div>
        )}

        <div className="mb-8 p-6 sm:p-10 bg-gradient-to-r from-blue-700 to-indigo-800 rounded-2xl text-white shadow-md">
          <h1 className="text-2xl sm:text-4xl font-extrabold mb-2">Find Your Perfect Drive</h1>
          <p className="text-blue-100 text-sm sm:text-base max-w-md">Discover premium options synchronized directly with our running backend database state layer.</p>
        </div>

        <AnalyticsBanner 
          vehicles={vehicles} 
          isAdminModeActive={isAdminModeActive} 
        />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input type="text" placeholder="Search by brand or model..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-all" />
          </div>
          
          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
            <SlidersHorizontal className="w-4 h-4 text-gray-400 shrink-0 hidden sm:block" />
            {categories.map((category) => (
              <button key={category} onClick={() => setSelectedCategory(category)} className={`px-4 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-all cursor-pointer ${selectedCategory === category ? 'bg-blue-600 text-white shadow-xs' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>{category}</button>
            ))}
          </div>
        </div>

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
              <VehicleCard 
                key={vehicle.id} 
                vehicle={vehicle} 
                isAdminModeActive={isAdminModeActive}
                onPurchase={handlePurchase} 
                onDelete={handleDeleteVehicle} // Hook up deletion action trigger
                onEdit={(v) => {
                  setSelectedVehicleForEdit(v);
                  setIsEditModalOpen(true);
                }}
              />
            ))}
          </div>
        )}
      </main>

      {isAuthModalOpen && (
        <AuthModal 
          onClose={() => { setIsAuthModalOpen(false); setAuthError(null); }}
          authError={authError}
          onSubmit={handleLogin}
          email={email}
          setEmail={setEmail}
          password={password}
          setPassword={setPassword}
          authLoading={authLoading}
        />
      )}

      <OrderDrawer 
        isOpen={isOrderDrawerOpen}
        onClose={() => setIsOrderDrawerOpen(false)}
        userToken={userToken}
      />

      <AddVehicleModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        userToken={userToken}
        onVehicleAdded={fetchVehicles} // Auto refreshes showroom immediately
      />

      <EditVehicleModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedVehicleForEdit(null);
        }}
        vehicle={selectedVehicleForEdit}
        userToken={userToken}
        onVehicleUpdated={fetchVehicles}
      />
    </div>
  );
}
