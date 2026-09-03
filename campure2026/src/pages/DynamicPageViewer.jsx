import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';

const DynamicPageViewer = () => {
  const { id } = useParams(); // ចាប់យក ID ពី URL ពេល User ចុចលើ Menu (ឧទាហរណ៍: /page/1)
  const [menus, setMenus] = useState([]); // បញ្ជី Menu សម្រាប់បង្ហាញលើ Navbar
  const [pageContent, setPageContent] = useState(null); // ទិន្នន័យអត្ថបទដែលទាញបាន
  const [loading, setLoading] = useState(true);

  // ១. ទាញយកបញ្ជី Menu មកបង្ហាញលើ Navbar របស់ Frontend
  useEffect(() => {
    const fetchMenus = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/nav');
        setMenus(res.data);
      } catch (err) {
        console.error("Error fetching menus:", err);
      }
    };
    fetchMenus();
  }, []);

  // ២. ទាញយកទិន្នន័យ (Title, Description, Image) តាម ID របស់ Menu ដែល User បានចុច
  useEffect(() => {
    const fetchPageData = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const res = await axios.get(`http://localhost:5000/api/page-contents/${id}`);
        setPageContent(res.data);
      } catch (err) {
        console.error("Error fetching page content:", err);
        setPageContent(null);
      } finally {
        setLoading(false);
      }
    };

    fetchPageData();
  }, [id]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ផ្នែក Navbar របស់ Website (បង្ហាញ Menu ដែលទាញពី Database មក) */}
      <nav className="bg-white shadow-sm px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold text-blue-600">CAMPURE CO., LTD</h1>
        <div className="flex gap-6">
          {menus.map((menu) => (
            <Link
              key={menu.id}
              to={`/page/${menu.id}`} // ពេលចុចវាจะបញ្ជូន ID ទៅកាន់ Link នេះ
              className="text-gray-700 hover:text-blue-600 font-medium transition-colors"
            >
              {menu.name}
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
        ) : !pageContent || !pageContent.title ? (
          /* กรณีที่ Admin មិនទាន់បានបញ្ចូលទិន្នន័យ */
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200 text-center space-y-3">
            <h3 className="text-xl font-bold text-gray-800">មិនទាន់មានទិន្នន័យ</h3>
            <p className="text-gray-500 text-sm">
              សូមអភ័យទោស Admin មិនទាន់បានបញ្ចូលទិន្នន័យសម្រាប់ Menu នេះនៅឡើយទេ (អាចចូលไปបញ្ចូលក្នុង Dashboard បាន)។
            </p>
          </div>
        ) : (
          /* กรณีที่มีទិន្នន័យ វានឹងបង្ហាញចេញមកបែបនេះស្វ័យប្រវត្តិ */
          <div className="bg-white p-8 sm:p-12 rounded-2xl shadow-sm border border-gray-200 space-y-6">
            <div>
              <h1 className="text-3xl font-black text-gray-900 uppercase">{pageContent.title}</h1>
              {pageContent.subtitle && (
                <p className="text-sm font-semibold text-blue-600 mt-1">{pageContent.subtitle}</p>
              )}
            </div>

            {pageContent.image && (
              <div className="w-full h-80 rounded-xl overflow-hidden bg-gray-100">
                <img
                  src={`http://localhost:5000/uploads/${pageContent.image}`}
                  alt={pageContent.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="text-gray-700 leading-relaxed whitespace-pre-line text-base">
              {pageContent.description}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default DynamicPageViewer;