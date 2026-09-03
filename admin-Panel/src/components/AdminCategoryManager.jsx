import React, { useState, useEffect } from 'react';
import * as api from '../services/api'; // ត្រូវប្រាកដថា Path ទៅកាន់ api.js ត្រឹមត្រូវ
import { FaEdit, FaTrash, FaPlus, FaTimes } from 'react-icons/fa';

const AdminCategoryManager = () => {
  const [categories, setCategories] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ id: null, name: '', icon_class: '' });

  // ទាញយកទិន្នន័យពេល Load ទំព័រ
  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await api.getCategories();
      setCategories(res.data);
    } catch (err) {
      console.error("កំហុសក្នុងការទាញយកទិន្នន័យ:", err);
    }
  };

  // រក្សាទុក (Add ឬ Update)
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (formData.id) {
        await api.updateCategory(formData.id, formData);
      } else {
        await api.createCategory(formData);
      }
      setShowModal(false);
      fetchCategories(); // Refresh បញ្ជីបន្ទាប់ពី Save
    } catch (err) {
      console.error("កំហុសក្នុងការរក្សាទុក:", err);
    }
  };

  // លុប
  const handleDelete = async (id) => {
    if (window.confirm("តើអ្នកប្រាកដជាចង់លុប Category នេះមែនទេ?")) {
      try {
        await api.deleteCategory(id);
        fetchCategories();
      } catch (err) {
        console.error("កំហុសក្នុងការលុប:", err);
      }
    }
  };

  return (
    <div className="p-6 bg-white rounded-2xl shadow-sm border border-gray-100">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-xl font-bold text-gray-800">Category Management</h1>
        <button 
          onClick={() => { setFormData({ id: null, name: '', icon_class: '' }); setShowModal(true); }} 
          className="bg-[#005191] text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-800 transition"
        >
          <FaPlus /> Add New
        </button>
      </div>

      {/* តារាងបង្ហាញទិន្នន័យ */}
      <table className="w-full text-left">
        <thead className="bg-gray-50 border-b">
          <tr>
            <th className="p-4">Name</th>
            <th className="p-4">Icon Class</th>
            <th className="p-4 text-center">Actions</th>
          </tr>
        </thead>
        <tbody>
          {categories.length > 0 ? (
            categories.map((cat) => (
              <tr key={cat.id} className="border-b hover:bg-gray-50">
                <td className="p-4">{cat.name}</td>
                <td className="p-4 text-blue-600 font-mono text-sm">{cat.icon_class}</td>
                <td className="p-4 flex justify-center gap-3">
                  <button onClick={() => { setFormData(cat); setShowModal(true); }} className="text-yellow-600 hover:text-yellow-700"><FaEdit /></button>
                  <button onClick={() => handleDelete(cat.id)} className="text-red-600 hover:text-red-700"><FaTrash /></button>
                </td>
              </tr>
            ))
          ) : (
            <tr><td colSpan="3" className="p-4 text-center text-gray-500">មិនមានទិន្នន័យ</td></tr>
          )}
        </tbody>
      </table>

      {/* Modal បន្ថែម/កែសម្រួល */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-2xl w-96">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold">{formData.id ? "Edit Category" : "Add Category"}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-500"><FaTimes /></button>
            </div>
            <input className="w-full border p-2 mb-3 rounded" placeholder="Category Name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
            <input className="w-full border p-2 mb-4 rounded" placeholder="Icon Class (e.g. FaFilter)" value={formData.icon_class} onChange={e => setFormData({...formData, icon_class: e.target.value})} required />
            <button type="submit" className="w-full bg-[#005191] text-white py-2 rounded hover:bg-blue-800 transition">Save Category</button>
          </form>
        </div>
      )}
    </div>
  );
};

export default AdminCategoryManager;