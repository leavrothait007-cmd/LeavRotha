import { useState, useEffect } from 'react';
import React from 'react';
import { 
  getNavItems, createNavItem, updateNavItem, deleteNavItem, 
  getProducts, createProduct, updateProduct, deleteProduct,
  getCategories 
} from "../services/api.js";
import UploadBanner from '../pages/UploadBanner'; 
import axios from 'axios';

const AdminPanel = () => {
  const [items, setItems] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  
  // State សម្រាប់ Navbar
  const [formData, setFormData] = useState({ id: null, name: '', parent_id: '', order: 0 });
  
  // State សម្រាប់ Product (បានបន្ថែម full_description, specifications, warranty_info)
  const [prodData, setProdData] = useState({ 
    id: null, 
    name: '', 
    description: '', 
    category: '', 
    full_description: '', 
    specifications: '', 
    warranty_info: '' 
  });
  const [selectedFile, setSelectedFile] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const resNav = await getNavItems();
      const resProd = await getProducts();
      const resCat = await getCategories();
      
      const sortedNav = resNav.data.sort((a, b) => (a.order || 0) - (b.order || 0));
      
      setItems(sortedNav);
      setProducts(resProd.data);
      setCategories(resCat.data);
    } catch (error) {
      console.error("Error loading data:", error);
    }
  };

  // --- មុខងារសម្រាប់ Navbar (Main Menu & Sub Menu) ---
  const handleSave = async () => {
    if (!formData.name) return alert("Please enter a menu name!");
    try {
      const payload = { 
        name: formData.name.trim(), 
        link: '/' + formData.name.trim().toLowerCase().replace(/\s+/g, '-'),
        order: Number(formData.order) || 0,
        parent_id: (formData.parent_id === '' || formData.parent_id === null || formData.parent_id === undefined || formData.parent_id === 'null') ? null : Number(formData.parent_id)
      };

      if (formData.id) {
        await updateNavItem(formData.id, payload);
        alert("Menu updated successfully!");
      } else {
        await createNavItem(payload);
        alert("Menu created successfully!");
      }
      
      setFormData({ id: null, name: '', parent_id: '', order: 0 });
      loadData();
    } catch (error) {
      console.error("Error saving menu data:", error);
      alert("Failed to save menu. Please check your backend.");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this menu?")) {
      try {
        await deleteNavItem(id);
        loadData();
      } catch (error) {
        console.error("Error deleting menu:", error);
      }
    }
  };

  // --- មុខងារសម្រាប់ Product ---
  const handleSaveProduct = async () => {
    if (!prodData.name) return alert("សូមបំពេញឈ្មោះផលិតផល");

    const formDataProd = new FormData();
    formDataProd.append('name', prodData.name);
    formDataProd.append('description', prodData.description);
    formDataProd.append('category', prodData.category);
    formDataProd.append('full_description', prodData.full_description || '');
    formDataProd.append('specifications', prodData.specifications || '');
    formDataProd.append('warranty_info', prodData.warranty_info || '');
    
    if (selectedFile) formDataProd.append('image', selectedFile);

    try {
      if (prodData.id) {
        await updateProduct(prodData.id, formDataProd);
      } else {
        await createProduct(formDataProd);
      }

      setProdData({ id: null, name: '', description: '', category: '', full_description: '', specifications: '', warranty_info: '' });
      setSelectedFile(null);
      loadData();
      alert("រក្សាទុកផលិតផលជោគជ័យ!");
    } catch (error) {
      console.error("Error saving product:", error.response?.status, error.response?.data);
      alert(error.response?.data?.message || "មានបញ្ហាក្នុងការរក្សាទុកផលិតផល");
    }
  };

  const handleDeleteProduct = async (id) => {
    if (window.confirm("តើអ្នកប្រាកដថាចង់លុបផលិតផលនេះមែនទេ?")) {
      try {
        await deleteProduct(id);
        loadData();
      } catch (error) {
        console.error("Error deleting product:", error);
      }
    }
  };

  const isMain = (item) => !item.parent_id || item.parent_id === '' || item.parent_id === 0 || Number(item.parent_id) === 0;

  const mainMenus = items.filter(item => isMain(item) && String(item.id) !== String(item.parent_id)).sort((a, b) => (a.order || 0) - (b.order || 0));
  
  const getSubMenus = (parentId) => items.filter(item => String(item.parent_id) === String(parentId) && String(item.id) !== String(parentId)).sort((a, b) => (a.order || 0) - (b.order || 0));

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-10 bg-gray-50 min-h-screen">
      
      {/* Header Title */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1>
          <p className="text-sm text-gray-500">គ្រប់គ្រងប្រព័ន្ធរដ្ឋបាល និងមាតិកាវេបសាយ</p>
        </div>
      </div>

      {/* ផ្នែកគ្រប់គ្រង Navbar */}
      <section className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <div className="flex justify-between items-center mb-4 pb-2 border-b">
          <h2 className="text-xl font-bold text-gray-800">គ្រប់គ្រង Navbar Menu & Sub Menu</h2>
          {formData.id && (
            <button 
              onClick={() => setFormData({ id: null, name: '', parent_id: '', order: 0 })} 
              className="text-sm text-red-500 hover:underline font-medium"
            >
              បោះបង់ការកែប្រែ (ត្រឡប់បង្កើតថ្មី)
            </button>
          )}
        </div>
        
        {/* Form បញ្ចូល និងកែប្រែ Menu */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ឈ្មោះ Menu / Sub Menu</label>
            <input 
              className="border border-gray-300 p-2.5 w-full rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
              placeholder="បញ្ចូលឈ្មោះ..." 
              value={formData.name} 
              onChange={(e) => setFormData({...formData, name: e.target.value})} 
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ជ្រើសរើស Parent Menu</label>
            <select 
              className="border border-gray-300 p-2.5 w-full rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white" 
              value={formData.parent_id !== null && formData.parent_id !== undefined ? formData.parent_id : ''} 
              onChange={(e) => setFormData({...formData, parent_id: e.target.value})}
            >
              <option value="">-- គឺ Main Menu (មេ) --</option>
              {items
                .filter(item => String(item.id) !== String(formData.id))
                .map(item => (
                  <option key={item.id} value={item.id}>
                    {item.name} {isMain(item) ? '(Main Menu)' : '(Sub Menu)'}
                  </option>
                ))
              }
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">លំដាប់ (Order)</label>
            <input 
              type="number"
              className="border border-gray-300 p-2.5 w-full rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
              placeholder="លេខលំដាប់ (ឧ. 1, 2, 3...)" 
              value={formData.order} 
              onChange={(e) => setFormData({...formData, order: e.target.value})} 
            />
          </div>
          <div className="flex items-end">
            <button 
              className={`w-full text-white font-medium px-4 py-2.5 rounded-lg transition-all shadow-sm ${formData.id ? 'bg-amber-600 hover:bg-amber-700' : 'bg-blue-600 hover:bg-blue-700'}`} 
              onClick={handleSave}
            >
              {formData.id ? "កែប្រែ Menu" : "បន្ថែម Menu ថ្មី"}
            </button>
          </div>
        </div>

        {/* តារាងបង្ហាញ Menu និង Sub Menu */}
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-100 text-gray-700 uppercase text-xs">
              <tr>
                <th className="p-3 w-16 text-center">ល.រ</th>
                <th className="p-3">ឈ្មោះ Menu / Sub Menu</th>
                <th className="p-3">Link</th>
                <th className="p-3">ប្រភេទ</th>
                <th className="p-3 text-right">សកម្មភាព</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 text-sm">
              {(() => {
                let index = 1;
                return mainMenus.map(menu => {
                  const subMenus = getSubMenus(menu.id);
                  const currentIndex = index++;
                  
                  return (
                    <React.Fragment key={menu.id}>
                      <tr className="bg-blue-50/40 hover:bg-blue-50 transition-colors font-semibold">
                        <td className="p-3 text-gray-500 w-16 text-center">{currentIndex}</td>
                        <td className="p-3 text-gray-900 flex items-center gap-2">
                          📁 {menu.name} <span className="text-xs text-gray-400 font-normal">(Order: {menu.order})</span>
                        </td>
                        <td className="p-3 text-gray-500 font-normal">{menu.link}</td>
                        <td className="p-3 text-blue-600 text-xs">Main Menu</td>
                        <td className="p-3 text-right space-x-3">
                          <button 
                            onClick={() => setFormData({
                              id: menu.id,
                              name: menu.name || '',
                              parent_id: menu.parent_id !== null && menu.parent_id !== undefined ? menu.parent_id : '',
                              order: menu.order !== undefined && menu.order !== null ? menu.order : 0
                            })} 
                            className="text-blue-600 hover:underline font-semibold"
                          >
                            កែប្រែ
                          </button>
                          <button onClick={() => handleDelete(menu.id)} className="text-red-600 hover:underline font-semibold">លុប</button>
                        </td>
                      </tr>
                      
                      {subMenus.map((sub, subIdx) => (
                        <tr key={sub.id} className="hover:bg-gray-50 transition-colors">
                          <td className="p-3 text-gray-400 text-center text-xs">{currentIndex}.{subIdx + 1}</td>
                          <td className="p-3 text-gray-700 pl-8 flex items-center gap-2">
                            └─ 📄 {sub.name} <span className="text-xs text-gray-400 font-normal">(Order: {sub.order})</span>
                          </td>
                          <td className="p-3 text-gray-400 text-xs">{sub.link}</td>
                          <td className="p-3 text-emerald-600 text-xs">Sub Menu</td>
                          <td className="p-3 text-right space-x-3">
                            <button 
                              onClick={() => setFormData({
                                id: sub.id,
                                name: sub.name || '',
                                parent_id: sub.parent_id !== null && sub.parent_id !== undefined ? sub.parent_id : '',
                                order: sub.order !== undefined && sub.order !== null ? sub.order : 0
                              })} 
                              className="text-blue-600 hover:underline font-semibold"
                            >
                              កែប្រែ
                            </button>
                            <button onClick={() => handleDelete(sub.id)} className="text-red-600 hover:underline font-semibold">លុប</button>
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

      {/* ផ្នែកគ្រប់គ្រងផលិតផល និង Product Detail */}
      <section className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <div className="flex justify-between items-center mb-4 pb-2 border-b">
          <h2 className="text-xl font-bold text-gray-800">គ្រប់គ្រងផលិតផល និងព័ត៌មានលម្អិត (Products)</h2>
          {prodData.id && (
            <button 
              onClick={() => { setProdData({ id: null, name: '', description: '', category: '', full_description: '', specifications: '', warranty_info: '' }); setSelectedFile(null); }} 
              className="text-sm text-red-500 hover:underline font-medium"
            >
              បោះបង់ការកែប្រែផលិតផល
            </button>
          )}
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ឈ្មោះផលិតផល</label>
            <input 
              className="border border-gray-300 p-2.5 w-full rounded-lg focus:ring-2 focus:ring-green-500 outline-none" 
              placeholder="ឈ្មោះផលិតផល..." 
              value={prodData.name} 
              onChange={e => setProdData({...prodData, name: e.target.value})} 
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select 
              className="border border-gray-300 p-2.5 w-full rounded-lg focus:ring-2 focus:ring-green-500 outline-none bg-white" 
              value={prodData.category} 
              onChange={e => setProdData({...prodData, category: e.target.value})}
            >
              <option value="">-- ជ្រើសរើស Category --</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.name}>{cat.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ការពិពណ៌នាខ្លី (Short Description)</label>
            <input 
              className="border border-gray-300 p-2.5 w-full rounded-lg focus:ring-2 focus:ring-green-500 outline-none" 
              placeholder="ពិពណ៌នាខ្លីៗ..." 
              value={prodData.description} 
              onChange={e => setProdData({...prodData, description: e.target.value})} 
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ព័ត៌មានការធានា (Warranty Info)</label>
            <input 
              className="border border-gray-300 p-2.5 w-full rounded-lg focus:ring-2 focus:ring-green-500 outline-none" 
              placeholder="ឧ. ធានាផ្លូវការ ១ឆ្នាំ..." 
              value={prodData.warranty_info} 
              onChange={e => setProdData({...prodData, warranty_info: e.target.value})} 
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">អត្ថបទពិពណ៌នាលម្អិត (Full Description)</label>
            <textarea 
              className="border border-gray-300 p-2.5 w-full rounded-lg focus:ring-2 focus:ring-green-500 outline-none" 
              rows="3"
              placeholder="រៀបរាប់លម្អិតពីផលិតផល..." 
              value={prodData.full_description} 
              onChange={e => setProdData({...prodData, full_description: e.target.value})} 
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">លក្ខណៈបច្ចេកទេស (Specifications JSON)</label>
            <textarea 
              className="border border-gray-300 p-2.5 w-full rounded-lg focus:ring-2 focus:ring-green-500 outline-none font-mono text-sm" 
              rows="2"
              placeholder='{"ram": "8GB", "storage": "256GB"}' 
              value={prodData.specifications} 
              onChange={e => setProdData({...prodData, specifications: e.target.value})} 
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">រូបភាពផលិតផល</label>
            <input 
              type="file" 
              className="border border-gray-300 p-2 w-full rounded-lg bg-gray-50 text-sm file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100" 
              onChange={e => setSelectedFile(e.target.files[0])} 
            />
          </div>

          <div className="md:col-span-2">
            <button 
              className={`w-full text-white font-medium p-3 rounded-lg transition-all shadow-sm ${prodData.id ? 'bg-amber-600 hover:bg-amber-700' : 'bg-green-600 hover:bg-green-700'}`} 
              onClick={handleSaveProduct}
            >
              {prodData.id ? "កែប្រែផលិតផល" : "បន្ថែមផលិតផលថ្មី"}
            </button>
          </div>
        </div>

        {/* តារាងបង្ហាញបញ្ជីផលិតផល */}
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
              {products.map((p, index) => (
                <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                  <td className="p-3 text-gray-500 w-16 text-center font-medium">{index + 1}</td>
                  <td className="p-3">
                    {p.image_url ? (
                      <img 
                        src={`http://localhost:5000/uploads/${p.image_url}`} 
                        alt={p.name}
                        className="w-16 h-16 object-cover rounded-lg border"
                      />
                    ) : (
                      <div className="w-16 h-16 bg-gray-100 flex items-center justify-center rounded-lg border text-xs text-gray-400">
                        គ្មានរូប
                      </div>
                    )}
                  </td>
                  <td className="p-3 font-medium text-gray-900">{p.name}</td>
                  <td className="p-3 text-gray-600">{p.category || "N/A"}</td>
                  <td className="p-3 text-gray-500 truncate max-w-xs">{p.description}</td>
                  <td className="p-3 text-right space-x-3">
                    <button onClick={() => { setProdData(p); setSelectedFile(null); }} className="text-blue-600 hover:underline font-semibold">កែប្រែ</button>
                    <button onClick={() => handleDeleteProduct(p.id)} className="text-red-600 hover:underline font-semibold">លុប</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default AdminPanel;