import React, { useState, useEffect } from 'react';
import axios from 'axios';

const ProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const prodRes = await axios.get('http://localhost:5000/api/products');
        const catRes = await axios.get('http://localhost:5000/api/categories');
        setProducts(prodRes.data);
        setCategories(catRes.data);
      } catch (err) {
        console.error("Error fetching data:", err);
      }
    };
    fetchData();
  }, []);

  const filteredProducts = activeCategory === 'All' 
    ? products 
    : products.filter(p => p.category == activeCategory);

  return (
    <div className="bg-gradient-to-br from-slate-50 via-gray-50 to-blue-50/30 min-h-screen py-12">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row gap-8">
        
        {/* ផ្នែក Categories (ខាងឆ្វេង) */}
        <div className="w-full md:w-1/4">
          <div className="bg-white/85 backdrop-blur-md rounded-3xl shadow-xl shadow-blue-900/5 border border-white overflow-hidden sticky top-6">
            <div className="bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 p-5 text-white">
              <h2 className="text-sm font-black tracking-widest uppercase flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse"></span>
                Categories
              </h2>
            </div>
            <ul className="p-3 space-y-1.5">
              <li>
                <button
                  onClick={() => setActiveCategory('All')}
                  className={`w-full text-left px-4 py-3 rounded-2xl transition-all duration-300 flex items-center justify-between text-sm font-semibold ${
                    activeCategory === 'All'
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30 translate-x-1'
                      : 'text-gray-600 hover:bg-blue-50/80 hover:text-blue-600'
                  }`}
                >
                  <span>All Products</span>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-bold ${activeCategory === 'All' ? 'bg-blue-700 text-white' : 'bg-gray-100 text-gray-500'}`}>
                    {products.length}
                  </span>
                </button>
              </li>
              {categories.map(cat => {
                const count = products.filter(p => p.category == cat.id).length;
                return (
                  <li key={cat.id}>
                    <button
                      onClick={() => setActiveCategory(cat.id)}
                      className={`w-full text-left px-4 py-3 rounded-2xl transition-all duration-300 flex items-center justify-between text-sm font-semibold ${
                        activeCategory == cat.id
                          ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30 translate-x-1'
                          : 'text-gray-600 hover:bg-blue-50/80 hover:text-blue-600'
                      }`}
                    >
                      <span>{cat.name}</span>
                      <span className={`text-xs px-2.5 py-1 rounded-full font-bold ${activeCategory == cat.id ? 'bg-blue-700 text-white' : 'bg-gray-100 text-gray-500'}`}>
                        {count}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* ផ្នែកបញ្ជីផលិតផល (ខាងស្តាំ) */}
        <div className="w-full md:w-3/4">
          <div className="bg-white/85 backdrop-blur-md p-8 rounded-3xl shadow-xl shadow-blue-900/5 border border-white">
            
            {/* Header Title */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10 pb-6 border-b border-gray-100 gap-4">
              <div>
                <h2 className="text-3xl font-black text-gray-900 tracking-tight uppercase">Product Spotlight</h2>
                <p className="text-xs font-semibold text-blue-600 tracking-wider mt-1">CAMPURE WATER PURIFICATION SYSTEM</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-gray-500 bg-gray-100 px-4 py-2 rounded-xl">
                  Showing {filteredProducts.length} items
                </span>
              </div>
            </div>

            {/* Product Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.length > 0 ? (
                filteredProducts.map((item) => (
                  <div 
                    key={item.id} 
                    className="group bg-white border border-gray-100/80 rounded-3xl p-5 flex flex-col items-center shadow-sm hover:shadow-2xl hover:shadow-blue-500/15 hover:-translate-y-2 transition-all duration-500 relative overflow-hidden"
                  >
                    {/* Background Glow Effect on Hover */}
                    <div className="absolute inset-0 bg-gradient-to-b from-blue-50/0 to-blue-50/50 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>

                    {/* រូបភាពផលិតផល (កែសម្រួលទំហំឱ្យធំទូលាយ h-72 និងមានស៊ុមទាក់ទាញ) */}
                    <div className="w-full h-72 flex items-center justify-center bg-gradient-to-b from-gray-50 to-blue-50/30 rounded-2xl mb-5 overflow-hidden p-4 relative z-10 border border-gray-100/60 shadow-inner">
                      <img 
                        src={item.image_url ? `http://localhost:5000/uploads/${item.image_url}` : 'https://via.placeholder.com/300'} 
                        alt={item.name} 
                        className="h-full w-full object-contain group-hover:scale-110 transition-transform duration-700 drop-shadow-lg" 
                      />
                    </div>
                    
                    {/* ព័ត៌មានផលិតផល */}
                    <h4 className="text-sm font-extrabold text-gray-800 text-center uppercase mb-4 leading-snug px-2 line-clamp-1 relative z-10 group-hover:text-blue-600 transition-colors">
                      {item.name}
                    </h4>
                    
                    {/* ប៊ូតុង View Product */}
                    <button className="w-full mt-auto relative z-10 bg-slate-900 text-white py-3.5 text-xs font-extrabold uppercase tracking-wider rounded-2xl shadow-md shadow-slate-900/20 hover:bg-blue-600 hover:shadow-blue-600/30 active:scale-95 transition-all duration-300">
                      View Product
                    </button>
                  </div>
                ))
              ) : (
                <div className="col-span-full py-20 text-center">
                  <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                    📦
                  </div>
                  <p className="text-gray-400 font-semibold text-sm">មិនមានផលិតផលនៅក្នុងប្រភេទនេះទេ</p>
                </div>
              )}
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};

export default ProductsPage;