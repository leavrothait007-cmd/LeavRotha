import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, Link } from 'react-router-dom';

// បន្ថែម currentLang ចូលជា Prop (ឧទាហរណ៍: currentLang = 'km' ឬ 'en')
const DynamicPage = ({ menuId: propMenuId, currentLang = 'km' }) => {
  const { menuId: paramMenuId } = useParams();
  const menuId = propMenuId || paramMenuId;

  const [pageData, setPageData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (menuId) fetchPageContent(menuId);
    window.scrollTo(0, 0);
  }, [menuId]);

  const fetchPageContent = async (id) => {
    try {
      setLoading(true);
      const res = await axios.get(`http://localhost:5000/api/page-contents/${id}`);
      setPageData(res.data);
    } catch (err) {
      console.error("Error fetching dynamic page content:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[70vh] bg-slate-50">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-medium text-slate-500">កំពុងផ្ទុកទិន្នន័យ...</p>
        </div>
      </div>
    );
  }

  if (!pageData?.id) {
    return (
      <div className="max-w-md mx-auto my-32 p-8 text-center bg-white rounded-3xl shadow-sm border border-slate-100">
        <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h2 className="text-lg font-bold text-slate-800 mb-1">មិនទាន់មានទិន្នន័យ</h2>
        <p className="text-slate-500 text-sm mb-6">សូម Admin បញ្ចូលព័ត៌មានបន្ថែមតាមរយៈប្រព័ន្ធគ្រប់គ្រង។</p>
        <Link to="/" className="inline-block bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-5 py-2.5 rounded-xl transition-all shadow-sm">
          ត្រឡប់ទៅទំព័រដើម
        </Link>
      </div>
    );
  }

  const imageUrl = pageData.image 
    ? `http://localhost:5000/uploads/${pageData.image.replace(/^.*[\\/]/, '')}` 
    : null;

  const chairmanName = pageData.authorName || "Youngduk Kwon";
  const chairmanTitle = pageData.authorPosition || "Chairman / ប្រធានក្រុមប្រឹក្សាភិបាល";

  // --- កន្លែងកំណត់ទិន្នន័យតាមភាសា (KH ឬ EN) ---
  const displayTitle = currentLang === 'en' ? (pageData.title_en || pageData.title) : pageData.title;
  const displaySubtitle = currentLang === 'en' ? (pageData.subtitle_en || pageData.subtitle) : pageData.subtitle;
  const displayDescription = currentLang === 'en' ? (pageData.description_en || pageData.description) : pageData.description;

  return (
    <div className="bg-gradient-to-br from-slate-50 via-white to-indigo-50/30 min-h-screen py-12 px-4 sm:px-6">
      <div className="w-full max-w-[1500px] mx-auto bg-white rounded-3xl shadow-xl shadow-slate-100 border border-slate-100 overflow-hidden">
        
        {/* --- ផ្នែកទី ១៖ Header Section --- */}
        <div className="px-10 pt-12 pb-10 bg-gradient-to-r from-indigo-900 via-slate-900 to-indigo-950 text-white">
          
          {/* Name & Position នៅខាងលើគេបង្អស់ និងមានបន្ទាត់ខណ្ឌពីក្រោម */}
          <div className="mb-6 pb-6 border-b border-indigo-500/30">
            <h2 className="text-2xl font-bold tracking-tight text-indigo-200">{chairmanName}</h2>
            <p className="text-sm text-slate-300 font-medium">{chairmanTitle}</p>
          </div>

          {/* ចំណងជើងធំ (Title) ផ្លាស់ប្តូរតាមភាសា */}
          <div className="flex flex-col space-y-5">
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              {displayTitle}
            </h1>

            {displaySubtitle && (
              <div className="inline-block bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 text-sm sm:text-base font-normal px-4 py-2 rounded-xl backdrop-blur-md w-fit tracking-wide shadow-sm">
                {displaySubtitle}
              </div>
            )}
          </div>
        </div>

        {/* --- ផ្នែកទី ២៖ Content Layout (Description & Image) --- */}
        <div className="p-12 lg:p-16 grid grid-cols-1 lg:grid-cols-10 gap-16 items-start">
          
          {/* ខាងឆ្វេង៖ អត្ថបទពិស្តារ (Description) ផ្លាស់ប្តូរតាមភាសា */}
          <div className="lg:col-span-6">
            <div className="prose max-w-none text-slate-700 leading-[1.85] text-lg whitespace-pre-line text-left font-normal">
              {displayDescription}
            </div>
          </div>

          {/* ខាងស្តាំ៖ ប្រអប់រូបភាព */}
          <div className="lg:col-span-4">
            <div className="sticky top-8">
              <div className="group relative rounded-3xl overflow-hidden shadow-lg shadow-indigo-100/50 border border-slate-100 bg-slate-900">
                {imageUrl ? (
                  <div className="aspect-[4/3] overflow-hidden">
                    <img 
                      src={imageUrl} 
                      alt={displayTitle} 
                      className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700 ease-out"
                      onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80"; }}
                    />
                  </div>
                ) : (
                  <div className="aspect-[4/3] flex flex-col items-center justify-center text-slate-400 bg-slate-50">
                    <svg className="w-12 h-12 mb-2 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span className="text-sm font-medium">គ្មានរូបភាពតំណាង</span>
                  </div>
                )}
              </div>
            </div>
          </div>

        </div>

        {/* --- ផ្នែកទី ៣៖ Footer Section --- */}
        <div className="bg-slate-50/80 px-12 py-6 border-t border-slate-100 flex justify-between items-center text-xs text-slate-500">
          <span className="font-medium">© 2026 Campure Co., Ltd. All rights reserved.</span>
          <Link to="/" className="text-indigo-600 hover:text-indigo-700 font-semibold transition flex items-center space-x-1">
            <span>← ត្រឡប់ទៅទំព័រដើម</span>
          </Link>
        </div>

      </div>
    </div>
  );
};

export default DynamicPage;