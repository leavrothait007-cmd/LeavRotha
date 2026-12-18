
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
import Settings from './pages/Settings';
import DynamicPageManagement from './Pages/DynamicPageManagement';
import Users from './Pages/Users';

import { FaListAlt, FaPlus } from 'react-icons/fa';

const API_URL = 'http://localhost:5000/api';

function App() {

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Dashboard');

  // ==============================
  // CHECK LOGIN SESSION
  // ==============================

  useEffect(() => {
    const token = sessionStorage.getItem('token');
    const savedUser = sessionStorage.getItem('user');

    if (token && savedUser) {
      try {
        setIsLoggedIn(true);
        setUser(JSON.parse(savedUser));
      } catch (error) {
        console.error('Session Error:', error);

        sessionStorage.removeItem('token');
        sessionStorage.removeItem('user');
      }
    }

    setIsLoading(false);
  }, []);

  // ==============================
  // LOGIN SUCCESS
  // ==============================

  const handleLoginSuccess = (userData) => {
    setIsLoggedIn(true);
    setUser(userData);
    setActiveTab('Dashboard');
  };

  // ==============================
  // LOGOUT
  // ==============================

  const handleLogout = () => {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');

    setIsLoggedIn(false);
    setUser(null);
    setActiveTab('Dashboard');
  };

  // ==============================
  // SAVE CAREER TO DATABASE
  // ==============================

  const handleSaveCareer = async (formData) => {
    try {

      const token = sessionStorage.getItem('token');

      if (!token) {
        throw new Error('Session expired. Please login again.');
      }

      if (!(formData instanceof FormData)) {
        throw new Error('Invalid career data. Please try again.');
      }

      const title = formData.get('title');
      const department = formData.get('department');
      const description = formData.get('description');
      const poster = formData.get('poster_image');

      if (
        !title?.trim() ||
        !department?.trim() ||
        !description?.trim()
      ) {
        throw new Error(
          'Title, department and description are required.'
        );
      }

      if (!poster) {
        throw new Error('Please upload a recruitment poster.');
      }

      console.log('Career Data:', {
        title,
        department,
        description,
        poster: poster.name
      });

      const response = await fetch(`${API_URL}/careers`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: formData
      });

      const responseText = await response.text();

      let result = {};

      try {
        result = responseText
          ? JSON.parse(responseText)
          : {};
      } catch {
        result = {
          message: responseText
        };
      }

      if (!response.ok) {
        throw new Error(
          result.message || 'Failed to publish career.'
        );
      }

      if (result.success === false) {
        throw new Error(
          result.message || 'Failed to publish career.'
        );
      }

      console.log('Career Created Successfully:', result);

      // GO TO CAREER LIST AFTER SUCCESS
      setActiveTab('Career List');

      return result;

    } catch (error) {
      console.error('Save Career Error:', error);
      throw error;
    }
  };

  // ==============================
  // LOADING SCREEN
  // ==============================

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">

        <div className="text-center">

          <div className="
            w-10 h-10 border-4
            border-blue-100 border-t-[#005191]
            rounded-full animate-spin mx-auto mb-4
          " />

          <p className="text-gray-500 font-medium">
            Loading CAMPURE Dashboard...
          </p>

        </div>

      </div>
    );
  }

  // ==============================
  // LOGIN PAGE
  // ==============================

  if (!isLoggedIn) {
    return <Login onLogin={handleLoginSuccess} />;
  }

  // ==============================
  // MAIN ADMIN DASHBOARD
  // ==============================

  return (

    <div className="flex min-h-screen w-full bg-gray-50">

      {/* SIDEBAR */}

      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onLogout={handleLogout}
      />

      {/* MAIN CONTENT */}

      <main className="
        flex-1 min-w-0 w-full
        min-h-screen
        p-4 md:p-6 lg:p-8
        overflow-x-hidden
      ">

        {/* HEADER */}

        <div className="w-full mb-8">

          <Header
            title={activeTab}
            user={user}
          />

        </div>

        {/* PAGE CONTENT */}

        <div className="w-full min-w-0">

          {/* DASHBOARD */}

          {activeTab === 'Dashboard' && (
            <Dashboard />
          )}

          {/* CAREER FORM */}

          {activeTab === 'Career Opps' && (
            <div className="w-full min-w-0 space-y-5">

              <CareerForm
                onSave={handleSaveCareer}
              />

              {/* VIEW CAREER LIST BUTTON */}

              <div className="
                flex flex-col sm:flex-row
                items-center justify-between
                gap-4 bg-white
                border border-gray-200
                rounded-2xl p-5 shadow-sm
              ">

                <div>
                  <h3 className="text-base font-bold text-gray-800">
                    Manage Career Opportunities
                  </h3>

                  <p className="text-sm text-gray-500 mt-1">
                    View, edit and delete your published job opportunities.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTab('Career List')}
                  className="
                    w-full sm:w-auto
                    flex items-center justify-center gap-2
                    px-6 py-3 rounded-xl
                    bg-[#005191] text-white
                    font-semibold text-sm
                    hover:bg-blue-800
                    transition shadow-sm
                  "
                >
                  <FaListAlt />
                  View Career List
                </button>

              </div>

            </div>
          )}

          {/* CAREER LIST */}

          {activeTab === 'Career List' && (
            <div className="w-full min-w-0 space-y-5">

              {/* BACK TO ADD CAREER */}

              <div className="flex justify-end">

                <button
                  type="button"
                  onClick={() => setActiveTab('Career Opps')}
                  className="
                    flex items-center gap-2
                    px-5 py-2.5 rounded-xl
                    bg-[#005191] text-white
                    text-sm font-semibold
                    hover:bg-blue-800 transition
                  "
                >
                  <FaPlus />
                  Add New Career
                </button>

              </div>

              <CareerList />

            </div>
          )}

          {/* PRODUCTS */}

          {activeTab === 'Products' && (
            <AdminPanel />
          )}

          {/* BANNERS */}

          {activeTab === 'Banners' && (
            <UploadBanner />
          )}

          {/* CATEGORIES */}

          {activeTab === 'Categories' && (
            <AdminCategoryManager />
          )}

          {/* STAFF MANAGEMENT */}

          {activeTab === 'StaffManagement' && (
            <StaffManagement />
          )}

          {/* MASTER LIST */}

          {activeTab === 'MasterList' && (
            <MasterList />
          )}

          {/* PAGE CONTENT */}

          {activeTab === 'Page Content' && (
            <DynamicPageManagement />
          )}

          {/* STOCK */}

          {activeTab === 'Stock' && (
            <StockManagement />
          )}

          {/* SETTINGS */}

          {activeTab === 'Settings' && (
            <Settings />
          )}

          {/* USERS */}

          {activeTab === 'Users' && (
            <Users />
          )}

        </div>

      </main>

    </div>
  );
}

export default App;
