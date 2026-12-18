
import React, { useState, useEffect } from 'react';
import { Routes, Route, useParams } from 'react-router-dom';

import Hero from './components/Hero';
import Navbar from './components/Navbar';
import FilterList from './components/FilterList';
import ProductList from './components/ProductList';
import BannerSlider from './components/BannerSlider';
import CategorySidebar from './components/CategorySidebar';
import MarqueeText from './components/MarqueeText';
import Banner from './components/Banner';
import VideoSection from './components/VideoSection';
import WhyChooseUs from './components/WhyChooseUs';
import Footer from './components/Footer';
import DynamicPage from './components/DynamicPage';
import ProductsPage from './pages/ProductsPage';
import ProductDetail from './components/ProductDetail';
import FilterDetail from './components/FilterDetail';

const API_URL = 'http://localhost:5000/api';
const SERVER_URL = 'http://localhost:5000';

const HOME_LABELS = {
  en: {
    marquee: [
      '👋Welcome to CAMPURE CO., LTD. Official Website.',
      '💧We sell clean water purifiers and technical equipment',
      '📞Contact us via phone: 023 210 170 / 086 600 379 / 086 490 990 / 093 731 404/ 010 555 064',
    ],
    filterTitle: 'Types of water filters',
    additionalProductsTitle: 'Additional products',
  },
  km: {
    marquee: [
      '👋សូមស្វាគមន៍មកកាន់គេហទំព័រ CAMPURE CO., LTD.',
      '💧យើងមានលក់ម៉ាស៊ីនចម្រោះទឹកស្អាត និងឧបករណ៍បច្ចេកទេស',
      '📞ទាក់ទងមកយើងខ្ញុំតាមរយៈលេខទូរស័ព្ទ៖ 023 210 170 / 086 600 379 / 086 490 990 / 093 731 404/ 010 555 064',
    ],
    filterTitle: 'ប្រភេទតម្រងទឹក',
    additionalProductsTitle: 'ផលិតផលបន្ថែម',
  },
};

// ======================================
// HOME PAGE
// ======================================

function HomePage({ currentLang }) {
  const t = HOME_LABELS[currentLang] || HOME_LABELS.en;

  return (
    <>
      <div className="max-w-[1550px] mx-auto px-4">
        <MarqueeText key={currentLang} texts={t.marquee} />
      </div>

      <div className="w-full">
        <BannerSlider />
      </div>

      <main className="max-w-[1550px] mx-auto px-4 py-6">
        <div className="flex flex-col md:flex-row gap-6 items-start">

          <div className="w-full md:w-1/4 flex flex-col gap-6">
            <CategorySidebar currentLang={currentLang} />
            <Banner imageSrc="/vertical-banner.jpg" isVertical={true} />
            <VideoSection currentLang={currentLang} />
          </div>

          <div className="w-full md:w-1/6">
            <h2 className="text-xl font-bold mb-4 border-b pb-2">
              {t.filterTitle}
            </h2>
            <FilterList currentLang={currentLang} />
          </div>

          <div className="w-full md:w-3/4 flex flex-col gap-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-black text-gray-800 uppercase tracking-tight">
                {t.additionalProductsTitle}
              </h2>
              <div className="h-1 w-16 bg-blue-600 rounded-full"></div>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 transition-all hover:shadow-md">
              <div className="min-h-[200px] flex items-center justify-center">
                <div className="w-full">
                  <ProductList currentLang={currentLang} />
                </div>
              </div>
            </div>

            <WhyChooseUs currentLang={currentLang} />
          </div>

        </div>
      </main>
    </>
  );
}

// ======================================
// CAREERS PAGE
// ======================================

