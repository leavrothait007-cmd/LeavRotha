import React, { useState, useEffect } from 'react';
import axios from 'axios';
import * as Icons from 'react-icons/fa';

const AdminCategoryManager = () => {
  const [categories, setCategories] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ id: null, name: '', icon_class: 'FaFilter' });
  const iconOptions = Object.keys(Icons);

  useEffect(() => { fetchCategories(); }, []);

  const fetchCategories = async () => {
    const res = await axios.get('http://localhost:5000/api/categories');
    setCategories(res.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.id) {
      await axios.put(`http://localhost:5000/api/categories/${formData.id}`, formData);
    } else {
      await axios.post('http://localhost:5000/api/categories', formData);
    }
    setShowModal(false);
    fetchCategories();
  };

  const openEditModal = (cat) => {
    setFormData(cat);
    setShowModal(true);
  };

  return (
    <div className="p-6">
      <button onClick={() => { setFormData({ id: null, name: '', icon_class: 'FaFilter' }); setShowModal(true); }} className="bg-blue-600 text-white p-2 mb-4 rounded">Add New</button>

      {/* តារាងបង្ហាញ Category */}
      <table className="w-full bg-white shadow rounded-lg overflow-hidden">
        {categories.map(cat => (
          <tr key={cat.id} className="border-b">
            <td className="p-4">{cat.name}</td>
            <td className="p-4"><button onClick={() => openEditModal(cat)} className="text-yellow-600">Edit</button></td>
          </tr>
        ))}
      </table>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg w-96">
            <h2 className="font-bold mb-4">{formData.id ? "Edit Category" : "Add Category"}</h2>
            <input className="w-full border p-2 mb-2" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Name" />
            <select className="w-full border p-2 mb-4" value={formData.icon_class} onChange={e => setFormData({...formData, icon_class: e.target.value})}>
              {iconOptions.map(icon => <option key={icon} value={icon}>{icon}</option>)}
            </select>
            <div className="flex gap-2">
              <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">Save</button>
              <button type="button" onClick={() => setShowModal(false)} className="bg-gray-400 text-white px-4 py-2 rounded">Cancel</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default AdminCategoryManager;