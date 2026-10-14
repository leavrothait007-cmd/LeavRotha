import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { filters } from '../data/filters';

const FilterDetail = () => {
  const { id } = useParams();
  const filter = filters.find((f) => f.id === id);
  const others = filters.filter((f) => f.id !== id);

  if (!filter) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 text-center">
        <p className="text-gray-500 mb-4">រកមិនឃើញទិន្នន័យ</p>
        <Link
          to="/"
          className="inline-block px-5 py-2.5 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 transition-colors"
        >
          ← ត្រឡប់ទៅទំព័រដើម
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link to="/" className="hover:text-blue-700 transition-colors">ទំព័រដើម</Link>
        <span>/</span>
        <span className="text-gray-800 font-medium">{filter.name}</span>
      </nav>

      {/* Main */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 bg-white border border-gray-100 rounded-3xl shadow-sm p-6 md:p-10">
        {/* Image */}
        <div className="relative flex items-center justify-center rounded-2xl bg-gradient-to-br from-blue-50 via-white to-gray-50 h-80 md:h-[26rem]">
          <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-white border border-gray-200 text-xs font-semibold text-gray-600 shadow-sm">
            {filter.origin}
          </span>
          <img
            src={filter.img}
            alt={filter.name}
            className="h-full object-contain p-8 drop-shadow-xl"
          />
        </div>

        {/* Info */}
        <div className="flex flex-col justify-center">
          <span className="text-xs font-semibold tracking-widest text-blue-600 uppercase">
            Water Filter
          </span>

          <h1 className="mt-2 text-3xl md:text-4xl font-bold text-gray-900 leading-tight">
            {filter.name}
          </h1>

          <div className="mt-4 h-1 w-16 bg-blue-600 rounded-full" />

          <p className="mt-6 text-gray-600 leading-relaxed text-base">
            {filter.description}
          </p>

          {/* Highlights */}
          <ul className="mt-6 space-y-3 text-sm text-gray-700">
            <li className="flex items-center gap-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-green-100 text-green-600 text-xs">✓</span>
              គុណភាពខ្ពស់ ផលិតនៅប្រទេសកូរ៉េ
            </li>
            <li className="flex items-center gap-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-green-100 text-green-600 text-xs">✓</span>
              ងាយស្រួលដូរ និងថែទាំ
            </li>
            <li className="flex items-center gap-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-green-100 text-green-600 text-xs">✓</span>
              សមស្របជាមួយម៉ាស៊ីនចម្រោះទឹករបស់ Campure
            </li>
          </ul>

          {/* Actions */}
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="tel:023210170"
              className="px-6 py-3 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 shadow-md hover:shadow-lg transition-all"
            >
              📞 ទាក់ទងកម្មង់ទិញ
            </a>
            <Link
              to="/"
              className="px-6 py-3 rounded-xl border border-gray-300 text-gray-700 text-sm font-semibold hover:bg-gray-50 transition-colors"
            >
              ← ត្រឡប់ក្រោយ
            </Link>
          </div>
        </div>
      </div>

      {/* Other filters */}
      {others.length > 0 && (
        <section className="mt-12">
          <div className="flex items-center gap-3 mb-5">
            <span className="h-6 w-1 bg-blue-600 rounded-full" />
            <h2 className="text-xl font-bold text-gray-800">Filter ផ្សេងទៀត</h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {others.map((item) => (
              <Link
                key={item.id}
                to={`/filters/${item.id}`}
                className="group flex flex-col items-center bg-white border border-gray-200 rounded-2xl p-4 hover:border-blue-500 hover:shadow-lg transition-all duration-300"
              >
                <div className="h-32 flex items-center justify-center">
                  <img
                    src={item.img}
                    alt={item.name}
                    className="h-full object-contain group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <h3 className="mt-3 text-xs font-bold text-blue-900 text-center">{item.name}</h3>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default FilterDetail;