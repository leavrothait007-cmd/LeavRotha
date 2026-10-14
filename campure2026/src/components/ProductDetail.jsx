import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getProductById } from '../services/api.js';

const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await getProductById(id);
        setProduct(res.data);
      } catch (err) {
        setError('រកមិនឃើញផលិតផល');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) return <div className="p-6 text-center">កំពុងផ្ទុក...</div>;
  if (error) return <div className="p-6 text-center text-red-600">{error}</div>;
  if (!product) return null;

  // រៀបចំ Specifications យកពី Database (JSON Object ឬ String)
  let parsedSpecs = {};
  try {
    if (product.specifications) {
      parsedSpecs = typeof product.specifications === 'string' 
        ? JSON.parse(product.specifications) 
        : product.specifications;
    }
  } catch (e) {
    parsedSpecs = {};
  }

  return (
    <div className="w-full max-w-6xl mx-auto bg-white p-8 rounded-2xl shadow-sm border border-gray-100 my-8">
      <Link to="/products" className="text-sm text-blue-600 hover:underline font-medium">
        ← ត្រឡប់ក្រោយ
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mt-6">
        {/* រូបភាពផលិតផល */}
        <div className="flex items-center justify-center bg-gray-50 rounded-2xl p-6 h-[400px] border border-gray-100">
          {product.image_url ? (
            <img
              src={`http://localhost:5000/uploads/${product.image_url}`}
              alt={product.name}
              className="h-full object-contain"
            />
          ) : (
            <span className="text-gray-400">គ្មានរូបភាព</span>
          )}
        </div>

        {/* ព័ត៌មានលម្អិត */}
        <div className="flex flex-col justify-between">
          <div>
            <span className="text-xs font-bold px-3 py-1 bg-blue-50 text-blue-600 rounded-full">
              {product.category || 'General'}
            </span>
            <h1 className="text-3xl font-black text-gray-800 uppercase mt-3">{product.name}</h1>

            {product.price != null && (
              <p className="text-3xl font-black text-red-600 mt-3">
                ${Number(product.price).toLocaleString()}
              </p>
            )}

            {/* Short Description */}
            {product.description && (
              <p className="text-gray-600 mt-4 leading-relaxed">{product.description}</p>
            )}

            {/* Full Description */}
            {product.full_description && (
              <div className="mt-4 p-4 bg-gray-50 rounded-xl border border-gray-100">
                <h3 className="text-sm font-bold text-gray-700 mb-1">ការពិពណ៌នាលម្អិត</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{product.full_description}</p>
              </div>
            )}

            {/* Warranty Info */}
            {product.warranty_info && (
              <div className="mt-3 text-sm text-emerald-600 font-semibold">
                🛡️ ការធានា: {product.warranty_info}
              </div>
            )}

            {/* Specifications Table (Dynamic from JSON) */}
            {Object.keys(parsedSpecs).length > 0 && (
              <div className="mt-6">
                <h3 className="text-sm font-bold text-gray-700 mb-2">លក្ខណៈបច្ចេកទេស (Specifications)</h3>
                <table className="w-full text-sm border border-gray-100 rounded-xl overflow-hidden">
                  <tbody>
                    {Object.entries(parsedSpecs).map(([key, value]) => (
                      <tr key={key} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-2.5 px-3 font-semibold text-gray-700 uppercase w-1/3 bg-gray-50/50">{key}</td>
                        <td className="py-2.5 px-3 text-gray-600">{value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;