function CareersPage({ currentLang }) {
  const [careers, setCareers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const isKhmer = currentLang === 'km';

  useEffect(() => {
    fetchCareers();
  }, []);

  const fetchCareers = async () => {
    try {
      setLoading(true);
      setError('');

      // Public API for website visitors
      const response = await fetch(`${API_URL}/careers/public`);

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || 'Unable to load career information.'
        );
      }

      setCareers(
        Array.isArray(result.data) ? result.data : []
      );

    } catch (err) {
      console.error('Fetch Careers Error:', err);
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  // Convert poster path to full image URL
  const getPosterUrl = (poster) => {
    if (!poster) return '';

    if (
      poster.startsWith('http://') ||
      poster.startsWith('https://')
    ) {
      return poster;
    }

    const cleanPath = poster.replace(/^\/+/, '');

    if (cleanPath.startsWith('uploads/')) {
      return `${SERVER_URL}/${cleanPath}`;
    }

    return `${SERVER_URL}/uploads/${cleanPath}`;
  };

  return (
    <main className="min-h-screen bg-gray-50 py-12 px-4">

      <div className="max-w-7xl mx-auto">

        {/* PAGE HEADER */}

        <div className="text-center mb-12">
          <p className="text-blue-600 font-bold uppercase tracking-widest mb-3">
            CAMPURE CO., LTD.
          </p>

          <h1 className="text-3xl md:text-4xl font-black text-gray-800 mb-4">
            {isKhmer ? 'ឱកាសការងារ' : 'Career Opportunities'}
          </h1>

          <p className="text-gray-500 max-w-2xl mx-auto">
            {isKhmer
              ? 'ចូលរួមជាមួយក្រុមការងារ CAMPURE និងរីកចម្រើនជាមួយយើងខ្ញុំ។'
              : 'Join the CAMPURE team and grow your career with us.'}
          </p>
        </div>

        {/* LOADING */}

        {loading && (
          <div className="text-center py-20">
            <div className="w-10 h-10 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>

            <p className="text-gray-500">
              {isKhmer ? 'កំពុងផ្ទុកព័ត៌មានការងារ...' : 'Loading careers...'}
            </p>
          </div>
        )}

        {/* ERROR */}

        {!loading && error && (
          <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-5 text-center">
            {error}
            <button
              onClick={fetchCareers}
              className="block mx-auto mt-4 bg-red-600 text-white px-5 py-2 rounded-lg hover:bg-red-700"
            >
              {isKhmer ? 'ព្យាយាមម្ដងទៀត' : 'Try Again'}
            </button>
          </div>
        )}

        {/* NO CAREERS */}

        {!loading && !error && careers.length === 0 && (
          <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
            <h2 className="text-xl font-bold text-gray-700 mb-2">
              {isKhmer
                ? 'មិនទាន់មានការជ្រើសរើសបុគ្គលិកទេ'
                : 'No Current Job Openings'}
            </h2>

            <p className="text-gray-500">
              {isKhmer
                ? 'សូមតាមដានព័ត៌មានថ្មីៗពី CAMPURE។'
                : 'Please check back later for new opportunities.'}
            </p>
          </div>
        )}

        {/* CAREER LIST */}

        {!loading && !error && careers.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">

            {careers.map((career) => {
              const posterUrl = getPosterUrl(career.poster_image);

              return (
                <article
                  key={career.id}
                  className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-xl transition-all duration-300"
                >

                  {/* POSTER IMAGE */}

                  {posterUrl ? (
                    <div className="w-full bg-gray-100">
                      <img
                        src={posterUrl}
                        alt={career.title || 'Career Poster'}
                        className="w-full h-auto object-contain"
                        loading="lazy"
                      />
                    </div>
                  ) : (
                    <div className="h-56 bg-gray-100 flex items-center justify-center text-gray-400">
                      {isKhmer ? 'គ្មានរូបភាព' : 'No Poster Available'}
                    </div>
                  )}

                  {/* CAREER INFORMATION */}

                  <div className="p-6">

                    <h2 className="text-xl font-bold text-gray-800 mb-3">
                      {career.title}
                    </h2>

                    {career.department && (
                      <p className="text-sm text-blue-600 font-semibold mb-3">
                        {isKhmer ? 'ផ្នែក៖ ' : 'Department: '}
                        {career.department}
                      </p>
                    )}

                    {career.salary_range && (
                      <p className="text-sm text-gray-600 mb-3">
                        {isKhmer ? 'ប្រាក់បៀវត្ស៖ ' : 'Salary: '}
                        {career.salary_range}
                      </p>
                    )}

                    {career.description && (
                      <p className="text-gray-600 text-sm leading-7 whitespace-pre-line">
                        {career.description}
                      </p>
                    )}

                  </div>

                </article>
              );
            })}

          </div>
        )}

      </div>
    </main>
  );
}

// ======================================
// APP
// ======================================

function App() {
  const [currentLang, setCurrentLang] = useState('en');

  const handleLanguageChange = (lang) => {
    setCurrentLang(lang);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 text-gray-900 dark:text-white transition-colors duration-300">

      <Hero
        currentLang={currentLang}
        onLanguageChange={handleLanguageChange}
      />

      <Navbar currentLang={currentLang} />

      <Routes>

        {/* HOME */}

        <Route
          path="/"
          element={<HomePage currentLang={currentLang} />}
        />

        {/* DYNAMIC PAGE */}

        <Route
          path="/page/:menuId"
          element={<DynamicPageWrapper currentLang={currentLang} />}
        />

        {/* PRODUCTS */}

        <Route
          path="/products"
          element={<ProductsPage currentLang={currentLang} />}
        />

        <Route
          path="/products/:id"
          element={<ProductDetail currentLang={currentLang} />}
        />

        {/* FILTERS */}

        <Route
          path="/filters/:id"
          element={<FilterDetail currentLang={currentLang} />}
        />

        {/* CAREERS */}

        <Route
          path="/careers"
          element={<CareersPage currentLang={currentLang} />}
        />

      </Routes>

      <Footer currentLang={currentLang} />

    </div>
  );
}

// ======================================
// DYNAMIC PAGE WRAPPER
// ======================================

function DynamicPageWrapper({ currentLang }) {
  const { menuId } = useParams();

  return (
    <DynamicPage
      menuId={menuId}
      currentLang={currentLang}
    />
  );
}

export default App;
