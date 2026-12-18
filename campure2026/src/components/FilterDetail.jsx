import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getFilters } from '../services/api.js';

const UPLOAD_URL = 'http://localhost:5000/uploads';

const imgSrc = (item) =>
  item.image_url ? `${UPLOAD_URL}/${item.image_url}` : 'https://via.placeholder.com/300';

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
    loading: 'កំពុងផ្ទុក...',
    notFound: 'រកមិនឃើញទិន្នន័យ',
    backHome: '← ត្រឡប់ទៅទំព័រដើម',
    home: 'ទំព័រដើម',
    badge: 'តម្រងទឹក',
    highlights: [
      'គុណភាពខ្ពស់ ផលិតនៅប្រទេសកូរ៉េ',
      'ងាយស្រួលដូរ និងថែទាំ',
      'សមស្របជាមួយម៉ាស៊ីនចម្រោះទឹករបស់ Campure',
    ],
    orderBtn: '📞 ទាក់ទងកម្មង់ទិញ',
    backBtn: '← ត្រឡប់ក្រោយ',
    otherFilters: 'Filter ផ្សេងទៀត',
    modalTitle: 'ព័ត៌មានទំនាក់ទំនង Campure',
    modalDesc: 'លោកអ្នកអាចចុចលើលេខទូរស័ព្ទខាងក្រោមដើម្បីខលចេញបានភ្លាមៗ៖',
    callAction: 'ខល →',
    closeBtn: 'បិទ',
  },
  en: {
    loading: 'Loading...',
    notFound: 'Data not found',
    backHome: '← Back to Home',
    home: 'Home',
    badge: 'Water Filter',
    highlights: [
      'High quality, made in Korea',
      'Easy to replace and maintain',
      'Compatible with Campure water purifiers',
    ],
    orderBtn: '📞 Contact to Order',
    backBtn: '← Go Back',
    otherFilters: 'Other Filters',
    modalTitle: 'Campure Contact Information',
    modalDesc: 'Tap any phone number below to call immediately:',
    callAction: 'Call →',
    closeBtn: 'Close',
  },
};

const FilterDetail = ({ currentLang = 'km' }) => {
  const { id } = useParams();
  const [filters, setFilters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isContactOpen, setIsContactOpen] = useState(false);

  const lang = TEXT[currentLang] ? currentLang : 'km';
  const t = TEXT[lang];

  useEffect(() => {
    getFilters()
      .then((res) => setFilters(Array.isArray(res.data) ? res.data : []))
      .catch((err) => console.error('Error fetching filters:', err))
      .finally(() => setLoading(false));
  }, []);

  const filter = filters.find((f) => String(f.id) === String(id));
  const others = filters.filter((f) => String(f.id) !== String(id));

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 text-center">
        <p className="text-gray-500">{t.loading}</p>
      </div>
    );
  }

  if (!filter) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 text-center">
        <p className="text-gray-500 mb-4">{t.notFound}</p>
        <Link
          to="/"
          className="inline-block px-5 py-2.5 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 transition-colors"
        >
          {t.backHome}
        </Link>
      </div>
    );
  }

  const filterName = pickLocalizedField(filter, lang, 'name');
  const filterDesc = pickLocalizedField(filter, lang, 'description');
  const filterOrigin = pickLocalizedField(filter, lang, 'origin');

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link to="/" className="hover:text-blue-700 transition-colors">
          {t.home}
        </Link>
        <span>/</span>
        <span className="text-gray-800 font-medium">{filterName}</span>
      </nav>

      {/* Main */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 bg-white border border-gray-100 rounded-3xl shadow-sm p-6 md:p-10">
        {/* Image */}
        <div className="relative flex items-center justify-center rounded-2xl bg-gradient-to-br from-blue-50 via-white to-gray-50 h-80 md:h-[26rem]">
          {hasValue(filterOrigin) && (
            <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-white border border-gray-200 text-xs font-semibold text-gray-600 shadow-sm">
              {filterOrigin}
            </span>
          )}
          <img
            src={imgSrc(filter)}
            alt={filterName}
            className="h-full object-contain p-8 drop-shadow-xl"
          />
        </div>

        {/* Info */}
        <div className="flex flex-col justify-center">
          <span className="text-xs font-semibold tracking-widest text-blue-600 uppercase">
            {t.badge}
          </span>

          <h1 className="mt-2 text-3xl md:text-4xl font-bold text-gray-900 leading-tight">
            {filterName}
          </h1>

          <div className="mt-4 h-1 w-16 bg-blue-600 rounded-full" />

          <p className="mt-6 text-gray-600 leading-relaxed text-base">{filterDesc}</p>

          {/* Highlights */}
          <ul className="mt-6 space-y-3 text-sm text-gray-700">
            {t.highlights.map((point, idx) => (
              <li key={idx} className="flex items-center gap-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-green-100 text-green-600 text-xs">
                  ✓
                </span>
                {point}
              </li>
            ))}
          </ul>

          {/* Actions */}
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setIsContactOpen(true)}
              className="px-6 py-3 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 shadow-md hover:shadow-lg transition-all flex items-center gap-2"
            >
              {t.orderBtn}
            </button>
            <Link
              to="/"
              className="px-6 py-3 rounded-xl border border-gray-300 text-gray-700 text-sm font-semibold hover:bg-gray-50 transition-colors"
            >
              {t.backBtn}
            </Link>
          </div>
        </div>
      </div>

      {/* Other filters */}
      {others.length > 0 && (
        <section className="mt-12">
          <div className="flex items-center gap-3 mb-5">
            <span className="h-6 w-1 bg-blue-600 rounded-full" />
            <h2 className="text-xl font-bold text-gray-800">{t.otherFilters}</h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {others.map((item) => {
              const itemName = pickLocalizedField(item, lang, 'name');
              return (
                <Link
                  key={item.id}
                  to={`/filters/${item.id}`}
                  className="group flex flex-col items-center bg-white border border-gray-200 rounded-2xl p-4 hover:border-blue-500 hover:shadow-lg transition-all duration-300"
                >
                  <div className="h-32 flex items-center justify-center">
                    <img
                      src={imgSrc(item)}
                      alt={itemName}
                      className="h-full object-contain group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <h3 className="mt-3 text-xs font-bold text-blue-900 text-center">
                    {itemName}
                  </h3>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Contact Modal / Popup */}
      {isContactOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl relative animate-in fade-in zoom-in duration-200">
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setIsContactOpen(false)}
              className="absolute top-5 right-5 text-gray-400 hover:text-gray-600 text-xl font-bold w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 transition-colors"
            >
              ✕
            </button>

            <h3 className="text-xl font-bold text-gray-900 mb-2 flex items-center gap-2">
              <span>📞</span> {t.modalTitle}
            </h3>
            <p className="text-xs text-gray-500 mb-5">{t.modalDesc}</p>

            {/* Phone Numbers List with Enhanced Networks Design */}
            <div className="space-y-2.5 mb-6">
              {[
                {
                  label: '023 210 170',
                  raw: '023210170',
                  network: 'Landline',
                  badgeBg: 'bg-slate-100 text-slate-700 border-slate-200',
                },
                {
                  label: '086 600 379',
                  raw: '086600379',
                  network: 'Smart',
                  badgeBg: 'bg-red-50 text-red-600 border-red-200',
                },
                {
                  label: '086 490 990',
                  raw: '086490990',
                  network: 'Smart',
                  badgeBg: 'bg-red-50 text-red-600 border-red-200',
                },
                {
                  label: '093 731 404',
                  raw: '093731404',
                  network: 'Smart',
                  badgeBg: 'bg-red-50 text-red-600 border-red-200',
                },
                {
                  label: '010 555 064',
                  raw: '010555064',
                  network: 'Smart',
                  badgeBg: 'bg-red-50 text-red-600 border-red-200',
                },
              ].map((phone, index) => (
                <a
                  key={index}
                  href={`tel:${phone.raw}`}
                  className="flex items-center justify-between p-3 rounded-xl border border-gray-200 hover:border-blue-600 hover:bg-blue-50/60 text-gray-800 font-semibold transition-all text-sm group shadow-sm"
                >
                  <span className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs group-hover:bg-blue-600 group-hover:text-white transition-colors">
                      📞
                    </div>
                    <span className="tracking-wide font-bold">{phone.label}</span>
                  </span>

                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[11px] px-2.5 py-1 rounded-lg font-bold border ${phone.badgeBg} shadow-xs`}
                    >
                      {phone.network}
                    </span>
                    <span className="text-xs font-semibold text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity">
                      {t.callAction}
                    </span>
                  </div>
                </a>
              ))}
            </div>

            {/* Social & Email Info */}
            <div className="space-y-3 pt-4 border-t border-gray-100 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-gray-500 font-medium">Facebook:</span>
                <a
                  href="https://www.facebook.com/share/19fX6fwHXW/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-blue-700 hover:underline flex items-center gap-1"
                >
                  Campure CO.,Ltd. ↗
                </a>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500 font-medium">Email:</span>
                <a
                  href="mailto:info@campure-company.com.kh"
                  className="font-semibold text-gray-800 hover:text-blue-700 transition-colors truncate max-w-[220px]"
                >
                  info@campure-company.com.kh
                </a>
              </div>
            </div>

            {/* Bottom Close Button */}
            <button
              type="button"
              onClick={() => setIsContactOpen(false)}
              className="mt-6 w-full py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-xl transition-colors text-sm"
            >
              {t.closeBtn}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default FilterDetail;