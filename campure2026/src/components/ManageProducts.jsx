import React, { useState, useEffect } from 'react';
import axios from 'axios';

const ManageProducts = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({
    category_id: '',
    name: '',
    price: '',
    description: '',
    image: null
  });
  const [previewImage, setPreviewImage] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);

  useEffect(() => {
    fetchCategories();
    fetchProducts();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/categories');
      setCategories(res.data);
      if (res.data.length > 0) {
        setFormData(prev => ({ ...prev, category_id: res.data[0].id }));
      }
    } catch (err) {
      console.error("Error fetching categories:", err);
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/products');
      setProducts(res.data);
    } catch (err) {
      console.error("Error fetching products:", err);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({ ...formData, image: file });
      setPreviewImage(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    data.append('category_id', formData.category_id);
    data.append('name', formData.name);
    data.append('price', formData.price);
    data.append('description', formData.description);
    if (formData.image instanceof File) {
      data.append('image', formData.image);
    }

    try {
      if (isEditing) {
        await axios.put(`http://localhost:5000/api/products/${editId}`, data);
        alert('កែប្រែផលិតផលបានជោគជ័យ!');
      } else {
        await axios.post('http://localhost:5000/api/products', data);
        alert('បន្ថែមផលិតផលថ្មីបានជោគជ័យ!');
      }
      setFormData({ category_id: categories[0]?.id || '', name: '', price: '', description: '', image: null });
      setPreviewImage('');
      setIsEditing(false);
      setEditId(null);
      fetchProducts();
    } catch (err) {
      console.error("Error saving product:", err);
      alert('មានបញ្ហាក្នុងការរក្សាទុក!');
    }
  };

  const handleEdit = (product) => {
    setIsEditing(true);
    setEditId(product.id);
    setFormData({
      category_id: product.category_id,
      name: product.name,
      price: product.price,
      description: product.description,
      image: product.image
    });
    setPreviewImage(product.image ? `http://localhost:5000/uploads/${product.image}` : '');
  };

  const handleDelete = async (id) => {
    if (window.confirm('តើអ្នកពិតជាចង់លុបផលិតផលនេះមែនទេ?')) {
      try {
        await axios.delete(`http://localhost:5000/api/products/${id}`);
        fetchProducts();
      } catch (err) {
        console.error("Error deleting product:", err);
      }
    }
  };

  return (
    <div className="p-8 max-w-5xl mx-auto bg-white rounded-xl shadow-sm border border-gray-100 my-6 space-y-8">
      <h1 className="text-2xl font-bold text-gray-800">គ្រប់គ្រងផលិតផល (Product Management)</h1>

      {/* Form បញ្ចូល/កែប្រែ */}
      <form onSubmit={handleSubmit} className="space-y-4 bg-gray-50 p-6 rounded-xl border border-gray-200">
        <h2 className="text-lg font-semibold text-gray-700">{isEditing ? "កែប្រែផលិតផល" : "បន្ថែមផលិតផលថ្មី"}</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ប្រភេទ (Category):</label>
            <select name="category_id" value={formData.category_id} onChange={handleChange} className="w-full p-2.5 border rounded-lg bg-white" required>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ឈ្មោះផលិតផល:</label>
            <input type="text" name="name" value={formData.name} onChange={handleChange} className="w-full p-2.5 border rounded-lg bg-white" required />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">តម្លៃ ($):</label>
            <input type="number" name="price" value={formData.price} onChange={handleChange} className="w-full p-2.5 border rounded-lg bg-white" required />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">រូបភាព:</label>
            <input type="file" onChange={handleFileChange} className="w-full p-1.5 border rounded-lg bg-white" />
            {previewImage && <img src={previewImage} alt="Preview" className="w-16 h-16 object-cover mt-2 rounded border" />}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">បរិយាយ:</label>
          <textarea name="description" rows="3" value={formData.description} onChange={handleChange} className="w-full p-2.5 border rounded-lg bg-white" />
        </div>

        <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg">
          {isEditing ? "រក្សាទុកការកែប្រែ" : "បន្ថែមផលិតផល"}
        </button>
      </form>

      {/* បញ្ជីផលិតផល */}
      <table className="w-full border-collapse border border-gray-200 text-sm">
        <thead>
          <tr className="bg-gray-100 text-left">
            <th className="p-3 border">រូបភាព</th>
            <th className="p-3 border">ឈ្មោះផលិតផល</th>
            <th className="p-3 border">តម្លៃ</th>
            <th className="p-3 border">សកម្មភាព</th>
          </tr>
        </thead>
        <tbody>
          {products.map(item => (
            <tr key={item.id} className="hover:bg-gray-50">
              <td className="p-3 border">
                {item.image ? <img src={`http://localhost:5000/uploads/${item.image}`} className="w-10 h-10 object-cover rounded" alt="" /> : 'គ្មាន'}
              </td>
              <td className="p-3 border font-semibold">{item.name}</td>
              <td className="p-3 border text-green-600">${item.price}</td>
              <td className="p-3 border space-x-2">
                <button onClick={() => handleEdit(item)} className="bg-amber-500 text-white px-3 py-1 rounded text-xs">កែប្រែ</button>
                <button onClick={() => handleDelete(item.id)} className="bg-red-500 text-white px-3 py-1 rounded text-xs">លុប</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ManageProducts;