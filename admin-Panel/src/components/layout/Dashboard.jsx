import React, { useState, useEffect } from 'react';
import axios from 'axios';
import StatsCard from '../StatsCard';

const API_BASE = 'http://localhost:5000/api';

const Dashboard = ({ onNavigate }) => {
  const [stats, setStats] = useState({
    products: 45,
    menus: 9,
    categories: 0,
    careers: 12,
    pendingApps: 8,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadStats = async () => {
      try {
        const [prodRes, navRes, catRes] = await Promise.allSettled([
          axios.get(`${API_BASE}/products`),
          axios.get(`${API_BASE}/nav`),
          axios.get(`${API_BASE}/categories`),
        ]);

        if (!active) return;

        const nextStats = {};

        if (prodRes.status === 'fulfilled' && Array.isArray(prodRes.value.data)) {
          nextStats.products = prodRes.value.data.length;
        }
        if (navRes.status === 'fulfilled' && Array.isArray(navRes.value.data)) {
          nextStats.menus = navRes.value.data.length;
        }
        if (catRes.status === 'fulfilled' && Array.isArray(catRes.value.data)) {
          nextStats.categories = catRes.value.data.length;
        }

        setStats((prev) => ({ ...prev, ...nextStats }));
      } catch (err) {
        console.error('Error loading dashboard stats:', err);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadStats();
    return () => {
      active = false;
    };
  }, []);

  const goToSection = (target) => {
    if (typeof onNavigate === 'function') {
      onNavigate(target);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* ផ្នែកស្ថិតិសង្ខេប */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div
          onClick={() => goToSection('products')}
          className={typeof onNavigate === 'function' ? 'cursor-pointer' : ''}
        >
          <StatsCard
            title="Total Products"
            count={loading ? '...' : stats.products}
          />
        </div>

        <div
          onClick={() => goToSection('navbar')}
          className={typeof onNavigate === 'function' ? 'cursor-pointer' : ''}
        >
          <StatsCard
            title="Navbar Menus"
            count={loading ? '...' : stats.menus}
          />
        </div>

        <div
          onClick={() => goToSection('categories')}
          className={typeof onNavigate === 'function' ? 'cursor-pointer' : ''}
        >
          <StatsCard
            title="Categories"
            count={loading ? '...' : stats.categories}
          />
        </div>

        <div
          onClick={() => goToSection('careers')}
          className={typeof onNavigate === 'function' ? 'cursor-pointer' : ''}
        >
          <StatsCard
            title="Total Careers"
            count={loading ? '...' : stats.careers}
          />
        </div>
      </div>

      {/* ផ្នែកផ្លូវកាត់សម្រាប់គ្រប់គ្រងរហ័ស */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-bold text-gray-800">សកម្មភាពរហ័ស (Quick Actions)</h2>
            <p className="text-xs text-gray-500 mt-0.5">
              ចូលគ្រប់គ្រងផលិតផល មាតិកាទំព័រ (KH/EN) និង Menu ដោយមិនបាច់សរសេរកូដ
            </p>
          </div>
          <a
            href="http://localhost:5174"
            target="_blank"
            rel="noreferrer"
            className="text-xs font-semibold px-4 py-2 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 transition"
          >
            មើលគេហទំព័រ Frontend ↗
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-5">
          <button
            type="button"
            onClick={() => goToSection('products')}
            className="p-4 rounded-xl border border-gray-200 hover:border-green-500 hover:bg-green-50/40 text-left transition"
          >
            <div className="font-bold text-gray-800 text-sm">គ្រប់គ្រងផលិតផល</div>
            <p className="text-xs text-gray-500 mt-1">បន្ថែម ឬកែប្រែផលិតផល និងព័ត៌មាន EN / KH</p>
          </button>

          <button
            type="button"
            onClick={() => goToSection('page-content')}
            className="p-4 rounded-xl border border-gray-200 hover:border-blue-500 hover:bg-blue-50/40 text-left transition"
          >
            <div className="font-bold text-gray-800 text-sm">គ្រប់គ្រង Page Content</div>
            <p className="text-xs text-gray-500 mt-1">កំណត់មាតិកា About Us, Discount, Blog, Contact</p>
          </button>

          <button
            type="button"
            onClick={() => goToSection('navbar')}
            className="p-4 rounded-xl border border-gray-200 hover:border-indigo-500 hover:bg-indigo-50/40 text-left transition"
          >
            <div className="font-bold text-gray-800 text-sm">គ្រប់គ្រង Navbar Menu</div>
            <p className="text-xs text-gray-500 mt-1">បន្ថែម Menu / Sub Menu និងកំណត់លំដាប់</p>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;