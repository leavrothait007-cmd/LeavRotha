import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getProducts } from '../services/api.js';

const IMAGE_BASE_URL = 'http://localhost:5000/uploads';

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadProducts = async () => {
      try {
        setLoading(true);
        const res = await getProducts();
        setProducts(res.data);
      } catch (err) {
        console.error('Error fetching products:', err);
        setError('មិនអាចទាញយកទិន្នន័យផលិតផលបានទេ');
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, []);

  return (
    <section className="w-full bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-2xl font-black text-gray-800 uppercase tracking-tight">
            Product Spotlight
          </h2>
          <div className="mt-2 h-1 w-20 bg-blue-600 rounded-full" />
        </div>

        {/* ប៊ូតុង See All ទៅកាន់ទំព័រផលិតផលទាំងអស់ */}
        {!loading && !error && products.length > 6 && (
          <Link
            to="/products"
            className="text-sm font-bold text-blue-700 hover:text-blue-800 flex items-center gap-1 transition-colors"
          >
            See All →
          </Link>
        )}
      </div>

      {/* Loading */}
      {loading && (
        <div className="py-16 text-center text-gray-400">កំពុងផ្ទុក...</div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="py-16 text-center text-red-500">{error}</div>
      )}

      {/* Empty */}
      {!loading && !error && products.length === 0 && (
        <div className="py-16 text-center text-gray-400">មិនទាន់មានផលិតផលទេ</div>
      )}

      {/* Product Grid (Limit to 6 items) */}
      {!loading && !error && products.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.slice(0, 6).map((item) => (
            <article
              key={item.id}
              className="group bg-white border border-gray-200 rounded-2xl p-4 flex flex-col hover:border-blue-500 hover:shadow-xl transition-all duration-300"
            >
              {/* Image */}
              <div className="w-full h-64 flex items-center justify-center bg-gray-50 rounded-xl mb-5 overflow-hidden">
                <img
                  src={`${IMAGE_BASE_URL}/${item.image_url}`}
                  alt={item.name}
                  loading="lazy"
                  className="h-full object-contain p-4 group-hover:scale-110 transition-transform duration-500"
                />
              </div>

              {/* Info */}
              <h4 className="text-sm font-bold text-gray-700 text-center uppercase leading-tight px-2 mb-2">
                {item.name}
              </h4>

              {/* Button */}
              <Link
                to={`/products/${item.id}`}
                className="w-full mt-auto bg-gray-50 border border-gray-200 text-blue-900 py-3 text-xs font-bold rounded-xl text-center hover:bg-blue-900 hover:text-white transition-all duration-300"
              >
                VIEW PRODUCT
              </Link>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

export default ProductList;