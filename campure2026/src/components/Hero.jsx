import React, { useState, useEffect } from 'react';
import { FaFacebookF, FaTwitter, FaGooglePlusG, FaShareAlt } from 'react-icons/fa';
import { getVisitorCount } from '../services/api';

import myLogo from '../assets/logoCampure Co1.png';
import bgImage from '../assets/images.jpg';

const HERO_TEXT = {
  km: {
    tagline: 'Campure នាំមកនូវជីវិតដែលមានសុខភាពល្អ និងថ្លៃថ្នូរ!',
    visitorTop: 'ចំនួនអ្នក',
    visitorBottom: 'ទស្សនា',
  },
  en: {
    tagline: 'Campure Bring a healthy and dignified life!',
    visitorTop: 'VISITOR',
    visitorBottom: 'NUMBERS',
  },
};

const Hero = ({ currentLang = 'km', onLanguageChange }) => {
  const [digits, setDigits] = useState([0, 0, 0, 0, 0, 0]);
  const t = HERO_TEXT[currentLang] || HERO_TEXT.km;

  useEffect(() => {
    getVisitorCount()
      .then((res) => {
        const countStr = String(res.data.visit_count).padStart(6, '0');
        setDigits(countStr.split('').map(Number));
      })
      .catch((err) => {
        console.error('Error fetching visitor count:', err);
      });
  }, []);

  return (
    <header className="w-full border-b border-gray-200 shadow-sm relative overflow-hidden">
      {/* Background Image & Gradient Layer */}
      <div className="absolute inset-0 z-0">
        <img src={bgImage} alt="Background" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-white/90 via-white/80 to-white/90"></div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 relative z-10">
        <div className="flex flex-wrap items-center justify-between py-4">
          {/* Logo Section */}
          <div className="flex items-center gap-4">
            <img src={myLogo} alt="Campure Logo" className="w-32 h-32 object-contain" />
            <div className="text-[#005191] font-black text-2xl tracking-tighter">
              CAMPURE CO., LTD.
            </div>
          </div>

          {/* Right Section: Language, Contact, and Visitor Numbers */}
          <div className="flex flex-col items-end gap-2 pr-4">
            {/* Language Switcher */}
            <div className="flex items-center gap-3 text-sm font-medium text-gray-700">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => onLanguageChange && onLanguageChange('km')}
                  className={`flex items-center gap-1.5 border px-2.5 py-1 rounded text-xs tracking-tight transition-all cursor-pointer ${
                    currentLang === 'km'
                      ? 'bg-[#005191] text-white border-[#005191]'
                      : 'hover:bg-white/50'
                  }`}
                >
                  <img src="https://flagcdn.com/w20/kh.png" alt="Khmer" className="w-4 h-auto" /> ភាសាខ្មែរ
                </button>

                <button
                  type="button"
                  onClick={() => onLanguageChange && onLanguageChange('en')}
                  className={`flex items-center gap-1.5 border px-2.5 py-1 rounded text-xs tracking-tight transition-all cursor-pointer ${
                    currentLang === 'en'
                      ? 'bg-[#005191] text-white border-[#005191]'
                      : 'hover:bg-white/50'
                  }`}
                >
                  <img src="https://flagcdn.com/w20/gb.png" alt="English" className="w-4 h-auto" /> English
                </button>
              </div>
            </div>

            {/* Contact & Social Links */}
            <div className="flex items-center gap-4 text-gray-700">
              <div className="flex items-center gap-2 font-black text-2xl">
                <span className="text-[#a51918]">📞 :</span>
                <span className="text-[#a51918] tracking-tighter"> (+855) 23 210 170</span>
              </div>
              <div className="flex gap-1.5 text-white">
                <a
                  href="https://www.facebook.com/share/1Hjx2huUUm/"
                  className="bg-[#4a648d] p-1.5 rounded-sm"
                >
                  <FaFacebookF size={12} />
                </a>
                <a href="#" className="bg-[#5eaee5] p-1.5 rounded-sm">
                  <FaTwitter size={12} />
                </a>
                <a href="#" className="bg-[#b9443c] p-1.5 rounded-sm">
                  <FaGooglePlusG size={12} />
                </a>
                <a href="#" className="bg-[#278627] p-1.5 rounded-sm">
                  <FaShareAlt size={12} />
                </a>
              </div>
            </div>

            <div className="text-[13px] italic text-gray-600 font-medium">
              {t.tagline}
            </div>

            {/* Visitor Numbers */}
            <div className="flex items-center gap-1 border-2 border-gray-300 rounded p-1.5 bg-white/50 mt-1">
              <div className="flex gap-0.5">
                {digits.map((num, i) => (
                  <span
                    key={i}
                    className="bg-[#5c92ad] text-white px-2 py-1 rounded text-lg font-black"
                  >
                    {num}
                  </span>
                ))}
              </div>
              <div className="text-[10px] font-extrabold uppercase ml-2 text-gray-600">
                {t.visitorTop}
                <br />
                {t.visitorBottom}
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Hero;