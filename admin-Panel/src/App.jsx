import React, { useState, useEffect } from 'react';
import Login from './Pages/Login';
import Sidebar from './components/layout/Sidebar.jsx';
import Header from './components/Header';
import Dashboard from './components/layout/Dashboard.jsx';
import CareerForm from './components/CareerForm';
import CareerList from './components/CareerList';
import AdminPanel from './admin/AdminPanel.jsx';
import UploadBanner from './pages/UploadBanner';
import MasterList from './components/MasterList';
import StaffManagement from './components/StaffManagement.jsx';
import AdminCategoryManager from './components/AdminCategoryManager';
import StockManagement from './components/StockManagement';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Dashboard');

  useEffect(() => {
    // ឆែកមើល token និង user ក្នុង sessionStorage ពេល Refresh Page
    const token = sessionStorage.getItem('token');
    const savedUser = sessionStorage.getItem('user');

    if (token && savedUser) {
      setIsLoggedIn(true);
      setUser(JSON.parse(savedUser));
    }
    setIsLoading(false);
  }, []);

  // ទទួលទិន្នន័យ userData ដែលផ្ញើមកពី Login.jsx ពេល Login ជោគជ័យ
  const handleLoginSuccess = (userData) => {
    setIsLoggedIn(true);
    setUser(userData);
  };

  const handleLogout = () => {
    // លុប token និង user ចេញពី sessionStorage ពេល Logout
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
    setIsLoggedIn(false);
    setUser(null);
    setActiveTab('Dashboard');
  };

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!isLoggedIn) {
    return <Login onLogin={handleLoginSuccess} />;
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* បញ្ជូន handleLogout ទៅកាន់ Sidebar */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} onLogout={handleLogout} />
      
      <main className="flex-1 p-8">
        <div className="flex justify-between items-center mb-8">
          <Header title={activeTab} user={user} />
        </div>

        <div className="content">
          {activeTab === 'Dashboard' && <Dashboard />}
          
          {activeTab === 'Career Opps' && (
            <div className="max-w-2xl bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <h2 className="text-xl font-bold mb-4">Add New Career</h2>
              <CareerForm onSave={async (data) => { console.log(data); }} />
            </div>
          )}

          {activeTab === 'Products' && <AdminPanel />}
          {activeTab === 'Career List' && <CareerList />}
          {activeTab === 'Banners' && <UploadBanner />}
          {activeTab === 'Categories' && <AdminCategoryManager />}
          {activeTab === 'StaffManagement' && <StaffManagement />}
          {activeTab === 'MasterList' && <MasterList />}
          {activeTab === 'Page Content' && <DynamicPageManagement />}
          {activeTab === 'Stock' && <StockManagement />}
        </div>
      </main>
    </div>
  );
}

export default App;