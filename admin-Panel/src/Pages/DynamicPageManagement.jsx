import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE = 'http://localhost:5000/api';
const UPLOAD_BASE = 'http://localhost:5000/uploads';

const detectSectionType = (menu) => {
  if (!menu) return 'single_page';
  if (menu.page_type) return menu.page_type;
  const key = `${menu.name || ''} ${menu.name_en || ''} ${menu.link || ''}`.toLowerCase();
  if (key.includes('discount') || key.includes('promo')) return 'discount';
  if (key.includes('blog') || key.includes('news') || key.includes('article')) return 'blog';
  if (key.includes('contact')) return 'contact';
  return 'single_page';
};

const SECTION_META = {
  single_page: {
    label: 'ទំព័រទោល (Single Page)',
    badgeClass: 'bg-blue-100 text-blue-700',
    hint: 'ស័ក្តិសមសម្រាប់ About Us, Chairman, Service ឬទំព័រព័ត៌មានទូទៅ',
  },
  discount: {
    label: 'ការបញ្ចុះតម្លៃ (Discount)',
    badgeClass: 'bg-rose-100 text-rose-700',
    hint: 'បន្ថែម % បញ្ចុះតម្លៃ និងថ្ងៃផុតកំណត់សម្រាប់ប្រូម៉ូសិន',
  },
  blog: {
    label: 'ប្លុក / អត្ថបទ (Blog)',
    badgeClass: 'bg-emerald-100 text-emerald-700',
    hint: 'ស័ក្តិសមសម្រាប់អត្ថបទចែករំលែក ព័ត៌មាន និងចំណេះដឹង',
  },
  contact: {
    label: 'ទំនាក់ទំនង (Contact Us)',
    badgeClass: 'bg-amber-100 text-amber-700',
    hint: 'បំពេញលេខទូរស័ព្ទ អ៊ីមែល និងអាសយដ្ឋានទំនាក់ទំនង',
  },
};

const EMPTY_FORM = {
  menu_id: '',
  section_type: 'single_page',
  title: '',           // ភាសាខ្មែរ
  title_en: '',        // ភាសាអង់គ្លេស
  subtitle: '',        // ភាសាខ្មែរ
  subtitle_en: '',     // ភាសាអង់គ្លេស
  description: '',     // ភាសាខ្មែរ
  description_en: '',  // ភាសាអង់គ្លេស
  discount_percent: '',
  end_date: '',
  contact_phone: '',
  contact_email: '',
  contact_address_km: '',
  contact_address_en: '',
  image: null,
};

