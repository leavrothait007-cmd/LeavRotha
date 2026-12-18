import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api'
});

// ភ្ជាប់ Token ទៅគ្រប់ request ដោយស្វ័យប្រវត្តិ
API.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// --- API សម្រាប់ Navbar ---
export const getNavItems = () => API.get('/nav');
export const createNavItem = (data) => API.post('/nav', data);
export const updateNavItem = (id, data) => API.put(`/nav/${id}`, data);
export const deleteNavItem = (id) => API.delete(`/nav/${id}`);

// --- API សម្រាប់ Banners & Sliders ---
export const getBanners = () => API.get('/banners');
export const uploadBanner = (data) => API.post('/banners/upload', data);
export const updateBanner = (id, data) => API.put(`/banners/${id}`, data);
export const deleteBanner = (id) => API.delete(`/banners/${id}`);

export const getSliderBanners = () => API.get('/banners/slider');
export const uploadSliderBanner = (data) => API.post('/banners/upload-slider', data);
export const updateSliderBanner = (id, data) => API.put(`/banners/slider/${id}`, data);
export const deleteSliderBanner = (id) => API.delete(`/banners/slider/${id}`);

// --- API សម្រាប់ Categories ---
export const getCategories = () => API.get('/categories');
export const createCategory = (data) => API.post('/categories', data);
export const updateCategory = (id, data) => API.put(`/categories/${id}`, data);
export const deleteCategory = (id) => API.delete(`/categories/${id}`);

// --- API សម្រាប់ Products ---
export const getProducts = () => API.get('/products');
export const createProduct = (data) => API.post('/products', data);
export const updateProduct = (id, data) => API.put(`/products/${id}`, data);
export const deleteProduct = (id) => API.delete(`/products/${id}`);

// --- API សម្រាប់ Filters (តំរងចម្រោះទឹក) ---
export const getFilters = () => API.get('/filters');
export const getFilterById = (id) => API.get(`/filters/${id}`);
export const createFilter = (data) => API.post('/filters', data);
export const updateFilter = (id, data) => API.put(`/filters/${id}`, data);
export const deleteFilter = (id) => API.delete(`/filters/${id}`);

// --- API សម្រាប់ Master List / Customers ---
export const getCustomers = () => API.get('/customers');
export const createCustomer = (data) => API.post('/customers', data);
export const updateCustomer = (id, data) => API.put(`/customers/${id}`, data);
export const deleteCustomer = (id) => API.delete(`/customers/${id}`);

// --- API សម្រាប់គ្រប់គ្រងបុគ្គលិក វត្តមាន និងប្រាក់ខែ ---
export const getStaffs = () => API.get('/staffs-management/staffs');
export const createStaff = (data) => API.post('/staffs-management/staffs', data);
export const updateStaff = (id, data) => API.put(`/staffs-management/staffs/${id}`, data);
export const deleteStaff = (id) => API.delete(`/staffs-management/staffs/${id}`);

export const createAttendance = (data) => API.post('/staffs-management/attendances', data);
export const getPayrollReport = (month, year) => API.get(`/staffs-management/payroll/${month}/${year}`);

// --- API សម្រាប់គ្រប់គ្រងច្បាប់សម្រាកបុគ្គលិក (Staff Leaves) ---
export const getStaffLeaves = (month, year) => API.get(`/staffs-management/leaves/${month}/${year}`);
export const createStaffLeave = (data) => API.post('/staffs-management/leaves', data);
export const deleteStaffLeave = (id) => API.delete(`/staffs-management/leaves/${id}`);


// ===== បន្ថែមចុងឯកសារ API របស់អ្នក (ក្រោម Staff Leaves) =====

// --- API សម្រាប់ Stock (ម៉ាស៊ីន និងតម្រង) ---
export const getStockProducts = () => API.get('/stock/products');
// data ជា FormData (មានរូបភាព) — axios កំណត់ Content-Type ឲ្យដោយស្វ័យប្រវត្តិ
export const createStockProduct = (data) => API.post('/stock/products', data);
export const updateStockProduct = (id, data) => API.put(`/stock/products/${id}`, data);
export const deleteStockProduct = (id) => API.delete(`/stock/products/${id}`);

export const getStockMovements = (productId) =>
  API.get('/stock/movements', { params: productId ? { product_id: productId } : {} });
export const createStockMovement = (data) => API.post('/stock/movements', data);
export const updateStockMovement = (id, data) => API.put(`/stock/movements/${id}`, data);
export const deleteStockMovement = (id) => API.delete(`/stock/movements/${id}`);