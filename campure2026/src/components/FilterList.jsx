import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getFilters } from '../services/api.js';

const UPLOAD_URL = 'http://localhost:5000/uploads';

const LABELS = {
  km: {
    viewDetails: 'មើលលម្អិត',
  },
  en: {
    viewDetails: 'View Details',
  },
};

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

const EyeIcon = ({ className = '' }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const FilterList = ({ currentLang = 'km' }) => {
  const [filters, setFilters] = useState([]);
  const lang = LABELS[currentLang] ? currentLang : 'km';
  const t = LABELS[lang];

  useEffect(() => {
    getFilters()
      .then((res) => setFilters(Array.isArray(res.data) ? res.data : []))
      .catch((err) => console.error('Error fetching filters:', err));
  }, []);

  return (
    <div className="w-full max-w-sm mx-auto grid grid-cols-1 gap-4">
      {filters.map((item) => {
        const filterName = pickLocalizedField(item, lang, 'name');
        const filterOrigin = pickLocalizedField(item, lang, 'origin');

        return (
          <Link
            key={item.id}
            to={`/filters/${item.id}`}
            className="group flex flex-col items-center bg-white border border-gray-200 rounded-xl p-4
                       hover:border-blue-500 hover:shadow-md transition-all duration-300"
          >
            {/* រូបភាព + eye overlay */}
            <div className="relative w-full h-48 flex items-center justify-center overflow-hidden rounded-lg">
              <img
                src={
                  item.image_url
                    ? `${UPLOAD_URL}/${item.image_url}`
                    : 'https://via.placeholder.com/300'
                }
                alt={filterName}
                className="h-full w-auto object-contain group-hover:scale-105 transition-transform duration-500"
              />

              <div className="absolute inset-0 flex items-center justify-center bg-blue-900/0 group-hover:bg-blue-900/10 transition-colors duration-300">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-blue-700 shadow-lg opacity-0 scale-75 group-hover:opacity-100 group-hover:scale-100 transition-all duration-300">
                  <EyeIcon className="h-6 w-6" />
                </span>
              </div>
            </div>

            {/* ព័ត៌មាន */}
            <div className="mt-4 text-center">
              <h4 className="text-sm font-bold text-blue-900">{filterName}</h4>
              {hasValue(filterOrigin) && (
                <p className="text-[11px] text-gray-500 mt-1 uppercase">{filterOrigin}</p>
              )}
            </div>

            {/* អត្ថបទ + eye តូច (ឃើញជានិច្ច សម្រាប់ទូរស័ព្ទ) */}
            <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 group-hover:text-blue-900 transition-colors">
              <EyeIcon className="h-4 w-4" />
              {t.viewDetails}
            </span>
          </Link>
        );
      })}
    </div>
  );
};

export default FilterList;