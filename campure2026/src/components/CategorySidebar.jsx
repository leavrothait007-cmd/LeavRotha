import React, { useState, useEffect } from 'react';
import * as api from '../services/api';
import * as FaIcons from 'react-icons/fa';
import * as MdIcons from 'react-icons/md';
import * as AiIcons from 'react-icons/ai';
import { FaChevronRight, FaFilter, FaQuestion } from 'react-icons/fa';

const ALL_ICONS = { ...FaIcons, ...MdIcons, ...AiIcons };

const CategorySidebar = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.getCategories();
        setCategories(res.data);
      } catch (err) { 
        console.error("Error fetching categories:", err); 
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const getIconComponent = (iconName) => {
    // បន្ថែម Log ដើម្បីមើលថាវាកំពុងរកឈ្មោះអ្វី?
    console.log("Checking Icon Name:", iconName); 
    
    const IconComponent = ALL_ICONS[iconName];
    
    if (!IconComponent) {
      console.warn("Icon not found in ALL_ICONS:", iconName);
      return <FaQuestion />;
    }
    return <IconComponent />;
  };

  return (
    <div className="w-full bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
      <div className="bg-[#005191] px-6 py-5 flex items-center justify-between">
        <h2 className="text-white font-black text-sm flex items-center gap-3 uppercase tracking-widest">
          <FaFilter className="text-yellow-400" /> Categories
        </h2>
      </div>

      <div className="py-2">
        {loading ? (
          <p className="px-6 py-4 text-gray-500 text-sm">កំពុងផ្ទុកទិន្នន័យ...</p>
        ) : categories.map((item) => (
          <a 
            key={item.id} 
            href="#" 
            className="group flex items-center justify-between px-6 py-4 transition-all hover:bg-blue-50 border-l-4 border-transparent hover:border-[#005191]"
          >
            <div className="flex items-center gap-4">
              <span className="text-[#005191] text-lg opacity-70 group-hover:opacity-100 transition-opacity">
                {getIconComponent(item.icon_class)}
              </span>
              <span className="font-semibold text-gray-700 group-hover:text-[#005191] text-[15px] transition-colors">
                {item.name}
              </span>
            </div>
            <FaChevronRight size={12} className="text-gray-300 group-hover:text-[#005191] transition-transform group-hover:translate-x-1" />
          </a>
        ))}
      </div>
      <div className="h-1.5 w-full bg-gradient-to-r from-[#005191] to-blue-400"></div>
    </div>
  );
};

export default CategorySidebar;