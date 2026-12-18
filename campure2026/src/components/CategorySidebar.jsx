import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import * as api from '../services/api';
import * as FaIcons from 'react-icons/fa';
import * as MdIcons from 'react-icons/md';
import * as AiIcons from 'react-icons/ai';
import { FaChevronRight, FaFilter, FaQuestion } from 'react-icons/fa';

const ALL_ICONS = { ...FaIcons, ...MdIcons, ...AiIcons };

const SIDEBAR_TEXT = {
  km: {
    heading: 'ប្រភេទផលិតផល',
    loading: 'កំពុងផ្ទុកទិន្នន័យ...',
  },
  en: {
    heading: 'Categories',
    loading: 'Loading data...',
  },
};

const CategorySidebar = ({ currentLang = 'km' }) => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const t = SIDEBAR_TEXT[currentLang] || SIDEBAR_TEXT.km;

  // category ដែលកំពុងបើក (ពី URL ឧ. /products?category=6)
  const [searchParams] = useSearchParams();
  const activeId = searchParams.get('category');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.getCategories();
        setCategories(res.data);
      } catch (err) {
        console.error('Error fetching categories:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const getIconComponent = (iconName) => {
    const IconComponent = ALL_ICONS[iconName] || FaQuestion;
    return <IconComponent />;
  };

  // បើ database មាន name_km / name_en (ឬ title_km / title_en) នឹងប្តូរតាមភាសា បើគ្មាននឹងប្រើ item.name
  const getCategoryLabel = (item) => {
    if (currentLang === 'en') {
      return item.name_en || item.title_en || item.name || item.name_km || '';
    }
    return item.name_km || item.title_km || item.name || item.name_en || '';
  };

  return (
    <div className="w-full bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
      <div className="bg-[#005191] px-6 py-5 flex items-center justify-between">
        <h2 className="text-white font-black text-sm flex items-center gap-3 uppercase tracking-widest">
          <FaFilter className="text-yellow-400" /> {t.heading}
        </h2>
      </div>

      <div className="py-2">
        {loading ? (
          <p className="px-6 py-4 text-gray-500 text-sm">{t.loading}</p>
        ) : (
          categories.map((item) => {
            const isActive = String(item.id) === activeId;
            return (
              <Link
                key={item.id}
                to={`/products?category=${item.id}`}
                className={`group flex items-center justify-between px-6 py-4 transition-all hover:bg-blue-50 border-l-4 hover:border-[#005191] ${
                  isActive ? 'bg-blue-50 border-[#005191]' : 'border-transparent'
                }`}
              >
                <div className="flex items-center gap-4">
                  <span
                    className={`text-[#005191] text-lg group-hover:opacity-100 transition-opacity ${
                      isActive ? 'opacity-100' : 'opacity-70'
                    }`}
                  >
                    {getIconComponent(item.icon_class)}
                  </span>
                  <span
                    className={`font-semibold group-hover:text-[#005191] text-[15px] transition-colors ${
                      isActive ? 'text-[#005191]' : 'text-gray-700'
                    }`}
                  >
                    {getCategoryLabel(item)}
                  </span>
                </div>
                <FaChevronRight
                  size={12}
                  className="text-gray-300 group-hover:text-[#005191] transition-transform group-hover:translate-x-1"
                />
              </Link>
            );
          })
        )}
      </div>
      <div className="h-1.5 w-full bg-gradient-to-r from-[#005191] to-blue-400"></div>
    </div>
  );
};

export default CategorySidebar;