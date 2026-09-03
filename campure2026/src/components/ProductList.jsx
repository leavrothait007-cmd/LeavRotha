import React, { useEffect, useState } from 'react';
import { getProducts } from "../services/api.js"; // នាំចូល API ដែលយើងបានកំណត់

const ProductList = () => {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const res = await getProducts();
      setProducts(res.data);
    } catch (err) {
      console.error("Error fetching products:", err);
    }
  };

  return (
    <div className="w-full bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-2xl font-black text-gray-800 uppercase tracking-tight">Product Spotlight</h2>
        <div className="h-1 w-20 bg-blue-600 rounded-full"></div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((item) => (
          <div 
            key={item.id} 
            className="group bg-white border border-gray-200 rounded-2xl p-4 flex flex-col items-center hover:border-blue-500 hover:shadow-xl transition-all duration-300"
          >
            {/* រូបភាព៖ ប្រើ URL ដែលភ្ជាប់ទៅ Backend */}
            <div className="w-full h-64 flex items-center justify-center bg-gray-50 rounded-xl mb-5 overflow-hidden">
              <img 
                src={`http://localhost:5000/uploads/${item.image_url}`} 
                alt={item.name} 
                className="h-full object-contain p-4 group-hover:scale-110 transition-transform duration-500" 
              />
            </div>
            
            {/* ព័ត៌មានផលិតផល */}
            <h4 className="text-sm font-bold text-gray-700 text-center uppercase mb-5 leading-tight px-2">
              {item.name}
            </h4>
            
            <button className="w-full mt-auto bg-gray-50 border border-gray-200 text-blue-900 py-3 text-xs font-bold rounded-xl hover:bg-blue-900 hover:text-white transition-all duration-300">
              VIEW PRODUCT
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProductList;