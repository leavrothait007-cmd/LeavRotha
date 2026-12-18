import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getProductById } from '../services/api.js';

const UI_TEXT = {
  km: {
    backToProducts: 'ត្រឡប់ទៅបញ្ជីផលិតផល',
    notFound: 'រកមិនឃើញផលិតផល',
    loading: 'កំពុងផ្ទុក...',
    noImage: 'គ្មានរូបភាព',
    warrantyTitle: 'ការធានា',
    specTab: 'លក្ខណៈបច្ចេកទេស',
    descTab: 'ការពិពណ៌នាលម្អិត',
    specs: {
      brand: 'ម៉ាក',
      model: 'ម៉ូដែល',
      filtration_stages: 'ចំនួនជំហានចម្រោះ',
      technology: 'បច្ចេកវិទ្យាចម្រោះ',
      capacity_lph: 'សមត្ថភាពចម្រោះ',
      tank_capacity: 'ទំហំធុង',
      water_temperature: 'សីតុណ្ហភាពទឹក',
      power: 'ថាមពល',
      voltage: 'វ៉ុល',
      dimensions: 'ទំហំ',
      weight: 'ទម្ងន់',
      installation: 'ប្រភេទតម្លើង',
      filter_life: 'អាយុកាលសារធាតុចម្រោះ',
      color: 'ពណ៌',
    },
  },
  en: {
    backToProducts: 'Back to Products',
    notFound: 'Product not found',
    loading: 'Loading...',
    noImage: 'No image available',
    warrantyTitle: 'Warranty',
    specTab: 'Specifications',
    descTab: 'Detailed Description',
    specs: {
      brand: 'Brand',
      model: 'Model',
      filtration_stages: 'Filtration Stages',
      technology: 'Filtration Technology',
      capacity_lph: 'Filtration Capacity',
      tank_capacity: 'Tank Capacity',
      water_temperature: 'Water Temperature',
      power: 'Power',
      voltage: 'Voltage',
      dimensions: 'Dimensions',
      weight: 'Weight',
      installation: 'Installation Type',
      filter_life: 'Filter Lifespan',
      color: 'Color',
    },
  },
};

// ព័ត៌មានសំខាន់ៗ ដែលបង្ហាញលឿនក្បែរឈ្មោះផលិតផល (យកអតិបរមា ៣ ដែលមានតម្លៃ)
const HIGHLIGHT_KEYS = [
  'filtration_stages',
  'tank_capacity',
  'capacity_lph',
  'water_temperature',
  'filter_life',
];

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

const ProductDetail = ({ currentLang = 'km' }) => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState('spec');

  const lang = UI_TEXT[currentLang] ? currentLang : 'km';
  const t = UI_TEXT[lang];
  const specLabels = t.specs;

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await getProductById(id);
        setProduct(res.data);
      } catch (err) {
        setError(t.notFound);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, t.notFound]);

  if (loading) return <div className="p-10 text-center text-slate-500">{t.loading}</div>;
  if (error) return <div className="p-10 text-center text-red-600">{error}</div>;
  if (!product) return null;

  const productName = pickLocalizedField(product, lang, 'name');
  const productCategory = pickLocalizedField(product, lang, 'category');
  const productDescription = pickLocalizedField(product, lang, 'description');
  const productFullDescription = pickLocalizedField(product, lang, 'full_description');
  const productWarranty = pickLocalizedField(product, lang, 'warranty_info');

  // រៀបចំ Specifications យកពី Database (JSON Object ឬ String)
  let parsedSpecs = {};
  try {
    if (product.specifications) {
      parsedSpecs =
        typeof product.specifications === 'string'
          ? JSON.parse(product.specifications)
          : product.specifications;
    }
  } catch (e) {
    parsedSpecs = {};
  }
  if (!parsedSpecs || typeof parsedSpecs !== 'object') parsedSpecs = {};

  // បញ្ជី [ឈ្មោះបង្ហាញ, តម្លៃ] តាមលំដាប់ក្នុង specLabels
  const knownRows = Object.keys(specLabels)
    .filter((key) => hasValue(parsedSpecs[key]))
    .map((key) => [specLabels[key], parsedSpecs[key]]);

  const otherRows = Object.entries(parsedSpecs)
    .filter(([key, value]) => !(key in specLabels) && hasValue(value))
    .map(([key, value]) => [key, value]);

  const specRows = [...knownRows, ...otherRows];

  // ព័ត៌មានសង្ខេប ៣ យ៉ាង
  const highlights = HIGHLIGHT_KEYS.filter((key) => hasValue(parsedSpecs[key]))
    .slice(0, 3)
    .map((key) => ({
      key,
      label: specLabels[key],
      value: parsedSpecs[key],
    }));

  // Tab ដែលមានមាតិកាពិតប្រាកដ
  const tabs = [];
  if (specRows.length > 0) tabs.push({ id: 'spec', label: t.specTab });
  if (hasValue(productFullDescription)) tabs.push({ id: 'desc', label: t.descTab });
  const activeTab = tabs.find((item) => item.id === tab) ? tab : tabs[0]?.id;

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <Link
        to="/products"
        className="inline-flex items-center gap-1 text-sm font-medium text-cyan-800 hover:text-cyan-950 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600"
      >
        <svg
          viewBox="0 0 20 20"
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M12 5l-5 5 5 5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {t.backToProducts}
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-8 lg:gap-12 mt-5">
        {/* រូបភាពផលិតផល */}
        <div className="md:col-span-2 md:sticky md:top-6 self-start">
          <div className="relative flex items-end justify-center bg-slate-100 border border-slate-200 rounded-3xl overflow-hidden h-[360px] sm:h-[480px] px-8 pt-8 pb-10">
            {/* ស្រមោលនៅក្រោមម៉ាសុីន */}
            <div
              className="absolute bottom-8 left-1/2 -translate-x-1/2 w-44 h-5 rounded-full bg-slate-400/40 blur-md"
              aria-hidden="true"
            />
            {product.image_url ? (
              <img
                src={`http://localhost:5000/uploads/${product.image_url}`}
                alt={productName}
                className="relative h-full w-full object-contain drop-shadow-xl"
              />
            ) : (
              <span className="relative self-center text-slate-400">{t.noImage}</span>
            )}
          </div>
        </div>

        {/* ព័ត៌មានផលិតផល */}
        <div className="md:col-span-3">
          {hasValue(productCategory) && (
            <span className="inline-block text-sm font-medium px-3 py-1 rounded-full bg-cyan-50 text-cyan-800 border border-cyan-100">
              {productCategory}
            </span>
          )}

          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 leading-snug mt-3">
            {productName}
          </h1>

          {product.price != null && (
            <p className="text-3xl font-bold text-cyan-800 mt-3">
              ${Number(product.price).toLocaleString()}
            </p>
          )}

          {hasValue(productDescription) && (
            <p className="text-slate-600 mt-4 leading-relaxed max-w-xl">{productDescription}</p>
          )}

          {/* ព័ត៌មានសំខាន់ៗ */}
          {highlights.length > 0 && (
            <dl className="grid grid-cols-3 mt-6 border-y border-slate-200 divide-x divide-slate-200">
              {highlights.map((h) => (
                <div key={h.key} className="py-4 px-3 first:pl-0">
                  <dd className="text-lg sm:text-xl font-bold text-slate-900 leading-snug">
                    {String(h.value)}
                  </dd>
                  <dt className="text-xs sm:text-sm text-slate-500 mt-1">{h.label}</dt>
                </div>
              ))}
            </dl>
          )}

          {/* ការធានា */}
          {hasValue(productWarranty) && (
            <div className="flex items-start gap-3 mt-6 p-4 rounded-2xl bg-emerald-50 text-emerald-900">
              <svg
                viewBox="0 0 24 24"
                className="w-6 h-6 shrink-0 mt-0.5 text-emerald-600"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <path
                  d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z"
                  strokeLinejoin="round"
                />
                <path d="M9 12l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <div>
                <p className="font-semibold">{t.warrantyTitle}</p>
                <p className="text-sm mt-0.5">{productWarranty}</p>
              </div>
            </div>
          )}

          {/* Tab: លក្ខណៈបច្ចេកទេស / ការពិពណ៌នា */}
          {tabs.length > 0 && (
            <div className="mt-8">
              <div className="flex gap-6 border-b border-slate-200" role="tablist">
                {tabs.map((item) => (
                  <button
                    key={item.id}
                    role="tab"
                    aria-selected={activeTab === item.id}
                    onClick={() => setTab(item.id)}
                    className={`pb-3 -mb-px text-sm sm:text-base font-semibold border-b-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600 rounded-t ${
                      activeTab === item.id
                        ? 'border-cyan-700 text-cyan-800'
                        : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {activeTab === 'spec' && (
                <dl className="mt-2" role="tabpanel">
                  {specRows.map(([label, value], idx) => (
                    <div
                      key={`${label}-${idx}`}
                      className="grid grid-cols-5 gap-4 py-3 border-b border-slate-100 text-sm sm:text-base"
                    >
                      <dt className="col-span-2 text-slate-500">{label}</dt>
                      <dd className="col-span-3 font-medium text-slate-900">{String(value)}</dd>
                    </div>
                  ))}
                </dl>
              )}

              {activeTab === 'desc' && (
                <div className="mt-4 max-w-2xl" role="tabpanel">
                  <p className="text-slate-700 leading-loose whitespace-pre-line">
                    {productFullDescription}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;