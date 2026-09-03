import React, { useState, useEffect } from 'react';
import axios from 'axios';

const DynamicPageManagement = () => {
  const [menus, setMenus] = useState([]);
  const [contents, setContents] = useState([]); // សម្រាប់ស្តុកបញ្ជី List ទាំងអស់
  const [formData, setFormData] = useState({
    menu_id: '',
    title: '',
    subtitle: '',
    description: '',
    image: null
  });
  const [previewImage, setPreviewImage] = useState('');
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false); // សម្គាល់ការកែប្រែ ឬបង្កើតថ្មី

  // ហៅទិន្នន័យ Menu និង Page Contents មកបង្ហាញពេលចាប់ផ្ដើម
  useEffect(() => {
    fetchMenus();
    fetchAllContents();
  }, []);

  const fetchMenus = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/nav');
      setMenus(res.data);
      if (res.data.length > 0) {
        setFormData(prev => ({ ...prev, menu_id: res.data[0].id }));
      }
    } catch (err) {
      console.error("Error fetching menus:", err);
    }
  };

  const fetchAllContents = async () => {
    try {
      // สมมุติว่าคุณมี API ดึงข้อมูล Content ทั้งหมด หรือดึงตาม loop เมนู
      // หรือถ้าใช้แบบเดิม สามารถดึงข้อมูลมารวมกันแสดงผลได้
      // ตัวอย่างการดึงข้อมูลตามเมนูที่มีอยู่
      const resMenu = await axios.get('http://localhost:5000/api/nav');
      const allData = [];
      for (let menu of resMenu.data) {
        try {
          const resContent = await axios.get(`http://localhost:5000/api/page-contents/${menu.id}`);
          if (resContent.data && resContent.data.id) {
            allData.push({ ...resContent.data, menu_name: menu.name });
          }
        } catch (e) {
          // ข้ามถ้าไม่มีข้อมูล
        }
      }
      setContents(allData);
    } catch (err) {
      console.error("Error fetching all contents:", err);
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
    setLoading(true);

    const data = new FormData();
    data.append('menu_id', formData.menu_id);
    data.append('title', formData.title);
    data.append('subtitle', formData.subtitle);
    data.append('description', formData.description);
    if (formData.image instanceof File) {
      data.append('image', formData.image);
    } else if (typeof formData.image === 'string') {
      data.append('image', formData.image);
    }

    try {
      const res = await axios.post('http://localhost:5000/api/page-contents/save', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      alert(res.data.message || 'រក្សាទុកបានដោយជោគជ័យ!');
      fetchAllContents(); // ទាញយកបញ្ជី List មកបង្ហាញសារថ្មី
      setFormData({ menu_id: menus[0]?.id || '', title: '', subtitle: '', description: '', image: null });
      setPreviewImage('');
      setIsEditing(false);
    } catch (err) {
      console.error("Error saving content:", err);
      alert('មានបញ្ហាក្នុងការរក្សាទុកទិន្នន័យ!');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (item) => {
    setFormData({
      menu_id: item.menu_id,
      title: item.title,
      subtitle: item.subtitle,
      description: item.description,
      image: item.image
    });
    setPreviewImage(item.image ? `http://localhost:5000/uploads/${item.image}` : '');
    setIsEditing(true);
  };

  return (
    <div className="p-8 max-w-6xl mx-auto bg-white rounded-xl shadow-sm border border-gray-100 my-6 space-y-8">
      <h1 className="text-2xl font-bold text-gray-800">គ្រប់គ្រងព័ត៌មានទំព័រ (Dynamic Page Management)</h1>

      {/* Form បញ្ចូល និងកែប្រែទិន្នន័យ */}
      <form onSubmit={handleSubmit} className="space-y-6 bg-gray-50 p-6 rounded-xl border border-gray-200">
        <h2 className="text-lg font-semibold text-gray-700">{isEditing ? "កែប្រែព័ត៌មាន Menu" : "បន្ថែមព័ត៌មានថ្មី"}</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">ជ្រើសរើស Menu៖</label>
            <select
              name="menu_id"
              value={formData.menu_id}
              onChange={handleChange}
              className="w-full p-3 border border-gray-300 rounded-lg bg-white outline-none"
              required
            >
              {menus.map((menu) => (
                <option key={menu.id} value={menu.id}>
                  {menu.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ចំណងជើងធំ (Title)</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className="w-full p-3 border border-gray-300 rounded-lg bg-white outline-none"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ចំណងជើងរង (Subtitle)</label>
            <input
              type="text"
              name="subtitle"
              value={formData.subtitle}
              onChange={handleChange}
              className="w-full p-3 border border-gray-300 rounded-lg bg-white outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">រូបភាពតំណាង (Image)</label>
            <input
              type="file"
              onChange={handleFileChange}
              className="w-full p-2 border border-gray-300 rounded-lg bg-white"
            />
            {previewImage && (
              <div className="mt-2">
                <img src={previewImage} alt="Preview" className="w-20 h-20 object-cover rounded-lg border" />
              </div>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">អត្ថបទពិស្តារ (Description)</label>
          <textarea
            name="description"
            rows="4"
            value={formData.description}
            onChange={handleChange}
            className="w-full p-3 border border-gray-300 rounded-lg bg-white outline-none"
            required
          />
        </div>

        <div className="flex gap-4">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-lg transition-all shadow-sm"
          >
            {loading ? "កំពុងរក្សាទុក..." : (isEditing ? "កែប្រែទិន្នន័យ" : "រក្សាទុកទិន្នន័យថ្មី")}
          </button>
          {isEditing && (
            <button
              type="button"
              onClick={() => {
                setIsEditing(false);
                setFormData({ menu_id: menus[0]?.id || '', title: '', subtitle: '', description: '', image: null });
                setPreviewImage('');
              }}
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
                <th className="p-3">ចំណងជើង (Title)</th>
                <th className="p-3">សកម្មភាព</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 text-sm">
              {contents.length > 0 ? (
                contents.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="p-3">
                      {item.image ? (
                        <img src={`http://localhost:5000/uploads/${item.image}`} alt="" className="w-12 h-12 object-cover rounded-md" />
                      ) : (
                        <span className="text-gray-400">គ្មានរូប</span>
                      )}
                    </td>
                    <td className="p-3 font-medium text-blue-600">{item.menu_name || 'Menu'}</td>
                    <td className="p-3 text-gray-800 font-semibold">{item.title}</td>
                    <td className="p-3">
                      <button
                        onClick={() => handleEdit(item)}
                        className="bg-amber-500 hover:bg-amber-600 text-white px-4 py-1.5 rounded-lg text-xs font-medium"
                      >
                        កែប្រែ
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="p-6 text-center text-gray-500">មិនទាន់មានទិន្នន័យបង្ហាញនៅឡើយទេ</td>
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