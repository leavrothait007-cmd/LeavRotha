import React from 'react';

const CONTENT = {
  km: {
    heading: "ហេតុអ្វីជ្រើសរើស CAMPURE?",
    features: [
      {
        icon: "🛡️",
        title: "ស្តង់ដារគុណភាពខ្ពស់",
        description: "ផលិតផលនាំចូលផ្ទាល់ពីប្រទេសកូរ៉េ ធានាអនាម័យ និងសុវត្ថិភាពខ្ពស់។"
      },
      {
        icon: "🚚",
        title: "សេវាកម្មរហ័សទាន់ចិត្ត",
        description: "សេវាកម្មដំឡើង និងដូរតម្រងទឹកដល់ទីកន្លែងអតិថិជនផ្ទាល់។"
      },
      {
        icon: "🛠️",
        title: "ការធានាច្បាស់លាស់",
        description: "មានជាងជំនាញបច្ចេកទេសត្រួតពិនិត្យ និងថែទាំជូនជាប្រចាំ។"
      }
    ]
  },
  en: {
    heading: "WHY CHOOSE CAMPURE?",
    features: [
      {
        icon: "🛡️",
        title: "High Quality Standards",
        description: "Products imported directly from Korea, ensuring high hygiene and safety."
      },
      {
        icon: "🚚",
        title: "Fast & Prompt Service",
        description: "Direct installation and water filter replacement service at your doorstep."
      },
      {
        icon: "🛠️",
        title: "Clear Warranty & Support",
        description: "Dedicated technical specialists for regular inspection and maintenance."
      }
    ]
  }
};

const WhyChooseUs = ({ currentLang = 'km' }) => {
  const t = CONTENT[currentLang] || CONTENT.km;

  return (
    <div className="bg-gradient-to-r from-blue-50/60 via-indigo-50/30 to-blue-50/60 border border-blue-100 rounded-3xl p-6 shadow-sm">
      {/* Header */}
      <div className="flex items-center gap-2 mb-6 border-b border-blue-100/80 pb-3">
        <span className="text-xl">⭐</span>
        <h3 className="text-lg font-extrabold text-gray-800 uppercase tracking-tight">
          {t.heading}
        </h3>
      </div>
      
      {/* 3 Box Grid (Icon នៅលើ អក្សរនៅក្រោម) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {t.features.map((item, index) => (
          <div 
            key={index} 
            className="group flex flex-col items-center text-center p-5 rounded-2xl bg-white border border-gray-100 hover:border-blue-400 hover:shadow-xl transition-all duration-300"
          >
            {/* Icon Box ធំនៅខាងលើ */}
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-50 to-blue-100 text-3xl flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300 shadow-inner">
              {item.icon}
            </div>

            {/* អក្សរនៅខាងក្រោម Icon */}
            <h4 className="text-sm font-bold text-gray-800 mb-2 group-hover:text-blue-700 transition-colors">
              {item.title}
            </h4>
            <p className="text-xs text-gray-500 leading-relaxed">
              {item.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default WhyChooseUs;