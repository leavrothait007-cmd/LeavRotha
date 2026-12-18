import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';
const UPLOAD_URL = 'http://localhost:5000/uploads';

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

const TEXT = {
  km: {
    emptyTitle: 'មិនទាន់មានទិន្នន័យ',
    emptyDesc:
      'សូមអភ័យទោស Admin មិនទាន់បានបញ្ចូលទិន្នន័យសម្រាប់ Menu នេះនៅឡើយទេ (អាចចូលបញ្ចូលក្នុង Dashboard បាន)។',
  },
  en: {
    emptyTitle: 'No Content Available',
    emptyDesc:
      'Sorry, the admin has not added content for this menu yet (you can add it in the Dashboard).',
  },
};

const DynamicPageViewer = ({ currentLang = 'km' }) => {
  const params = useParams();
  const pageId = params.menuId || params.id;

  const [menus, setMenus] = useState([]);
  const [pageContent, setPageContent] = useState(null);
  const [loading, setLoading] = useState(true);

  const lang = TEXT[currentLang] ? currentLang : 'km';
  const t = TEXT[lang];

  // ១. ទាញយកបញ្ជី Menu មកបង្ហាញលើ Navbar របស់ Frontend
  useEffect(() => {
    const fetchMenus = async () => {
      try {
        const res = await axios.get(`${API_URL}/nav`);
        setMenus(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error('Error fetching menus:', err);
      }
    };
    fetchMenus();
  }, []);

  // ២. ទាញយកទិន្នន័យ (Title, Subtitle, Description, Image) តាម ID របស់ Menu ដែល User បានចុច
  useEffect(() => {
    const fetchPageData = async () => {
      if (!pageId) return;
      try {
        setLoading(true);
        const res = await axios.get(`${API_URL}/page-contents/${pageId}`);
        setPageContent(res.data);
      } catch (err) {
        console.error('Error fetching page content:', err);
        setPageContent(null);
      } finally {
        setLoading(false);
      }
    };

    fetchPageData();
  }, [pageId]);

  const pageTitle = pickLocalizedField(pageContent, lang, 'title');
  const pageSubtitle = pickLocalizedField(pageContent, lang, 'subtitle');
  const pageDescription = pickLocalizedField(pageContent, lang, 'description');

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ផ្នែក Navbar របស់ Website (បង្ហាញ Menu ដែលទាញពី Database មក) */}
      <nav className="bg-white shadow-sm px-6 py-4 flex flex-wrap justify-between items-center gap-4">
        <h1 className="text-xl font-bold text-blue-600">CAMPURE CO., LTD</h1>
        <div className="flex flex-wrap gap-6">
          {menus.map((menu) => (
            <Link
              key={menu.id}
              to={`/page/${menu.id}`}
              className="text-gray-700 hover:text-blue-600 font-medium transition-colors"
            >
              {pickLocalizedField(menu, lang, 'name')}
            </Link>
          ))}
        </div>
      </nav>

      {/* ផ្នែកបង្ហាញមាតិកា (Content) តាម Menu ដែលបានចុច */}
      <main className="container mx-auto px-4 py-10 max-w-4xl">
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
          </div>
        ) : !pageContent || !hasValue(pageTitle) ? (
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200 text-center space-y-3">
            <h3 className="text-xl font-bold text-gray-800">{t.emptyTitle}</h3>
            <p className="text-gray-500 text-sm">{t.emptyDesc}</p>
          </div>
        ) : (
          <div className="bg-white p-8 sm:p-12 rounded-2xl shadow-sm border border-gray-200 space-y-6">
            <div>
              <h1 className="text-3xl font-black text-gray-900 uppercase">{pageTitle}</h1>
              {hasValue(pageSubtitle) && (
                <p className="text-sm font-semibold text-blue-600 mt-1">{pageSubtitle}</p>
              )}
            </div>

            {pageContent.image && (
              <div className="w-full h-80 rounded-xl overflow-hidden bg-gray-100">
                <img
                  src={`${UPLOAD_URL}/${pageContent.image}`}
                  alt={pageTitle}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="text-gray-700 leading-relaxed whitespace-pre-line text-base">
              {pageDescription}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default DynamicPageViewer;