import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api'
});

// ភ្ជាប់ Token ទៅគ្រប់ request ដោយស្វ័យប្រវត្តិ (ប្រសិនបើ backend ត្រូវការ)
API.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// សម្រាប់ Navbar
export const getNavItems = () => API.get('/nav');
export const createNavItem = (data) => API.post('/nav', data);
export const updateNavItem = (id, data) => API.put(`/nav/${id}`, data);
export const deleteNavItem = (id) => API.delete(`/nav/${id}`);

// សម្រាប់ Banners
export const getBanners = () => API.get('/banners');
export const uploadBanner = (data) => API.post('/banners/upload', data);
export const updateBanner = (id, data) => API.put(`/banners/${id}`, data);
export const deleteBanner = (id) => API.delete(`/banners/${id}`);
export const getSliderBanners = () => API.get('/banners/slider');

// --- 3. API សម្រាប់ Categories ---
export const getCategories = () => API.get('/categories');
export const createCategory = (data) => API.post('/categories', data);
export const updateCategory = (id, data) => API.put(`/categories/${id}`, data);
export const deleteCategory = (id) => API.delete(`/categories/${id}`);

// --- 4. API សម្រាប់ Products ---
export const getProducts = () => API.get('/products');
export const getProductById = (id) => API.get(`/products/${id}`);
export const createProduct = (data) => API.post('/products', data);
export const updateProduct = (id, data) => API.put(`/products/${id}`, data);
export const deleteProduct = (id) => API.delete(`/products/${id}`);

// --- 5. API សម្រាប់ Page Contents ---
export const getPageContentByMenuId = (menuId) => API.get(`/page-contents/${menuId}`);
export const savePageContent = (data) => API.post('/page-contents/save', data, {
  headers: { 'Content-Type': 'multipart/form-data' }
});

// --- 6. API សម្រាប់ Visitor Counter ---
export const getVisitorCount = () => API.get('/visitors');

// --- 7. API សម្រាប់ Filters (តំរងចម្រោះទឹក) ---
export const getFilters = () => API.get('/filters');
export const getFilterById = (id) => API.get(`/filters/${id}`);
export const createFilter = (data) => API.post('/filters', data);
export const updateFilter = (id, data) => API.put(`/filters/${id}`, data);
export const deleteFilter = (id) => API.delete(`/filters/${id}`);