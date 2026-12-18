import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link, useSearchParams } from 'react-router-dom';

const API_URL = 'http://localhost:5000/api';
const UPLOAD_URL = 'http://localhost:5000/uploads';

const norm = (v) => String(v ?? '').trim().toLowerCase();
const hasValue = (v) => v !== null && v !== undefined && String(v).trim() !== '';

const pickLocalizedField = (obj, lang, baseKey) => {
  if (!obj) return '';
  const suffix = lang === 'en' ? '_en' : '_km';
  const otherSuffix = lang === 'en' ? '_km' : '_en';
  if (hasValue(obj[`${baseKey}${suffix}`])) return obj[`${baseKey}${suffix}`];
  if (hasValue(obj[baseKey])) return obj[baseKey];
  if (hasValue(obj[`${baseKey}${otherSuffix}`])) return obj[`${baseKey}${otherSuffix}`];
  return '';
};

const TEXT = {
  km: {
    categoriesTitle: 'ប្រភេទផលិតផល',
    allProducts: 'ផលិតផលទាំងអស់',
    filterHeading: 'តំរងចម្រោះ',
    spotlightHeading: 'ផលិតផលពិសេស',
    subtitle: 'ប្រព័ន្ធចម្រោះទឹកស្អាត CAMPURE',
    showingItems: (count) => `បង្ហាញ ${count} មុខ`,
    replaceEvery: (interval) => `ប្តូររៀងរាល់ ${interval}`,
    viewFilter: 'មើលតំរង',
    viewProduct: 'មើលលម្អិត',
    noFilters: 'មិនទាន់មានតំរងចម្រោះទេ',
    noProducts: 'មិនមានផលិតផលនៅក្នុងប្រភេទនេះទេ',
  },
  en: {
    categoriesTitle: 'Categories',
    allProducts: 'All Products',
    filterHeading: 'Filter Purifier',
    spotlightHeading: 'Product Spotlight',
    subtitle: 'CAMPURE WATER PURIFICATION SYSTEM',
    showingItems: (count) => `Showing ${count} items`,
    replaceEvery: (interval) => `Replace every ${interval}`,
    viewFilter: 'View Filter',
    viewProduct: 'View Product',
    noFilters: 'No water filters available yet',
    noProducts: 'No products found in this category',
  },
};

const belongsTo = (product, cat) => {
  if (!cat) return false;
  const catNames = [cat.name, cat.name_km, cat.name_en].filter(hasValue).map(norm);
  if (catNames.includes(norm(product.category))) return true;
  if (String(product.category) === String(cat.id)) return true;
  if (
    product.category_id !== undefined &&
    product.category_id !== null &&
    String(product.category_id) === String(cat.id)
  ) {
    return true;
  }
  return false;
};

// Category ណាដែលត្រូវបង្ហាញតំរងចម្រោះ (ប្រៀបធៀបតាមឈ្មោះ)
const isFilterCat = (cat) => {
  const names = [cat?.name, cat?.name_km, cat?.name_en].filter(hasValue).map(norm);
  return names.includes('filter purifier') || names.includes('តំរងចម្រោះ');
};

const ProductsPage = ({ currentLang = 'km' }) => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get('category') || 'All';

  const lang = TEXT[currentLang] ? currentLang : 'km';
  const t = TEXT[lang];

  const selectCategory = (id) => {
    if (id === 'All') {
      setSearchParams({});
    } else {
      setSearchParams({ category: String(id) });
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const prodRes = await axios.get(`${API_URL}/products`);
        const catRes = await axios.get(`${API_URL}/categories`);
        setProducts(prodRes.data || []);
        setCategories(catRes.data || []);
      } catch (err) {
        console.error('Error fetching data:', err);
      }
      // ទាញ filters ដាច់ដោយឡែក ដើម្បីកុំឲ្យប៉ះពាល់ products បើ API នេះមិនទាន់មាន
      try {
        const filRes = await axios.get(`${API_URL}/filters`);
        setFilters(Array.isArray(filRes.data) ? filRes.data : []);
      } catch (err) {
        console.error('Error fetching filters:', err);
      }
    };
    fetchData();
  }, []);

  const activeCat = Array.isArray(categories)
    ? categories.find((c) => String(c.id) === String(activeCategory))
    : null;

  const showingFilters = isFilterCat(activeCat);

  const filteredProducts =
    activeCategory === 'All'
      ? products
      : products.filter((p) => belongsTo(p, activeCat));

  const itemCount = showingFilters ? filters.length : filteredProducts.length;

  const countFor = (cat) =>
    isFilterCat(cat) ? filters.length : products.filter((p) => belongsTo(p, cat)).length;

  return (
    <div className="bg-gradient-to-br from-slate-50 via-gray-50 to-blue-50/30 min-h-screen py-12">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row gap-8">
        {/* ផ្នែក Categories (ខាងឆ្វេង) */}
        <div className="w-full md:w-1/4">
          <div className="bg-white/85 backdrop-blur-md rounded-3xl shadow-xl shadow-blue-900/5 border border-white overflow-hidden sticky top-6">
            <div className="bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 p-5 text-white">
              <h2 className="text-sm font-black tracking-widest uppercase flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse"></span>
                {t.categoriesTitle}
              </h2>
            </div>
            <ul className="p-3 space-y-1.5">
              <li>
                <button
                  type="button"
                  onClick={() => selectCategory('All')}
                  className={`w-full text-left px-4 py-3 rounded-2xl transition-all duration-300 flex items-center justify-between text-sm font-semibold ${
                    activeCategory === 'All'
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30 translate-x-1'
                      : 'text-gray-600 hover:bg-blue-50/80 hover:text-blue-600'
                  }`}
                >
                  <span>{t.allProducts}</span>
                  <span
                    className={`text-xs px-2.5 py-1 rounded-full font-bold ${
                      activeCategory === 'All'
                        ? 'bg-blue-700 text-white'
                        : 'bg-gray-100 text-gray-500'
                    }`}
                  >
                    {products.length}
                  </span>
                </button>
              </li>
              {Array.isArray(categories) &&
                categories.map((cat) => {
                  const count = countFor(cat);
                  const isActive = String(activeCategory) === String(cat.id);
                  const catLabel = pickLocalizedField(cat, lang, 'name');

                  return (
                    <li key={cat.id}>
                      <button
                        type="button"
                        onClick={() => selectCategory(cat.id)}
                        className={`w-full text-left px-4 py-3 rounded-2xl transition-all duration-300 flex items-center justify-between text-sm font-semibold ${
                          isActive
                            ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30 translate-x-1'
                            : 'text-gray-600 hover:bg-blue-50/80 hover:text-blue-600'
                        }`}
                      >
                        <span>{catLabel}</span>
                        <span
                          className={`text-xs px-2.5 py-1 rounded-full font-bold ${
                            isActive ? 'bg-blue-700 text-white' : 'bg-gray-100 text-gray-500'
                          }`}
                        >
                          {count}
                        </span>
                      </button>
                    </li>
                  );
                })}
            </ul>
          </div>
        </div>

        {/* ផ្នែកបញ្ជី (ខាងស្តាំ) */}
        <div className="w-full md:w-3/4">
          <div className="bg-white/85 backdrop-blur-md p-8 rounded-3xl shadow-xl shadow-blue-900/5 border border-white">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10 pb-6 border-b border-gray-100 gap-4">
              <div>
                <h2 className="text-3xl font-black text-gray-900 tracking-tight uppercase">
                  {showingFilters ? t.filterHeading : t.spotlightHeading}
                </h2>
                <p className="text-xs font-semibold text-blue-600 tracking-wider mt-1">
                  {t.subtitle}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-gray-500 bg-gray-100 px-4 py-2 rounded-xl">
                  {t.showingItems(itemCount)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {showingFilters ? (
                filters.length > 0 ? (
                  filters.map((f) => {
                    const fName = pickLocalizedField(f, lang, 'name');
                    const fDesc = pickLocalizedField(f, lang, 'description');
                    const fOrigin = pickLocalizedField(f, lang, 'origin');
                    const fInterval = pickLocalizedField(f, lang, 'replace_interval');

                    return (
                      <div
                        key={f.id}
                        className="group bg-white border border-gray-100/80 rounded-3xl p-5 flex flex-col items-center shadow-sm hover:shadow-2xl hover:shadow-blue-500/15 hover:-translate-y-2 transition-all duration-500 relative overflow-hidden"
                      >
                        <div className="w-full h-72 flex items-center justify-center bg-gradient-to-b from-gray-50 to-blue-50/30 rounded-2xl mb-5 overflow-hidden p-4 relative z-10 border border-gray-100/60 shadow-inner">
                          <img
                            src={
                              f.image_url
                                ? `${UPLOAD_URL}/${f.image_url}`
                                : 'https://via.placeholder.com/300'
                            }
                            alt={fName}
                            className="h-full w-full object-contain group-hover:scale-110 transition-transform duration-700 drop-shadow-lg"
                          />
                        </div>

                        <h4 className="text-sm font-extrabold text-gray-800 text-center uppercase mb-2 leading-snug px-2 relative z-10 group-hover:text-blue-600 transition-colors">
                          {fName}
                        </h4>

                        {hasValue(fInterval) && (
                          <p className="text-xs font-semibold text-blue-600 mb-2 relative z-10">
                            {t.replaceEvery(fInterval)}
                          </p>
                        )}
                        {hasValue(fDesc) && (
                          <p className="text-xs text-gray-500 text-center mb-2 relative z-10 line-clamp-3">
                            {fDesc}
                          </p>
                        )}
                        {hasValue(fOrigin) && (
                          <p className="text-xs text-gray-400 mb-2 relative z-10">{fOrigin}</p>
                        )}
                        {f.price && Number(f.price) !== 0 && (
                          <p className="text-sm font-bold text-gray-800 mb-2 relative z-10">
                            ${f.price}
                          </p>
                        )}

                        {/* ប៊ូតុងចុចទៅ FilterDetail */}
                        <Link
                          to={`/filters/${f.id}`}
                          className="block w-full mt-auto relative z-10 bg-slate-900 text-white text-center py-3.5 text-xs font-extrabold uppercase tracking-wider rounded-2xl shadow-md shadow-slate-900/20 hover:bg-blue-600 hover:shadow-blue-600/30 active:scale-95 transition-all duration-300"
                        >
                          {t.viewFilter}
                        </Link>
                      </div>
                    );
                  })
                ) : (
                  <div className="col-span-full py-20 text-center">
                    <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                      📦
                    </div>
                    <p className="text-gray-400 font-semibold text-sm">{t.noFilters}</p>
                  </div>
                )
              ) : Array.isArray(filteredProducts) && filteredProducts.length > 0 ? (
                filteredProducts.map((item) => {
                  const itemName = pickLocalizedField(item, lang, 'name');

                  return (
                    <div
                      key={item.id}
                      className="group bg-white border border-gray-100/80 rounded-3xl p-5 flex flex-col items-center shadow-sm hover:shadow-2xl hover:shadow-blue-500/15 hover:-translate-y-2 transition-all duration-500 relative overflow-hidden"
                    >
                      <div className="absolute inset-0 bg-gradient-to-b from-blue-50/0 to-blue-50/50 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>

                      <div className="w-full h-72 flex items-center justify-center bg-gradient-to-b from-gray-50 to-blue-50/30 rounded-2xl mb-5 overflow-hidden p-4 relative z-10 border border-gray-100/60 shadow-inner">
                        <img
                          src={
                            item.image_url
                              ? `${UPLOAD_URL}/${item.image_url}`
                              : 'https://via.placeholder.com/300'
                          }
                          alt={itemName}
                          className="h-full w-full object-contain group-hover:scale-110 transition-transform duration-700 drop-shadow-lg"
                        />
                      </div>

                      <h4 className="text-sm font-extrabold text-gray-800 text-center uppercase mb-4 leading-snug px-2 line-clamp-1 relative z-10 group-hover:text-blue-600 transition-colors">
                        {itemName}
                      </h4>

                      <Link
                        to={`/products/${item.id}`}
                        className="block w-full mt-auto relative z-10 bg-slate-900 text-white text-center py-3.5 text-xs font-extrabold uppercase tracking-wider rounded-2xl shadow-md shadow-slate-900/20 hover:bg-blue-600 hover:shadow-blue-600/30 active:scale-95 transition-all duration-300"
                      >
                        {t.viewProduct}
                      </Link>
                    </div>
                  );
                })
              ) : (
                <div className="col-span-full py-20 text-center">
                  <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                    📦
                  </div>
                  <p className="text-gray-400 font-semibold text-sm">{t.noProducts}</p>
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