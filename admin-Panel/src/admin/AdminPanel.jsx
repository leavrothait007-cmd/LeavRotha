import { useState, useEffect } from 'react';
import React from 'react';
import {
  getNavItems,
  createNavItem,
  updateNavItem,
  deleteNavItem,
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  getCategories,
  getFilters,
  createFilter,
  updateFilter,
  deleteFilter,
} from '../services/api.js';
import UploadBanner from '../pages/UploadBanner';
import axios from 'axios';

const UPLOAD_URL = 'http://localhost:5000/uploads';

// ============================================================
// លក្ខណៈបច្ចេកទេស: ចែកជាក្រុម តាមលំដាប់ដែលអ្នកបញ្ចូល
// key ត្រូវដូចគ្នានឹង SPEC_LABELS ក្នុង ProductDetail.jsx
// highlight = បង្ហាញជា "ព័ត៌មានសំខាន់" លើទំព័រផលិតផល
// ============================================================
const SPEC_GROUPS = [
  {
    title: 'ព័ត៌មានទូទៅ',
    fields: [
      { key: 'brand', label: 'ម៉ាក (Brand)', placeholder: 'ឧ. Coway' },
      { key: 'model', label: 'ម៉ូដែល (Model)', placeholder: 'ឧ. CHP-264L' },
      { key: 'color', label: 'ពណ៌', placeholder: 'ឧ. ស / ខ្មៅ' },
      { key: 'installation', label: 'ប្រភេទតម្លើង', placeholder: 'ឧ. តាំងលើតុ / ព្យួរជញ្ជាំង' },
    ],
  },
  {
    title: 'ការចម្រោះទឹក',
    fields: [
      {
        key: 'filtration_stages',
        label: 'ចំនួនជំហានចម្រោះ',
        placeholder: 'ឧ. 7 ជំហាន',
        highlight: true,
      },
      { key: 'technology', label: 'បច្ចេកវិទ្យាចម្រោះ', placeholder: 'ឧ. RO + UV + Mineral' },
      {
        key: 'capacity_lph',
        label: 'សមត្ថភាពចម្រោះ',
        placeholder: 'ឧ. 10 លីត្រ/ម៉ោង',
        highlight: true,
      },
      { key: 'tank_capacity', label: 'ទំហំធុង', placeholder: 'ឧ. 8 លីត្រ', highlight: true },
      {
        key: 'water_temperature',
        label: 'សីតុណ្ហភាពទឹក',
        placeholder: 'ឧ. ក្តៅ / ធម្មតា / ត្រជាក់',
        highlight: true,
      },
      {
        key: 'filter_life',
        label: 'អាយុកាលសារធាតុចម្រោះ',
        placeholder: 'ឧ. 6 ខែ',
        highlight: true,
      },
    ],
  },
  {
    title: 'ថាមពល និងទំហំ',
    fields: [
      { key: 'power', label: 'ថាមពល', placeholder: 'ឧ. 500 វ៉ាត់' },
      { key: 'voltage', label: 'វ៉ុល', placeholder: 'ឧ. 220V / 50Hz' },
      { key: 'dimensions', label: 'ទំហំ', placeholder: 'ឧ. 30 x 35 x 45 សម' },
      { key: 'weight', label: 'ទម្ងន់', placeholder: 'ឧ. 12 គីឡូ' },
    ],
  },
];

// បំលែង specifications ពី database (string ឬ object) ទៅជា object
const parseSpecs = (raw) => {
  if (!raw) return {};
  if (typeof raw === 'object') return raw;
  try {
    const obj = JSON.parse(raw);
    return obj && typeof obj === 'object' ? obj : {};
  } catch {
    return {};
  }
};

const EMPTY_NAV = {
  id: null,
  name: '',
  name_en: '',
  name_km: '',
  page_type: 'single_page',
  parent_id: '',
  order: 0,
};

const EMPTY_PRODUCT = {
  id: null,
  name: '',
  name_en: '',
  name_km: '',
  description: '',
  description_en: '',
  description_km: '',
  category: '',
  full_description: '',
  full_description_en: '',
  full_description_km: '',
  specifications: '',
  warranty_info: '',
  warranty_info_en: '',
  warranty_info_km: '',
  image_url: null,
};

const EMPTY_FILTER = {
  id: null,
  name: '',
  name_en: '',
  name_km: '',
  origin: '',
  origin_en: '',
  origin_km: '',
  description: '',
  description_en: '',
  description_km: '',
  replace_interval: '',
  price: '',
  image_url: null,
};

const INTERVAL_PRESETS = ['3 ខែ', '6 ខែ', '12 ខែ'];

// class របស់ប្រអប់បញ្ចូល (ក្រហមបើមាន error)
const inputClass = (hasError) =>
  `border p-2.5 w-full rounded-lg outline-none bg-white focus:ring-2 ${
    hasError ? 'border-red-400 focus:ring-red-300' : 'border-gray-300 focus:ring-green-500'
  }`;

// ============================================================
// Component តូចៗ ដែលប្រើឡើងវិញ (ឱ្យ Form ទាំងអស់មើលទៅដូចគ្នា)
// ============================================================
const Field = ({ label, required, hint, error, children }) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-1">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    {children}
    {error ? (
      <p className="text-xs text-red-500 mt-1">{error}</p>
    ) : (
      hint && <p className="text-xs text-gray-400 mt-1">{hint}</p>
    )}
  </div>
);

