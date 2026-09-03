import React from 'react';
import img1 from '../assets/1.png';
import img2 from '../assets/2.png';
import img3 from '../assets/3.png';
import img4 from '../assets/4.png';

const FilterList = () => {
  const filters = [
    { name: "SEDIMENT FILTER", img: img1 },
    { name: "PRE-CARBON FILTER", img: img2 },
    { name: "UF MEMBRANE FILTER", img: img3 },
    { name: "POST-CARBON FILTER", img: img4 },
  ];

  return (
    <div className="w-full max-w-sm mx-auto">
      {/* កែសម្រួលកន្លែងនេះ: grid-cols-1 គឺសម្រាប់ 1 ជួរ ហើយ gap-4 គឺសម្រាប់ចន្លោះ */}
      <div className="grid grid-cols-1 gap-4">
        {filters.map((item, i) => (
          <div key={i} className="flex flex-col items-center border border-gray-200 rounded-lg p-4 shadow-sm hover:shadow-md transition-all bg-white">
            <div className="w-full h-49 flex items-center justify-center overflow-hidden">
              <img src={item.img} alt={item.name} className="h-full w-auto object-contain" />
            </div>
            <div className="mt-4 text-center">
              <h4 className="text-sm font-bold text-blue-900">{item.name}</h4>
              <p className="text-[11px] text-gray-500 mt-1 uppercase">Made in Korea</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FilterList;