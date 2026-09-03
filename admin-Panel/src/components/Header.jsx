import React from 'react';

const Header = ({ title }) => {
  return (
    <header className="flex justify-between items-center mb-8 bg-white p-4 rounded-xl shadow-sm border border-gray-100">
      <h2 className="text-xl font-semibold text-gray-700">{title}</h2>
      <button className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-bold transition-colors">
        + Add New
      </button>
    </header>
  );
};

export default Header;