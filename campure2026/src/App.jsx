import React from 'react';
import { BrowserRouter as Router, Routes, Route, useParams } from 'react-router-dom';
import Hero from './components/Hero';
import Navbar from './components/Navbar';
import FilterList from './components/FilterList';
import ProductList from './components/ProductList';
import BannerSlider from './components/BannerSlider';
import CategorySidebar from './components/CategorySidebar';
import MarqueeText from './components/MarqueeText';
import Banner from './components/Banner';
import VideoSection from './components/VideoSection';
import Footer from './components/Footer';
import DynamicPage from './components/DynamicPage';
import ProductsPage from './pages/ProductsPage';
import ProductDetail from "./components/ProductDetail";
import FilterDetail from './components/FilterDetail';

// Component សម្រាប់ទំព័រដើម (Home Page របស់អ្នក)
function HomePage() {
  return (
    <>
      <div className="max-w-[1550px] mx-auto px-4">
        <MarqueeText texts={[
            "👋សូមស្វាគមន៍មកកាន់គេហទំព័រ CAMPURE CO., LTD.",
            "💧យើងមានលក់ម៉ាស៊ីនចម្រោះទឹកស្អាត និងឧបករណ៍បច្ចេកទេស",
            "📞ទាក់ទងមកយើងខ្ញុំតាមរយៈលេខទូរស័ព្ទ៖ 023 210 170 / 086 600 379 / 086 490 990 / 093 731 404/ 010 555 064 "
        ]} />
      </div>

      <div className="w-full">
        <BannerSlider />
      </div>

      <main className="max-w-[1550px] mx-auto px-4 py-6">
        <div className="flex flex-col md:flex-row gap-6">
          
          {/* ១. ផ្នែក Sidebar (ខាងឆ្វេងបំផុត) */}
          <div className="w-full md:w-1/4 flex flex-col gap-6">
            <CategorySidebar />
            <Banner imageSrc="/vertical-banner.jpg" isVertical={true} />
            <VideoSection />
          </div>

          {/* ២. ផ្នែកផលិតផល Filter (នៅកណ្តាល - ជាប់ Sidebar) */}
          <div className="w-full md:w-1/6">
            <h2 className="text-xl font-bold mb-4 border-b pb-2">Types of water filters</h2>
            <FilterList />
          </div>

          {/* ៣. ផ្នែកសម្រាប់បន្ថែមផលិតផលថ្មី (ខាងស្តាំ) */}
          <div className="w-full md:w-3/4">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-black text-gray-800 uppercase tracking-tight">
                Additional products
              </h2>
              <div className="h-1 w-16 bg-blue-600 rounded-full"></div>
            </div>
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 transition-all hover:shadow-md">
              <div className="min-h-[200px] flex items-center justify-center">
                <div className="w-full">
                  <ProductList />
                </div>
              </div>
            </div>
          </div>
          
        </div>
      </main>
    </>
  );
}

// Component ជំនួយដើម្បីទាញយក menuId ពី URL មកបញ្ជូនបន្តទៅ DynamicPage
function DynamicPageWrapper() {
  let { menuId } = useParams();
  return <DynamicPage menuId={menuId} />;
}

function App() {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 text-gray-900 dark:text-white transition-colors duration-300">
      <Hero />
      <Navbar />

      {/* កន្លែងកំណត់ Routes សម្រាប់ប្តូររវាងទំព័រដើម និង Dynamic Pages ផ្សេងៗ */}
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/page/:menuId" element={<DynamicPageWrapper />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/products/:id" element={<ProductDetail />} />
        <Route path="/filters/:id" element={<FilterDetail />} />
      </Routes>

      <Footer />
    </div>
  );
}

export default App;