const Step = ({ number, title, subtitle, children }) => (
  <div className="rounded-xl border border-gray-200 p-5">
    <div className="flex items-center gap-3 mb-4">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-green-600 text-white text-sm font-bold">
        {number}
      </span>
      <div>
        <h3 className="font-bold text-gray-800">{title}</h3>
        {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
      </div>
    </div>
    {children}
  </div>
);

// ជ្រើសរូបភាព ជាមួយ preview (បង្ហាញរូបចាស់ពេលកែប្រែ)
const ImagePicker = ({ file, onChange, existing, inputKey, error }) => {
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const src = preview || (existing ? `${UPLOAD_URL}/${existing}` : null);

  return (
    <div>
      <div
        className={`flex items-center justify-center h-48 rounded-lg border-2 border-dashed bg-gray-50 overflow-hidden ${
          error ? 'border-red-400' : 'border-gray-300'
        }`}
      >
        {src ? (
          <img src={src} alt="preview" className="h-full w-full object-contain p-2" />
        ) : (
          <span className="text-sm text-gray-400">មិនទាន់មានរូបភាព</span>
        )}
      </div>
      <input
        key={inputKey}
        type="file"
        accept="image/*"
        className="mt-3 border border-gray-300 p-2 w-full rounded-lg bg-gray-50 text-sm file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
        onChange={(e) => onChange(e.target.files[0] || null)}
      />
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
      {!error && existing && !file && (
        <p className="text-xs text-gray-400 mt-1">ទុកទទេ ប្រសិនបើមិនចង់ប្តូររូបភាពចាស់</p>
      )}
    </div>
  );
};

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState('products');
  const [notice, setNotice] = useState(null); // { type: 'success' | 'error', text }

  const [items, setItems] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState([]);

  // State សម្រាប់ Navbar
  const [formData, setFormData] = useState(EMPTY_NAV);

  // State សម្រាប់ Product
  const [prodData, setProdData] = useState(EMPTY_PRODUCT);
  const [specs, setSpecs] = useState({});
  const [selectedFile, setSelectedFile] = useState(null);
  const [prodFileKey, setProdFileKey] = useState(0);
  const [prodErrors, setProdErrors] = useState({});
  const [savingProd, setSavingProd] = useState(false);

  // State សម្រាប់ Filter
  const [filterData, setFilterData] = useState(EMPTY_FILTER);
  const [filterFile, setFilterFile] = useState(null);
  const [filterFileKey, setFilterFileKey] = useState(0);
  const [filterErrors, setFilterErrors] = useState({});
  const [savingFilter, setSavingFilter] = useState(false);

  useEffect(() => {
    loadData();
    loadFilters();
  }, []);

  // សារជូនដំណឹងបាត់ទៅវិញក្នុង ៤ វិនាទី
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 4000);
    return () => clearTimeout(t);
  }, [notice]);

  const loadData = async () => {
    try {
      const resNav = await getNavItems();
      const resProd = await getProducts();
      const resCat = await getCategories();

      const sortedNav = (Array.isArray(resNav.data) ? resNav.data : []).sort(
        (a, b) => (a.order || 0) - (b.order || 0)
      );

      setItems(sortedNav);
      setProducts(Array.isArray(resProd.data) ? resProd.data : []);
      setCategories(Array.isArray(resCat.data) ? resCat.data : []);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const loadFilters = async () => {
    try {
      const res = await getFilters();
      setFilters(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error('Error loading filters:', error);
    }
  };

  const scrollTo = (id) =>
    setTimeout(
      () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
      50
    );

  // ============================================================
  // Navbar
  // ============================================================
  const handleSave = async () => {
    const primaryName = (formData.name_en || formData.name || formData.name_km || '').trim();
    if (!primaryName) {
      return setNotice({ type: 'error', text: 'សូមបំពេញឈ្មោះ Menu (English ឬ ភាសាខ្មែរ)' });
    }

    try {
      const slugBase = (formData.name_en || formData.name || primaryName)
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .trim()
        .replace(/\s+/g, '-');

      const payload = {
        name: primaryName,
        name_en: (formData.name_en || primaryName).trim(),
        name_km: (formData.name_km || '').trim(),
        page_type: formData.page_type || 'single_page',
        link:
          formData.page_type === 'products'
            ? '/products'
            : '/' + (slugBase || `page-${Date.now()}`),
        order: Number(formData.order) || 0,
        parent_id:
          formData.parent_id === '' ||
          formData.parent_id === null ||
          formData.parent_id === undefined ||
          formData.parent_id === 'null'
            ? null
            : Number(formData.parent_id),
      };

      if (formData.id) {
        await updateNavItem(formData.id, payload);
        setNotice({ type: 'success', text: 'កែប្រែ Menu ជោគជ័យ!' });
      } else {
        await createNavItem(payload);
        setNotice({ type: 'success', text: 'បង្កើត Menu ជោគជ័យ!' });
      }

      setFormData(EMPTY_NAV);
      loadData();
    } catch (error) {
      console.error('Error saving menu data:', error);
      setNotice({ type: 'error', text: 'រក្សាទុក Menu មិនបាន សូមពិនិត្យ backend' });
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('តើអ្នកប្រាកដថាចង់លុប Menu នេះមែនទេ?')) {
      try {
        await deleteNavItem(id);
        loadData();
      } catch (error) {
        console.error('Error deleting menu:', error);
      }
    }
  };

  // ============================================================
  // Product
  // ============================================================
  const resetProductForm = () => {
    setProdData(EMPTY_PRODUCT);
    setSpecs({});
    setSelectedFile(null);
    setProdFileKey((k) => k + 1);
    setProdErrors({});
  };

  const startEditProduct = (p) => {
    setProdData({
      id: p.id,
      name: p.name ?? '',
      name_en: p.name_en ?? p.name ?? '',
      name_km: p.name_km ?? '',
      description: p.description ?? '',
      description_en: p.description_en ?? p.description ?? '',
      description_km: p.description_km ?? '',
      category: p.category ?? '',
      full_description: p.full_description ?? '',
      full_description_en: p.full_description_en ?? p.full_description ?? '',
      full_description_km: p.full_description_km ?? '',
      specifications: '',
      warranty_info: p.warranty_info ?? '',
      warranty_info_en: p.warranty_info_en ?? p.warranty_info ?? '',
      warranty_info_km: p.warranty_info_km ?? '',
      image_url: p.image_url ?? null,
    });
    setSpecs(parseSpecs(p.specifications));
    setSelectedFile(null);
    setProdFileKey((k) => k + 1);
    setProdErrors({});
    scrollTo('product-form');
  };

  const handleSaveProduct = async () => {
    const prodName = (prodData.name_en || prodData.name || prodData.name_km || '').trim();
    const errs = {};
    if (!prodName) errs.name = 'សូមបំពេញឈ្មោះផលិតផល';
    if (!prodData.category) errs.category = 'សូមជ្រើសរើស Category';
    if (!prodData.id && !selectedFile) errs.image = 'សូមជ្រើសរើសរូបភាពផលិតផល';
    setProdErrors(errs);
    if (Object.keys(errs).length) return;

    const descVal = (prodData.description_en || prodData.description || '').trim();
    const fullDescVal = (prodData.full_description_en || prodData.full_description || '').trim();
    const warrantyVal = (prodData.warranty_info_en || prodData.warranty_info || '').trim();

    const formDataProd = new FormData();
    formDataProd.append('name', prodName);
    formDataProd.append('name_en', (prodData.name_en || prodName).trim());
    formDataProd.append('name_km', (prodData.name_km || '').trim());
    formDataProd.append('description', descVal);
    formDataProd.append('description_en', descVal);
    formDataProd.append('description_km', (prodData.description_km || '').trim());
    formDataProd.append('category', prodData.category);
    formDataProd.append('full_description', fullDescVal);
    formDataProd.append('full_description_en', fullDescVal);
    formDataProd.append('full_description_km', (prodData.full_description_km || '').trim());

    const cleanSpecs = Object.fromEntries(
      Object.entries(specs).filter(([, v]) => String(v).trim() !== '')
    );
    formDataProd.append(
      'specifications',
      Object.keys(cleanSpecs).length ? JSON.stringify(cleanSpecs) : ''
    );

    formDataProd.append('warranty_info', warrantyVal);
    formDataProd.append('warranty_info_en', warrantyVal);
    formDataProd.append('warranty_info_km', (prodData.warranty_info_km || '').trim());
    if (selectedFile) formDataProd.append('image', selectedFile);

    try {
      setSavingProd(true);
      if (prodData.id) {
        await updateProduct(prodData.id, formDataProd);
      } else {
        await createProduct(formDataProd);
      }
      resetProductForm();
      loadData();
      setNotice({ type: 'success', text: 'រក្សាទុកផលិតផលជោគជ័យ!' });
    } catch (error) {
      console.error('Error saving product:', error.response?.status, error.response?.data);
      setNotice({
        type: 'error',
        text: error.response?.data?.message || 'មានបញ្ហាក្នុងការរក្សាទុកផលិតផល',
      });
    } finally {
      setSavingProd(false);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (window.confirm('តើអ្នកប្រាកដថាចង់លុបផលិតផលនេះមែនទេ?')) {
      try {
        await deleteProduct(id);
        loadData();
      } catch (error) {
        console.error('Error deleting product:', error);
      }
    }
  };

  // ============================================================
  // Filter (តំរងចម្រោះទឹក)
  // ============================================================
  const resetFilterForm = () => {
    setFilterData(EMPTY_FILTER);
    setFilterFile(null);
    setFilterFileKey((k) => k + 1);
    setFilterErrors({});
  };

  const startEditFilter = (f) => {
    setFilterData({
      id: f.id,
      name: f.name ?? '',
      name_en: f.name_en ?? f.name ?? '',
      name_km: f.name_km ?? '',
      origin: f.origin ?? '',
      origin_en: f.origin_en ?? f.origin ?? '',
      origin_km: f.origin_km ?? '',
      description: f.description ?? '',
      description_en: f.description_en ?? f.description ?? '',
      description_km: f.description_km ?? '',
      replace_interval: f.replace_interval ?? '',
      price: f.price !== null && f.price !== undefined && Number(f.price) !== 0 ? f.price : '',
      image_url: f.image_url ?? null,
    });
    setFilterFile(null);
    setFilterFileKey((k) => k + 1);
    setFilterErrors({});
    scrollTo('filter-form');
  };

  const handleSaveFilter = async () => {
    const fName = (filterData.name_en || filterData.name || filterData.name_km || '').trim();
    const errs = {};
    if (!fName) errs.name = 'សូមបំពេញឈ្មោះតំរង';
    if (!filterData.replace_interval.trim()) errs.replace_interval = 'សូមបំពេញរយៈពេលប្តូរ';
    if (!filterData.id && !filterFile) errs.image = 'សូមជ្រើសរើសរូបភាពតំរង';
    setFilterErrors(errs);
    if (Object.keys(errs).length) return;

    const fDesc = (filterData.description_en || filterData.description || '').trim();
    const fOrigin = (filterData.origin_en || filterData.origin || '').trim();

    const body = new FormData();
    body.append('name', fName);
    body.append('name_en', (filterData.name_en || fName).trim());
    body.append('name_km', (filterData.name_km || '').trim());
    body.append('origin', fOrigin);
    body.append('origin_en', fOrigin);
    body.append('origin_km', (filterData.origin_km || '').trim());
    body.append('description', fDesc);
    body.append('description_en', fDesc);
    body.append('description_km', (filterData.description_km || '').trim());
    body.append('replace_interval', filterData.replace_interval.trim());
    if (filterData.price !== '' && filterData.price !== null) body.append('price', filterData.price);
    if (filterFile) body.append('image', filterFile);

    try {
      setSavingFilter(true);
      if (filterData.id) {
        await updateFilter(filterData.id, body);
      } else {
        await createFilter(body);
      }
      resetFilterForm();
      loadFilters();
      setNotice({ type: 'success', text: 'រក្សាទុកតំរងចម្រោះជោគជ័យ!' });
    } catch (error) {
      console.error('Error saving filter:', error.response?.status, error.response?.data);
      setNotice({
        type: 'error',
        text: error.response?.data?.message || 'មានបញ្ហាក្នុងការរក្សាទុកតំរងចម្រោះ',
      });
    } finally {
      setSavingFilter(false);
    }
  };

  const handleDeleteFilter = async (id) => {
    if (window.confirm('តើអ្នកប្រាកដថាចង់លុបតំរងចម្រោះនេះមែនទេ?')) {
      try {
        await deleteFilter(id);
        loadFilters();
      } catch (error) {
        console.error('Error deleting filter:', error);
        setNotice({ type: 'error', text: error.response?.data?.message || 'មានបញ្ហាក្នុងការលុប' });
      }
    }
  };

  // ============================================================
  const isMain = (item) =>
    !item.parent_id ||
    item.parent_id === '' ||
    item.parent_id === 0 ||
    Number(item.parent_id) === 0;

  const mainMenus = items
    .filter((item) => isMain(item) && String(item.id) !== String(item.parent_id))
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  const getSubMenus = (parentId) =>
    items
      .filter(
        (item) =>
          String(item.parent_id) === String(parentId) && String(item.id) !== String(parentId)
      )
      .sort((a, b) => (a.order || 0) - (b.order || 0));

  const tabs = [
    { id: 'products', label: 'ផលិតផល', count: products.length },
    { id: 'filters', label: 'តំរងចម្រោះទឹក', count: filters.length },
    { id: 'navbar', label: 'Navbar Menu', count: items.length },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6 bg-gray-50 min-h-screen">
      {/* Header Title */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1>
        <p className="text-sm text-gray-500">គ្រប់គ្រងប្រព័ន្ធរដ្ឋបាល និងមាតិកាវេបសាយ</p>

        {/* Tab */}
        <div className="flex gap-2 mt-5 border-b border-gray-200" role="tablist">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={activeTab === t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-4 py-2.5 -mb-px text-sm font-semibold border-b-2 transition-colors ${
                activeTab === t.id
                  ? 'border-green-600 text-green-700'
                  : 'border-transparent text-gray-500 hover:text-gray-800'
              }`}
            >
              {t.label}
              <span
                className={`ml-2 text-xs px-2 py-0.5 rounded-full ${
                  activeTab === t.id ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                }`}
              >
                {t.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* សារជូនដំណឹង */}
      {notice && (
        <div
          role="status"
          className={`px-4 py-3 rounded-lg text-sm font-medium border ${
            notice.type === 'success'
              ? 'bg-green-50 text-green-800 border-green-200'
              : 'bg-red-50 text-red-800 border-red-200'
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* ===================== TAB: ផលិតផល ===================== */}
      {activeTab === 'products' && (
        <section className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div id="product-form" className="flex justify-between items-center mb-5 pb-3 border-b">
            <h2 className="text-xl font-bold text-gray-800">
              {prodData.id
                ? `កែប្រែផលិតផល: ${prodData.name_en || prodData.name}`
                : 'បន្ថែមផលិតផលថ្មី'}
            </h2>
            {prodData.id && (
              <button
                type="button"
                onClick={resetProductForm}
                className="text-sm text-red-500 hover:underline font-medium"
              >
                បោះបង់ការកែប្រែ
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* ជួរឆ្វេង: ជំហាន 1-4 តាមលំដាប់ */}
            <div className="lg:col-span-2 space-y-5">
              <Step number="1" title="ព័ត៌មានមូលដ្ឋាន" subtitle="ឈ្មោះ (EN / KH) និងប្រភេទផលិតផល">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="ឈ្មោះផលិតផល (English)" required error={prodErrors.name}>
                    <input
                      className={inputClass(prodErrors.name)}
                      placeholder="e.g. Water P1"
                      value={prodData.name_en ?? prodData.name ?? ''}
                      onChange={(e) =>
                        setProdData({ ...prodData, name_en: e.target.value, name: e.target.value })
                      }
                    />
                  </Field>
                  <Field label="ឈ្មោះផលិតផល (ភាសាខ្មែរ)">
                    <input
                      className={inputClass(false)}
                      placeholder="ឧ. ម៉ាស៊ីនចម្រោះទឹក P1"
                      value={prodData.name_km ?? ''}
                      onChange={(e) => setProdData({ ...prodData, name_km: e.target.value })}
                    />
                  </Field>
                  <Field label="Category" required error={prodErrors.category} className="md:col-span-2">
                    <select
                      className={inputClass(prodErrors.category)}
                      value={prodData.category}
                      onChange={(e) => setProdData({ ...prodData, category: e.target.value })}
                    >
                      <option value="">-- ជ្រើសរើស Category --</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.name}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>
              </Step>

              <Step number="2" title="ការពិពណ៌នា" subtitle="អត្ថបទដែលអតិថិជនអាន (EN / KH)">
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field label="ការពិពណ៌នាខ្លី (English)">
                      <input
                        className={inputClass(false)}
                        placeholder="e.g. Hot & cold water purifier"
                        value={prodData.description_en ?? prodData.description ?? ''}
                        onChange={(e) =>
                          setProdData({
                            ...prodData,
                            description_en: e.target.value,
                            description: e.target.value,
                          })
                        }
                      />
                    </Field>
                    <Field label="ការពិពណ៌នាខ្លី (ភាសាខ្មែរ)">
                      <input
                        className={inputClass(false)}
                        placeholder="ឧ. ម៉ាសុីនចម្រោះទឹក ក្តៅ-ត្រជាក់"
                        value={prodData.description_km ?? ''}
                        onChange={(e) =>
                          setProdData({ ...prodData, description_km: e.target.value })
                        }
                      />
                    </Field>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field label="ការពិពណ៌នាលម្អិត (English)">
                      <textarea
                        className={inputClass(false)}
                        rows="4"
                        placeholder="Detailed description in English..."
                        value={prodData.full_description_en ?? prodData.full_description ?? ''}
                        onChange={(e) =>
                          setProdData({
                            ...prodData,
                            full_description_en: e.target.value,
                            full_description: e.target.value,
                          })
                        }
                      />
                    </Field>
                    <Field label="ការពិពណ៌នាលម្អិត (ភាសាខ្មែរ)">
                      <textarea
                        className={inputClass(false)}
                        rows="4"
                        placeholder="រៀបរាប់លម្អិតពីផលិតផលជាភាសាខ្មែរ..."
                        value={prodData.full_description_km ?? ''}
                        onChange={(e) =>
                          setProdData({ ...prodData, full_description_km: e.target.value })
                        }
                      />
                    </Field>
                  </div>
                </div>
              </Step>

              <Step
                number="3"
                title="លក្ខណៈបច្ចេកទេស"
                subtitle="ទុកទទេវាលណាដែលមិនទាក់ទង ★ = បង្ហាញជាព័ត៌មានសំខាន់ (៣ ចំណុចដំបូង) លើទំព័រផលិតផល"
              >
                <div className="space-y-5">
                  {SPEC_GROUPS.map((group) => (
                    <div key={group.title}>
                      <h4 className="text-xs font-bold text-gray-500 mb-2">{group.title}</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {group.fields.map((f) => (
                          <Field key={f.key} label={`${f.highlight ? '★ ' : ''}${f.label}`}>
                            <input
                              className={inputClass(false)}
                              placeholder={f.placeholder}
                              value={specs[f.key] || ''}
                              onChange={(e) => setSpecs({ ...specs, [f.key]: e.target.value })}
                            />
                          </Field>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </Step>

              <Step number="4" title="ការធានា" subtitle="បង្ហាញជាប្រអប់ពណ៌បៃតងក្នុងទំព័រផលិតផល">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="ព័ត៌មានការធានា (English)">
                    <input
                      className={inputClass(false)}
                      placeholder="e.g. 2-year machine warranty, 6-month filter warranty"
                      value={prodData.warranty_info_en ?? prodData.warranty_info ?? ''}
                      onChange={(e) =>
                        setProdData({
                          ...prodData,
                          warranty_info_en: e.target.value,
                          warranty_info: e.target.value,
                        })
                      }
                    />
                  </Field>
                  <Field label="ព័ត៌មានការធានា (ភាសាខ្មែរ)">
                    <input
                      className={inputClass(false)}
                      placeholder="ឧ. ធានាម៉ាសុីន 2 ឆ្នាំ, ធានាសារធាតុចម្រោះ 6 ខែ"
                      value={prodData.warranty_info_km ?? ''}
                      onChange={(e) =>
                        setProdData({ ...prodData, warranty_info_km: e.target.value })
                      }
                    />
                  </Field>
                </div>
              </Step>
            </div>

            {/* ជួរស្តាំ: រូបភាព + ប៊ូតុងរក្សាទុក (ជាប់ពេលអូស) */}
            <div className="lg:sticky lg:top-6 self-start space-y-4">
              <div className="rounded-xl border border-gray-200 p-5">
                <h3 className="font-bold text-gray-800 mb-3">
                  រូបភាពផលិតផល {!prodData.id && <span className="text-red-500">*</span>}
                </h3>
                <ImagePicker
                  file={selectedFile}
                  onChange={setSelectedFile}
                  existing={prodData.image_url}
                  inputKey={prodFileKey}
                  error={prodErrors.image}
                />
              </div>

              <button
                type="button"
                disabled={savingProd}
                className={`w-full text-white font-medium p-3 rounded-lg transition-all shadow-sm disabled:opacity-60 ${
                  prodData.id ? 'bg-amber-600 hover:bg-amber-700' : 'bg-green-600 hover:bg-green-700'
                }`}
                onClick={handleSaveProduct}
              >
                {savingProd
                  ? 'កំពុងរក្សាទុក...'
                  : prodData.id
                  ? 'រក្សាទុកការកែប្រែ'
                  : 'បន្ថែមផលិតផលថ្មី'}
              </button>
              <p className="text-xs text-gray-400 text-center">
                <span className="text-red-500">*</span> ចាំបាច់ត្រូវបំពេញ
              </p>
            </div>
          </div>

          {/* តារាងបង្ហាញបញ្ជីផលិតផល */}
          <h3 className="font-bold text-gray-800 mb-3">បញ្ជីផលិតផល ({products.length})</h3>
          <div className="overflow-x-auto rounded-lg border border-gray-200">
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-100 text-gray-700 uppercase text-xs">
                <tr>
                  <th className="p-3 w-16 text-center">ល.រ</th>
                  <th className="p-3">រូបភាព</th>
                  <th className="p-3">ឈ្មោះផលិតផល</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Description</th>
                  <th className="p-3 text-right">សកម្មភាព</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 text-sm">
                {products.length === 0 && (
                  <tr>
                    <td colSpan="6" className="p-6 text-center text-gray-400">
                      មិនទាន់មានផលិតផលទេ
                    </td>
                  </tr>
                )}
                {products.map((p, index) => (
                  <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                    <td className="p-3 text-gray-500 w-16 text-center font-medium">
                      {index + 1}
                    </td>
                    <td className="p-3">
                      {p.image_url ? (
                        <img
                          src={`${UPLOAD_URL}/${p.image_url}`}
                          alt={p.name_en || p.name}
                          className="w-16 h-16 object-cover rounded-lg border"
                        />
                      ) : (
                        <div className="w-16 h-16 bg-gray-100 flex items-center justify-center rounded-lg border text-xs text-gray-400">
                          គ្មានរូប
                        </div>
                      )}
                    </td>
                    <td className="p-3 font-medium text-gray-900">
                      <div>{p.name_en || p.name}</div>
                      {p.name_km && <div className="text-xs text-gray-500">{p.name_km}</div>}
                    </td>
                    <td className="p-3 text-gray-600">{p.category || 'N/A'}</td>
                    <td className="p-3 text-gray-500 truncate max-w-xs">
                      {p.description_en || p.description}
                    </td>
                    <td className="p-3 text-right space-x-3">
                      <button
                        type="button"
                        onClick={() => startEditProduct(p)}
                        className="text-blue-600 hover:underline font-semibold"
                      >
                        កែប្រែ
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(p.id)}
                        className="text-red-600 hover:underline font-semibold"
                      >
                        លុប
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* ===================== TAB: តំរងចម្រោះទឹក ===================== */}
      {activeTab === 'filters' && (
        <section className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div id="filter-form" className="flex justify-between items-center mb-5 pb-3 border-b">
            <h2 className="text-xl font-bold text-gray-800">
              {filterData.id
                ? `កែប្រែតំរង: ${filterData.name_en || filterData.name}`
                : 'បន្ថែមតំរងចម្រោះថ្មី'}
            </h2>
            {filterData.id && (
              <button
                type="button"
                onClick={resetFilterForm}
                className="text-sm text-red-500 hover:underline font-medium"
              >
                បោះបង់ការកែប្រែ
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            <div className="lg:col-span-2 space-y-5">
              <Step number="1" title="ព័ត៌មានតំរង" subtitle="ឈ្មោះ (EN / KH) និងរយៈពេលប្តូរ">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="ឈ្មោះតំរង (English)" required error={filterErrors.name}>
                    <input
                      className={inputClass(filterErrors.name)}
                      placeholder="e.g. Sediment Filter, Alkaline Filter"
                      value={filterData.name_en ?? filterData.name ?? ''}
                      onChange={(e) =>
                        setFilterData({
                          ...filterData,
                          name_en: e.target.value,
                          name: e.target.value,
                        })
                      }
                    />
                  </Field>
                  <Field label="ឈ្មោះតំរង (ភាសាខ្មែរ)">
                    <input
                      className={inputClass(false)}
                      placeholder="ឧ. តំរងទី 1, Alkalin Filter"
                      value={filterData.name_km ?? ''}
                      onChange={(e) => setFilterData({ ...filterData, name_km: e.target.value })}
                    />
                  </Field>
                  <Field
                    label="រយៈពេលប្តូរ"
                    required
                    error={filterErrors.replace_interval}
                    className="md:col-span-2"
                  >
                    <input
                      className={inputClass(filterErrors.replace_interval)}
                      placeholder="ឧ. 3 ខែ"
                      value={filterData.replace_interval}
                      onChange={(e) =>
                        setFilterData({ ...filterData, replace_interval: e.target.value })
                      }
                    />
                    <div className="flex gap-2 mt-2">
                      {INTERVAL_PRESETS.map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setFilterData({ ...filterData, replace_interval: p })}
                          className={`px-3 py-1 text-xs font-semibold rounded-full border transition-colors ${
                            filterData.replace_interval === p
                              ? 'bg-green-600 text-white border-green-600'
                              : 'bg-white text-gray-600 border-gray-300 hover:border-green-500'
                          }`}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </Field>
                </div>
              </Step>

              <Step number="2" title="ប្រសិទ្ធភាព" subtitle="អត្ថបទដែលអតិថិជនអាន (EN / KH)">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="ប្រសិទ្ធភាព / ការពិពណ៌នា (English)">
                    <textarea
                      className={inputClass(false)}
                      rows="4"
                      placeholder="Removes sediment, rust, and impurities..."
                      value={filterData.description_en ?? filterData.description ?? ''}
                      onChange={(e) =>
                        setFilterData({
                          ...filterData,
                          description_en: e.target.value,
                          description: e.target.value,
                        })
                      }
                    />
                  </Field>
                  <Field label="ប្រសិទ្ធភាព / ការពិពណ៌នា (ភាសាខ្មែរ)">
                    <textarea
                      className={inputClass(false)}
                      rows="4"
                      placeholder="ឧ. ប្រសិទ្ធភាពចាប់យកកាកសំណល់ កករ ធូលី និងសារធាតុច្រេះ"
                      value={filterData.description_km ?? ''}
                      onChange={(e) =>
                        setFilterData({ ...filterData, description_km: e.target.value })
                      }
                    />
                  </Field>
                </div>
              </Step>

              <Step number="3" title="ព័ត៌មានបន្ថែម" subtitle="មិនចាំបាច់ ទុកទទេបានបើមិនបង្ហាញ">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="ប្រទេសផលិត (Origin - EN)">
                    <input
                      className={inputClass(false)}
                      placeholder="e.g. MADE IN KOREA"
                      value={filterData.origin_en ?? filterData.origin ?? ''}
                      onChange={(e) =>
                        setFilterData({
                          ...filterData,
                          origin_en: e.target.value,
                          origin: e.target.value,
                        })
                      }
                    />
                  </Field>
                  <Field label="ប្រទេសផលិត (Origin - KH)">
                    <input
                      className={inputClass(false)}
                      placeholder="ឧ. ផលិតនៅប្រទេសកូរ៉េ"
                      value={filterData.origin_km ?? ''}
                      onChange={(e) => setFilterData({ ...filterData, origin_km: e.target.value })}
                    />
                  </Field>
                  <Field label="តម្លៃ" className="md:col-span-2">
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      className={inputClass(false)}
                      placeholder="ទុកទទេបើមិនបង្ហាញតម្លៃ"
                      value={filterData.price}
                      onChange={(e) => setFilterData({ ...filterData, price: e.target.value })}
                    />
                  </Field>
                </div>
              </Step>
            </div>

            <div className="lg:sticky lg:top-6 self-start space-y-4">
              <div className="rounded-xl border border-gray-200 p-5">
                <h3 className="font-bold text-gray-800 mb-3">
                  រូបភាពតំរង {!filterData.id && <span className="text-red-500">*</span>}
                </h3>
                <ImagePicker
                  file={filterFile}
                  onChange={setFilterFile}
                  existing={filterData.image_url}
                  inputKey={filterFileKey}
                  error={filterErrors.image}
                />
              </div>

              <button
                type="button"
                disabled={savingFilter}
                className={`w-full text-white font-medium p-3 rounded-lg transition-all shadow-sm disabled:opacity-60 ${
                  filterData.id
                    ? 'bg-amber-600 hover:bg-amber-700'
                    : 'bg-green-600 hover:bg-green-700'
                }`}
                onClick={handleSaveFilter}
              >
                {savingFilter
                  ? 'កំពុងរក្សាទុក...'
                  : filterData.id
                  ? 'រក្សាទុកការកែប្រែ'
                  : 'បន្ថែមតំរងចម្រោះថ្មី'}
              </button>
              <p className="text-xs text-gray-400 text-center">
                <span className="text-red-500">*</span> ចាំបាច់ត្រូវបំពេញ
              </p>
            </div>
          </div>

          {/* តារាងបញ្ជីតំរងចម្រោះ */}
          <h3 className="font-bold text-gray-800 mb-3">បញ្ជីតំរងចម្រោះ ({filters.length})</h3>
          <div className="overflow-x-auto rounded-lg border border-gray-200">
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-100 text-gray-700 uppercase text-xs">
                <tr>
                  <th className="p-3 w-16 text-center">ល.រ</th>
                  <th className="p-3">រូបភាព</th>
                  <th className="p-3">ឈ្មោះ</th>
                  <th className="p-3">រយៈពេលប្តូរ</th>
                  <th className="p-3">ប្រសិទ្ធភាព</th>
                  <th className="p-3 text-right">សកម្មភាព</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 text-sm">
                {filters.length === 0 && (
                  <tr>
                    <td colSpan="6" className="p-6 text-center text-gray-400">
                      មិនទាន់មានតំរងចម្រោះទេ
                    </td>
                  </tr>
                )}
                {filters.map((f, index) => (
                  <tr key={f.id} className="hover:bg-gray-50 transition-colors">
                    <td className="p-3 text-gray-500 w-16 text-center font-medium">
                      {index + 1}
                    </td>
                    <td className="p-3">
                      {f.image_url ? (
                        <img
                          src={`${UPLOAD_URL}/${f.image_url}`}
                          alt={f.name_en || f.name}
                          className="w-16 h-16 object-contain rounded-lg border bg-white"
                        />
                      ) : (
                        <div className="w-16 h-16 bg-gray-100 flex items-center justify-center rounded-lg border text-xs text-gray-400">
                          គ្មានរូប
                        </div>
                      )}
                    </td>
                    <td className="p-3 font-medium text-gray-900">
                      <div>{f.name_en || f.name}</div>
                      {f.name_km && <div className="text-xs text-gray-500">{f.name_km}</div>}
                    </td>
                    <td className="p-3 text-gray-600">{f.replace_interval || '-'}</td>
                    <td className="p-3 text-gray-500 truncate max-w-xs">
                      {f.description_en || f.description}
                    </td>
                    <td className="p-3 text-right space-x-3">
                      <button
                        type="button"
                        onClick={() => startEditFilter(f)}
                        className="text-blue-600 hover:underline font-semibold"
                      >
                        កែប្រែ
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteFilter(f.id)}
                        className="text-red-600 hover:underline font-semibold"
                      >
                        លុប
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* ===================== TAB: Navbar ===================== */}
      {activeTab === 'navbar' && (
        <section className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-4 pb-2 border-b">
            <h2 className="text-xl font-bold text-gray-800">គ្រប់គ្រង Navbar Menu & Sub Menu</h2>
            {formData.id && (
              <button
                type="button"
                onClick={() => setFormData(EMPTY_NAV)}
                className="text-sm text-red-500 hover:underline font-medium"
              >
                បោះបង់ការកែប្រែ (ត្រឡប់បង្កើតថ្មី)
              </button>
            )}
          </div>

          {/* Form បញ្ចូល និងកែប្រែ Menu */}
          <div className="grid grid-cols-1 md:grid-cols-6 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ឈ្មោះ (English)
              </label>
              <input
                className="border border-gray-300 p-2.5 w-full rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="e.g. About Us"
                value={formData.name_en ?? formData.name ?? ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    name_en: e.target.value,
                    name: e.target.value,
                  })
                }
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ឈ្មោះ (ភាសាខ្មែរ)
              </label>
              <input
                className="border border-gray-300 p-2.5 w-full rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="ឧ. អំពីយើង"
                value={formData.name_km ?? ''}
                onChange={(e) => setFormData({ ...formData, name_km: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ប្រភេទទំព័រ (Page Type)
              </label>
              <select
                className="border border-gray-300 p-2.5 w-full rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                value={formData.page_type || 'single_page'}
                onChange={(e) => setFormData({ ...formData, page_type: e.target.value })}
              >
                <option value="single_page">Single Page (ទំព័រទោល)</option>
                <option value="blog">Blog (អត្ថបទ)</option>
                <option value="discount">Discount (បញ្ចុះតម្លៃ)</option>
                <option value="contact">Contact Us (ទំនាក់ទំនង)</option>
                <option value="products">Products (ផលិតផល)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Parent Menu</label>
              <select
                className="border border-gray-300 p-2.5 w-full rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                value={
                  formData.parent_id !== null && formData.parent_id !== undefined
                    ? formData.parent_id
                    : ''
                }
                onChange={(e) => setFormData({ ...formData, parent_id: e.target.value })}
              >
                <option value="">-- គឺ Main Menu (មេ) --</option>
                {items
                  .filter((item) => String(item.id) !== String(formData.id))
                  .map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name_en || item.name} {isMain(item) ? '(Main Menu)' : '(Sub Menu)'}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">លំដាប់ (Order)</label>
              <input
                type="number"
                className="border border-gray-300 p-2.5 w-full rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="លេខលំដាប់ (ឧ. 1, 2, 3...)"
                value={formData.order}
                onChange={(e) => setFormData({ ...formData, order: e.target.value })}
              />
            </div>

            <div className="flex items-end">
              <button
                type="button"
                className={`w-full text-white font-medium px-4 py-2.5 rounded-lg transition-all shadow-sm ${
                  formData.id
                    ? 'bg-amber-600 hover:bg-amber-700'
                    : 'bg-blue-600 hover:bg-blue-700'
                }`}
                onClick={handleSave}
              >
                {formData.id ? 'កែប្រែ Menu' : 'បន្ថែម Menu ថ្មី'}
              </button>
            </div>
          </div>

          {/* តារាងបង្ហាញ Menu និង Sub Menu */}
          <div className="overflow-x-auto rounded-lg border border-gray-200">
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-100 text-gray-700 uppercase text-xs">
                <tr>
                  <th className="p-3 w-16 text-center">ល.រ</th>
                  <th className="p-3">ឈ្មោះ (EN / KH)</th>
                  <th className="p-3">Link</th>
                  <th className="p-3">ប្រភេទ</th>
                  <th className="p-3 text-right">សកម្មភាព</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 text-sm">
                {(() => {
                  let index = 1;
                  return mainMenus.map((menu) => {
                    const subMenus = getSubMenus(menu.id);
                    const currentIndex = index++;

                    return (
                      <React.Fragment key={menu.id}>
                        <tr className="bg-blue-50/40 hover:bg-blue-50 transition-colors font-semibold">
                          <td className="p-3 text-gray-500 w-16 text-center">{currentIndex}</td>
                          <td className="p-3 text-gray-900">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span>📁 {menu.name_en || menu.name}</span>
                              {menu.name_km && (
                                <span className="text-xs text-blue-700 font-normal">
                                  ({menu.name_km})
                                </span>
                              )}
                              <span className="text-xs text-gray-400 font-normal">
                                (Order: {menu.order})
                              </span>
                            </div>
                          </td>
                          <td className="p-3 text-gray-500 font-normal">{menu.link}</td>
                          <td className="p-3 text-blue-600 text-xs">Main Menu</td>
                          <td className="p-3 text-right space-x-3">
                            <button
                              type="button"
                              onClick={() =>
                                setFormData({
                                  id: menu.id,
                                  name: menu.name || '',
                                  name_en: menu.name_en || menu.name || '',
                                  name_km: menu.name_km || '',
                                  page_type: menu.page_type || 'single_page',
                                  parent_id:
                                    menu.parent_id !== null && menu.parent_id !== undefined
                                      ? menu.parent_id
                                      : '',
                                  order:
                                    menu.order !== undefined && menu.order !== null
                                      ? menu.order
                                      : 0,
                                })
                              }
                              className="text-blue-600 hover:underline font-semibold"
                            >
                              កែប្រែ
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(menu.id)}
                              className="text-red-600 hover:underline font-semibold"
                            >
                              លុប
                            </button>
                          </td>
                        </tr>

                        {subMenus.map((sub, subIdx) => (
                          <tr key={sub.id} className="hover:bg-gray-50 transition-colors">
                            <td className="p-3 text-gray-400 text-center text-xs">
                              {currentIndex}.{subIdx + 1}
                            </td>
                            <td className="p-3 text-gray-700 pl-8">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span>└─ 📄 {sub.name_en || sub.name}</span>
                                {sub.name_km && (
                                  <span className="text-xs text-emerald-700">({sub.name_km})</span>
                                )}
                                <span className="text-xs text-gray-400 font-normal">
                                  (Order: {sub.order})
                                </span>
                              </div>
                            </td>
                            <td className="p-3 text-gray-400 text-xs">{sub.link}</td>
                            <td className="p-3 text-emerald-600 text-xs">Sub Menu</td>
                            <td className="p-3 text-right space-x-3">
                              <button
                                type="button"
                                onClick={() =>
                                  setFormData({
                                    id: sub.id,
                                    name: sub.name || '',
                                    name_en: sub.name_en || sub.name || '',
                                    name_km: sub.name_km || '',
                                    page_type: sub.page_type || 'single_page',
                                    parent_id:
                                      sub.parent_id !== null && sub.parent_id !== undefined
                                        ? sub.parent_id
                                        : '',
                                    order:
                                      sub.order !== undefined && sub.order !== null
                                        ? sub.order
                                        : 0,
                                  })
                                }
                                className="text-blue-600 hover:underline font-semibold"
                              >
                                កែប្រែ
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(sub.id)}
                                className="text-red-600 hover:underline font-semibold"
                              >
                                លុប
                              </button>
                            </td>
                          </tr>
                        ))}
                      </React.Fragment>
                    );
                  });
                })()}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};

export default AdminPanel;