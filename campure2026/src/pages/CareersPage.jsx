
import React, { useCallback, useEffect, useState } from 'react';

const API_URL = 'http://localhost:5000/api/careers/public';
const SERVER_URL = 'http://localhost:5000';

const CareersPage = ({ currentLang = 'en' }) => {
  const [careers, setCareers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const isKhmer = currentLang === 'km';

  // FETCH CAREERS FROM BACKEND
  const fetchCareers = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const response = await fetch(API_URL);
      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(
          result.message || 'Unable to load career information.'
        );
      }

      setCareers(Array.isArray(result.data) ? result.data : []);

    } catch (err) {
      console.error('Fetch Careers Error:', err);
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCareers();
  }, [fetchCareers]);

  // POSTER IMAGE URL
  const getPosterUrl = (poster) => {
    if (!poster) return '';

    if (
      poster.startsWith('http://') ||
      poster.startsWith('https://')
    ) {
      return poster;
    }

    const cleanPath = poster.replace(/^\/+/, '');

    if (cleanPath.startsWith('uploads/')) {
      return `${SERVER_URL}/${cleanPath}`;
    }

    return `${SERVER_URL}/uploads/${cleanPath}`;
  };

  return (
    <main className="min-h-screen bg-slate-50">

      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-950 via-blue-800 to-blue-600">

        {/* Decorative Background */}
        <div className="absolute -top-24 -right-20 w-80 h-80 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-20 w-96 h-96 rounded-full bg-cyan-300/10 blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 py-16 md:py-24 text-center">

          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 text-blue-100 px-5 py-2 rounded-full text-xs md:text-sm font-bold tracking-widest mb-6">
            <span className="w-2 h-2 rounded-full bg-cyan-300 animate-pulse" />
            CAMPURE CO., LTD.
          </div>

          <h1 className="text-3xl md:text-5xl lg:text-6xl font-black text-white mb-6 tracking-tight">
            {isKhmer
              ? 'ឱកាសការងារ'
              : 'Career Opportunities'}
          </h1>

          <p className="text-blue-100 text-sm md:text-lg max-w-2xl mx-auto leading-8">
            {isKhmer
              ? 'ចូលរួមជាមួយក្រុមការងារ CAMPURE ដើម្បីអភិវឌ្ឍសមត្ថភាព និងរីកចម្រើនជាមួយគ្នា។'
              : 'Join the CAMPURE team, develop your potential and build a successful career with us.'}
          </p>

          <div className="mt-9 flex justify-center">
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl px-7 py-4">
              <p className="text-3xl font-black text-white">
                {careers.length}
              </p>
              <p className="text-blue-100 text-xs font-medium mt-1">
                {isKhmer ? 'ឱកាសការងារ' : 'Available Opportunities'}
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* CAREER CONTENT */}
      <section className="max-w-7xl mx-auto px-4 py-14 md:py-20">

        {/* SECTION TITLE */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">

          <div>
            <p className="text-blue-600 text-sm font-bold uppercase tracking-widest mb-2">
              {isKhmer ? 'ឱកាសការងាររបស់យើង' : 'Explore Opportunities'}
            </p>

            <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800">
              {isKhmer ? 'ការងារដែលកំពុងជ្រើសរើស' : 'Current Job Openings'}
            </h2>

            <p className="text-slate-500 text-sm mt-3">
              {isKhmer
                ? 'ស្វែងរកឱកាសការងារដែលសាកសមនឹងអ្នក។'
                : 'Find the right opportunity to grow with our team.'}
            </p>
          </div>

          <div className="text-sm text-slate-500 font-medium">
            {careers.length} {isKhmer ? 'មុខតំណែង' : 'Positions'}
          </div>

        </div>

        {/* LOADING */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-24">

            <div className="w-14 h-14 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin mb-5" />

            <p className="text-slate-500 font-medium">
              {isKhmer
                ? 'កំពុងផ្ទុកព័ត៌មានការងារ...'
                : 'Loading career opportunities...'}
            </p>

          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="bg-white border border-red-100 rounded-2xl p-10 text-center shadow-sm">

            <div className="text-4xl mb-4">!</div>

            <h3 className="text-xl font-bold text-slate-800 mb-2">
              {isKhmer ? 'មានបញ្ហាក្នុងការផ្ទុកទិន្នន័យ' : 'Unable to Load Careers'}
            </h3>

            <p className="text-red-500 text-sm">{error}</p>

            <button
              onClick={fetchCareers}
              className="mt-6 px-7 py-3 bg-blue-700 hover:bg-blue-800 text-white rounded-xl font-semibold transition"
            >
              {isKhmer ? 'ព្យាយាមម្ដងទៀត' : 'Try Again'}
            </button>

          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && !error && careers.length === 0 && (
          <div className="bg-white border border-slate-100 rounded-3xl p-12 md:p-20 text-center shadow-sm">

            <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl">
              💼
            </div>

            <h3 className="text-xl md:text-2xl font-bold text-slate-800 mb-3">
              {isKhmer
                ? 'មិនទាន់មានការជ្រើសរើសបុគ្គលិកទេ'
                : 'No Current Job Openings'}
            </h3>

            <p className="text-slate-500 text-sm leading-7">
              {isKhmer
                ? 'សូមតាមដានព័ត៌មានថ្មីៗពី CAMPURE សម្រាប់ឱកាសការងារនាពេលខាងមុខ។'
                : 'Please check back later for new career opportunities at CAMPURE.'}
            </p>

          </div>
        )}

        {/* CAREER CARDS */}
        {!loading && !error && careers.length > 0 && (

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">

            {careers.map((career) => {

              const posterUrl = getPosterUrl(career.poster_image);

              return (
                <article
                  key={career.id}
                  className="group bg-white rounded-3xl overflow-hidden border border-slate-200/80 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 flex flex-col"
                >

                  {/* POSTER */}
                  <div className="relative bg-slate-100 overflow-hidden">

                    {/* Placeholder behind image */}
                    <div className="absolute inset-0 flex items-center justify-center text-slate-400">
                      <div className="text-center">
                        <div className="text-4xl mb-2">💼</div>
                        <p className="text-sm">
                          {isKhmer ? 'CAMPURE Career' : 'CAMPURE Career'}
                        </p>
                      </div>
                    </div>

                    {posterUrl && (
                      <img
                        src={posterUrl}
                        alt={career.title || 'CAMPURE Career Poster'}
                        className="relative z-10 w-full aspect-[4/5] object-contain group-hover:scale-[1.02] transition-transform duration-500"
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    )}

                    {/* IMAGE LABEL */}
                    <div className="absolute top-4 left-4 z-20">
                      <span className="bg-blue-700 text-white text-xs font-bold px-4 py-2 rounded-full shadow-lg">
                        CAMPURE
                      </span>
                    </div>

                  </div>

                  {/* CAREER DETAILS */}
                  <div className="p-6 md:p-7 flex flex-col flex-1">

                    <div className="mb-5">

                      <div className="w-10 h-1 bg-blue-600 rounded-full mb-4" />

                      <h3 className="text-xl md:text-2xl font-extrabold text-slate-800 leading-snug group-hover:text-blue-700 transition-colors">
                        {career.title || (isKhmer ? 'មុខតំណែងការងារ' : 'Job Opportunity')}
                      </h3>

                    </div>

                    {/* DEPARTMENT */}
                    {career.department && (
                      <div className="flex items-center gap-3 mb-4">

                        <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                          </svg>
                        </div>

                        <div>
                          <p className="text-xs text-slate-400 font-medium">
                            {isKhmer ? 'ផ្នែកការងារ' : 'Department'}
                          </p>
                          <p className="text-sm font-bold text-slate-700">
                            {career.department}
                          </p>
                        </div>

                      </div>
                    )}

                    {/* SALARY */}
                    {career.salary_range && (
                      <div className="flex items-center gap-3 mb-4">

                        <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8V6m0 2v8m0 0v2m0-10a4 4 0 100 8 4 4 0 000-8z" />
                          </svg>
                        </div>

                        <div>
                          <p className="text-xs text-slate-400 font-medium">
                            {isKhmer ? 'ប្រាក់បៀវត្ស' : 'Salary Range'}
                          </p>
                          <p className="text-sm font-bold text-emerald-600">
                            {career.salary_range}
                          </p>
                        </div>

                      </div>
                    )}

                    {/* DESCRIPTION */}
                    {career.description && (
                      <div className="border-t border-slate-100 pt-5 mt-2 flex-1">

                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                          {isKhmer ? 'ព័ត៌មានលម្អិត' : 'Job Description'}
                        </p>

                        <p className="text-sm text-slate-600 leading-7 whitespace-pre-line line-clamp-5">
                          {career.description}
                        </p>

                      </div>
                    )}

                    {/* FOOTER */}
                    <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-between">

                      <span className="text-xs text-slate-400 font-medium">
                        CAMPURE CO., LTD.
                      </span>

                      <span className="inline-flex items-center gap-2 text-blue-700 text-sm font-bold">
                        {isKhmer ? 'ឱកាសការងារ' : 'Join Our Team'}
                        <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 12h14m-7-7l7 7-7 7" />
                        </svg>
                      </span>

                    </div>

                  </div>

                </article>
              );
            })}

          </div>

        )}

      </section>

      {/* BOTTOM CALL TO ACTION */}
      <section className="bg-white border-t border-slate-100">

        <div className="max-w-5xl mx-auto px-4 py-14 text-center">

          <h2 className="text-2xl md:text-3xl font-black text-slate-800 mb-4">
            {isKhmer
              ? 'រីកចម្រើនជាមួយ CAMPURE'
              : 'Grow Your Future With CAMPURE'}
          </h2>

          <p className="text-slate-500 text-sm md:text-base leading-7 max-w-2xl mx-auto">
            {isKhmer
              ? 'យើងជឿជាក់ថាធនធានមនុស្សគឺជាកម្លាំងសំខាន់ក្នុងការអភិវឌ្ឍក្រុមហ៊ុន។'
              : 'We believe our people are the key to building a better future and delivering quality services.'}
          </p>

          <div className="w-16 h-1 bg-blue-600 rounded-full mx-auto mt-7" />

        </div>

      </section>

    </main>
  );
};

export default CareersPage;