const DynamicPageManagement = () => {
  const [menus, setMenus] = useState([]);
  const [contents, setContents] = useState([]);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [previewImage, setPreviewImage] = useState('');
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    fetchMenusAndContents();
  }, []);

  const fetchMenusAndContents = async () => {
    try {
      const resMenu = await axios.get(`${API_BASE}/nav`);
      const navList = Array.isArray(resMenu.data) ? resMenu.data : [];

      // ត្រងកុំឱ្យយក Menu ឈ្មោះ Home
      const filteredMenus = navList.filter(
        (menu) => String(menu.name || menu.name_en || '').trim().toLowerCase() !== 'home'
      );

      setMenus(filteredMenus);

      if (filteredMenus.length > 0) {
        const firstMenu = filteredMenus[0];
        setFormData((prev) => ({
          ...prev,
          menu_id: prev.menu_id || firstMenu.id,
          section_type: prev.menu_id ? prev.section_type : detectSectionType(firstMenu),
        }));
      }

      const allData = [];
      for (const menu of filteredMenus) {
        try {
          const resContent = await axios.get(`${API_BASE}/page-contents/${menu.id}`);
          const payload = resContent.data;
          if (payload && (payload.id || payload.title || payload.title_en || payload.description || payload.description_en)) {
            allData.push({
              ...payload,
              id: payload.id || menu.id,
              menu_id: payload.menu_id || payload.nav_id || menu.id,
              menu_name: menu.name_en || menu.name,
              section_type: payload.section_type || detectSectionType(menu),
            });
          }
        } catch {
          // រំលងបើ menu នេះមិនទាន់មានទិន្នន័យ
        }
      }
      setContents(allData);
    } catch (err) {
      console.error('Error fetching data:', err);
    }
  };

  const handleMenuSelect = (e) => {
    const selectedId = e.target.value;
    const foundMenu = menus.find((m) => String(m.id) === String(selectedId));
    setFormData((prev) => ({
      ...prev,
      menu_id: selectedId,
      section_type: foundMenu ? detectSectionType(foundMenu) : prev.section_type,
    }));
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData({ ...formData, image: file });
      setPreviewImage(URL.createObjectURL(file));
    }
  };

  const resetForm = () => {
    const defaultMenu = menus[0];
    setIsEditing(false);
    setFormData({
      ...EMPTY_FORM,
      menu_id: defaultMenu ? defaultMenu.id : '',
      section_type: defaultMenu ? detectSectionType(defaultMenu) : 'single_page',
    });
    setPreviewImage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const data = new FormData();
    data.append('menu_id', formData.menu_id);
    data.append('section_type', formData.section_type || 'single_page');
    data.append('title', formData.title);
    data.append('title_km', formData.title);
    data.append('title_en', formData.title_en || '');
    data.append('subtitle', formData.subtitle || '');
    data.append('subtitle_km', formData.subtitle || '');
    data.append('subtitle_en', formData.subtitle_en || '');
    data.append('description', formData.description);
    data.append('description_km', formData.description);
    data.append('description_en', formData.description_en || '');
    data.append('discount_percent', formData.discount_percent || '');
    data.append('end_date', formData.end_date || '');
    data.append('contact_phone', formData.contact_phone || '');
    data.append('contact_email', formData.contact_email || '');
    data.append('contact_address_km', formData.contact_address_km || '');
    data.append('contact_address_en', formData.contact_address_en || '');

    if (formData.image instanceof File) {
      data.append('image', formData.image);
    } else if (typeof formData.image === 'string' && formData.image) {
      data.append('image', formData.image);
    }

    try {
      const res = await axios.post(`${API_BASE}/page-contents/save`, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      alert(res.data?.message || 'រក្សាទុកបានដោយជោគជ័យ!');
      await fetchMenusAndContents();
      resetForm();
    } catch (err) {
      console.error('Error saving content:', err);
      alert('មានបញ្ហាក្នុងការរក្សាទុកទិន្នន័យ!');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (item) => {
    const targetMenuId = item.menu_id || item.nav_id || '';
    const foundMenu = menus.find((m) => String(m.id) === String(targetMenuId));
    setFormData({
      menu_id: targetMenuId,
      section_type: item.section_type || detectSectionType(foundMenu),
      title: item.title || item.title_km || '',
      title_en: item.title_en || '',
      subtitle: item.subtitle || item.subtitle_km || '',
      subtitle_en: item.subtitle_en || '',
      description: item.description || item.description_km || '',
      description_en: item.description_en || '',
      discount_percent: item.discount_percent || '',
      end_date: item.end_date ? String(item.end_date).slice(0, 10) : '',
      contact_phone: item.contact_phone || '',
      contact_email: item.contact_email || '',
      contact_address_km: item.contact_address_km || '',
      contact_address_en: item.contact_address_en || '',
      image: item.image || null,
    });
    setPreviewImage(item.image ? `${UPLOAD_BASE}/${item.image}` : '');
    setIsEditing(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeMeta = SECTION_META[formData.section_type] || SECTION_META.single_page;

  return (
    <div className="p-8 max-w-6xl mx-auto bg-white rounded-xl shadow-sm border border-gray-100 my-6 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          គ្រប់គ្រងព័ត៌មានទំព័រ (Dynamic Page Management - Multi-language)
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          បែងចែកទិន្នន័យតាមផ្នែក (Single Page, Discount, Blog, Contact Us) ជា ២ ភាសា ដោយមិនបាច់សរសេរកូដ
        </p>
      </div>

      {/* Form បញ្ចូល និងកែប្រែទិន្នន័យ */}
      <form
        onSubmit={handleSubmit}
        className="space-y-6 bg-gray-50 p-6 rounded-xl border border-gray-200"
      >
        <div className="flex flex-wrap justify-between items-center gap-2">
          <h2 className="text-lg font-semibold text-gray-700">
            {isEditing ? 'កែប្រែព័ត៌មាន Menu' : 'បន្ថែមព័ត៌មានថ្មី'}
          </h2>
          <span className={`text-xs font-bold px-3 py-1 rounded-full ${activeMeta.badgeClass}`}>
            {activeMeta.label}
          </span>
        </div>

        {/* ជ្រើសរើស Menu និងផ្នែក */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              ជ្រើសរើស Menu (លើកលែង Home)៖
            </label>
            <select
              name="menu_id"
              value={formData.menu_id}
              onChange={handleMenuSelect}
              className="w-full p-3 border border-gray-300 rounded-lg bg-white outline-none"
              required
            >
              {menus.map((menu) => (
                <option key={menu.id} value={menu.id}>
                  {menu.name_en || menu.name} {menu.name_km ? `(${menu.name_km})` : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              បែងចែកផ្នែកទិន្នន័យ (Section Type)៖
            </label>
            <select
              name="section_type"
              value={formData.section_type}
              onChange={handleChange}
              className="w-full p-3 border border-gray-300 rounded-lg bg-white outline-none"
            >
              <option value="single_page">ទំព័រទោល (About Us / Chairman / Service)</option>
              <option value="discount">ការបញ្ចុះតម្លៃ (Discount)</option>
              <option value="blog">ប្លុក / អត្ថបទ (Blog)</option>
              <option value="contact">ទំនាក់ទំនង (Contact Us)</option>
            </select>
            <p className="text-xs text-gray-500 mt-1">{activeMeta.hint}</p>
          </div>
        </div>

        {/* វាលបន្ថែមពិសេសតាមផ្នែក Discount */}
        {formData.section_type === 'discount' && (
          <div className="p-4 bg-rose-50/60 rounded-lg border border-rose-200 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ភាគរយបញ្ចុះតម្លៃ (% OFF)
              </label>
              <input
                type="number"
                name="discount_percent"
                min="0"
                max="100"
                placeholder="ឧ. 20"
                value={formData.discount_percent}
                onChange={handleChange}
                className="w-full p-3 border border-gray-300 rounded-lg bg-white outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ថ្ងៃផុតកំណត់ប្រូម៉ូសិន
              </label>
              <input
                type="date"
                name="end_date"
                value={formData.end_date}
                onChange={handleChange}
                className="w-full p-3 border border-gray-300 rounded-lg bg-white outline-none"
              />
            </div>
          </div>
        )}

        {/* វាលបន្ថែមពិសេសតាមផ្នែក Contact Us */}
        {formData.section_type === 'contact' && (
          <div className="p-4 bg-amber-50/60 rounded-lg border border-amber-200 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  លេខទូរស័ព្ទទំនាក់ទំនង
                </label>
                <input
                  type="text"
                  name="contact_phone"
                  placeholder="ឧ. 023 210 170 / 086 600 379"
                  value={formData.contact_phone}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-300 rounded-lg bg-white outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">អ៊ីមែល</label>
                <input
                  type="email"
                  name="contact_email"
                  placeholder="info@campure-company.com.kh"
                  value={formData.contact_email}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-300 rounded-lg bg-white outline-none"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  អាសយដ្ឋាន (ភាសាខ្មែរ)
                </label>
                <input
                  type="text"
                  name="contact_address_km"
                  placeholder="ឧ. រាជធានីភ្នំពេញ ប្រទេសកម្ពុជា"
                  value={formData.contact_address_km}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-300 rounded-lg bg-white outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Address (English)
                </label>
                <input
                  type="text"
                  name="contact_address_en"
                  placeholder="e.g. Phnom Penh, Cambodia"
                  value={formData.contact_address_en}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-300 rounded-lg bg-white outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* ភាសាខ្មែរ (Khmer Content) */}
        <div className="p-4 bg-white rounded-lg border border-gray-200 space-y-4">
          <h3 className="font-bold text-blue-600 text-sm">🇰🇭 ព័ត៌មានជាភាសាខ្មែរ (Khmer)</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ចំណងជើងធំ (Title - KH)
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                className="w-full p-3 border border-gray-300 rounded-lg outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ចំណងជើងរង (Subtitle - KH)
              </label>
              <input
                type="text"
                name="subtitle"
                value={formData.subtitle}
                onChange={handleChange}
                className="w-full p-3 border border-gray-300 rounded-lg outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              អត្ថបទពិស្តារ (Description - KH)
            </label>
            <textarea
              name="description"
              rows="3"
              value={formData.description}
              onChange={handleChange}
              className="w-full p-3 border border-gray-300 rounded-lg outline-none"
              required
            />
          </div>
        </div>

        {/* ភាសាអង់គ្លេស (English Content) */}
        <div className="p-4 bg-white rounded-lg border border-gray-200 space-y-4">
          <h3 className="font-bold text-indigo-600 text-sm">🇬🇧 ព័ត៌មានជាភាសាអង់គ្លេស (English)</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Title (EN)</label>
              <input
                type="text"
                name="title_en"
                value={formData.title_en}
                onChange={handleChange}
                className="w-full p-3 border border-gray-300 rounded-lg outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Subtitle (EN)
              </label>
              <input
                type="text"
                name="subtitle_en"
                value={formData.subtitle_en}
                onChange={handleChange}
                className="w-full p-3 border border-gray-300 rounded-lg outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description (EN)
            </label>
            <textarea
              name="description_en"
              rows="3"
              value={formData.description_en}
              onChange={handleChange}
              className="w-full p-3 border border-gray-300 rounded-lg outline-none"
            />
          </div>
        </div>

        {/* រូបភាព */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">រូបភាពតំណាង (Image)</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="w-full p-2 border border-gray-300 rounded-lg bg-white"
          />
          {previewImage && (
            <div className="mt-2">
              <img
                src={previewImage}
                alt="Preview"
                className="w-20 h-20 object-cover rounded-lg border"
              />
            </div>
          )}
        </div>

        <div className="flex gap-4">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-lg transition-all shadow-sm"
          >
            {loading
              ? 'កំពុងរក្សាទុក...'
              : isEditing
              ? 'កែប្រែទិន្នន័យ'
              : 'រក្សាទុកទិន្នន័យថ្មី'}
          </button>
          {isEditing && (
            <button
              type="button"
              onClick={resetForm}
              className="px-6 bg-gray-500 hover:bg-gray-600 text-white font-medium py-3 rounded-lg"
            >
              បោះបង់
            </button>
          )}
        </div>
      </form>

      {/* បញ្ជីបង្ហាញ List ទិន្នន័យដែលមានស្រាប់ */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-gray-800">បញ្ជីព័ត៌មានតាម Menu ដែលបានរក្សាទុក</h2>
        <div className="overflow-x-auto border border-gray-200 rounded-xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-100 text-gray-700 text-sm border-b">
                <th className="p-3">រូបភាព</th>
                <th className="p-3">ឈ្មោះ Menu</th>
                <th className="p-3">ផ្នែក (Section)</th>
                <th className="p-3">ចំណងជើង (KH)</th>
                <th className="p-3">Title (EN)</th>
                <th className="p-3">សកម្មភាព</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 text-sm">
              {contents.length > 0 ? (
                contents.map((item) => {
                  const meta = SECTION_META[item.section_type] || SECTION_META.single_page;
                  return (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="p-3">
                        {item.image ? (
                          <img
                            src={`${UPLOAD_BASE}/${item.image}`}
                            alt=""
                            className="w-12 h-12 object-cover rounded-md"
                          />
                        ) : (
                          <span className="text-gray-400">គ្មានរូប</span>
                        )}
                      </td>
                      <td className="p-3 font-medium text-blue-600">{item.menu_name || 'Menu'}</td>
                      <td className="p-3">
                        <span
                          className={`text-xs font-semibold px-2.5 py-1 rounded-full ${meta.badgeClass}`}
                        >
                          {meta.label}
                        </span>
                      </td>
                      <td className="p-3 text-gray-800 font-semibold">
                        {item.title || item.title_km}
                      </td>
                      <td className="p-3 text-gray-600">{item.title_en || '-'}</td>
                      <td className="p-3">
                        <button
                          type="button"
                          onClick={() => handleEdit(item)}
                          className="bg-amber-500 hover:bg-amber-600 text-white px-4 py-1.5 rounded-lg text-xs font-medium"
                        >
                          កែប្រែ
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="6" className="p-6 text-center text-gray-500">
                    មិនទាន់មានទិន្នន័យបង្ហាញនៅឡើយទេ
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DynamicPageManagement;