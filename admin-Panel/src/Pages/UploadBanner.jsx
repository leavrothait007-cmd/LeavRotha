import React, { useState, useEffect, useRef } from 'react';
import * as api from "../services/api";

const BannerManager = () => {
  // --- STATE សម្រាប់ Banner ធម្មតា ---
  const [banners, setBanners] = useState([]);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [title, setTitle] = useState('');
  const [link, setLink] = useState('');
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);

  // --- STATE សម្រាប់ Slider Banner ---
  const [sliderBanners, setSliderBanners] = useState([]);
  const [sFile, setSFile] = useState(null);
  const [sPreview, setSPreview] = useState(null);
  const [sTitle, setSTitle] = useState('');
  const [sLink, setSLink] = useState('');
  const [sEditId, setSEditId] = useState(null);
  const [sLoading, setSLoading] = useState(false);

  const fetchData = async () => {
    try {
      const { data: bData } = await api.getBanners();
      setBanners(bData);
      const { data: sData } = await api.getSliderBanners();
      setSliderBanners(sData);
    } catch (err) { console.error("Error fetching data:", err); }
  };

  useEffect(() => { fetchData(); }, []);

  // --- Handlers Banner ---
  const handleBannerSubmit = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      if (editId) {
        await api.updateBanner(editId, { title, link });
      } else {
        if (!file) return alert("សូមជ្រើសរើសរូបភាព!");
        const fd = new FormData();
        fd.append('image', file); fd.append('title', title); fd.append('link', link);
        await api.uploadBanner(fd);
      }
      fetchData(); setTitle(''); setLink(''); setFile(null); setPreview(null); setEditId(null);
    } catch (err) { alert("មានបញ្ហា!"); } finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("លុប Banner នេះ?")) return;
    await api.deleteBanner(id);
    fetchData();
  };

  // --- Handlers Slider ---
  const handleSliderSubmit = async (e) => {
    e.preventDefault(); setSLoading(true);
    try {
      if (sEditId) {
        await api.updateSliderBanner(sEditId, { title: sTitle, link: sLink });
      } else {
        if (!sFile) return alert("សូមជ្រើសរើសរូបភាព!");
        const fd = new FormData();
        fd.append('image', sFile); fd.append('title', sTitle); fd.append('link', sLink);
        await api.uploadSliderBanner(fd);
      }
      fetchData(); setSTitle(''); setSLink(''); setSFile(null); setSPreview(null); setSEditId(null);
    } catch (err) { alert("មានបញ្ហា!"); } finally { setSLoading(false); }
  };

  const handleSliderDelete = async (id) => {
    if (!window.confirm("តើអ្នកប្រាកដថាចង់លុប Slider នេះមែនទេ?")) return;
    await api.deleteSliderBanner(id);
    fetchData();
  };

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-10">
      {/* Grid container ដើម្បីដាក់ Form ទាំងពីរទទឹមគ្នា */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* SECTION 1: Banner ធម្មតា */}
        <div className="bg-blue-50 p-6 rounded-xl border border-blue-200">
          <h2 className="text-xl font-bold mb-4">{editId ? "កែសម្រួល Banner" : "Upload Banner ថ្មី"}</h2>
          <form onSubmit={handleBannerSubmit} className="space-y-4">
            <input className="w-full border p-2 rounded" placeholder="ចំណងជើង" value={title} onChange={e => setTitle(e.target.value)} required />
            <input className="w-full border p-2 rounded" placeholder="លីង" value={link} onChange={e => setLink(e.target.value)} />
            {preview && <img src={preview} className="h-24 object-cover rounded" />}
            {!editId && <input type="file" onChange={e => { setFile(e.target.files[0]); setPreview(URL.createObjectURL(e.target.files[0])); }} className="w-full" />}
            <button className="w-full bg-blue-600 text-white p-2 rounded">{loading ? "កំពុងដំណើរការ..." : "រក្សាទុក Banner"}</button>
          </form>

          <div className="grid grid-cols-2 gap-4 mt-6">
            {banners.map(b => (
              <div key={b.id} className="border p-2 rounded bg-white shadow-sm">
                <img src={`http://localhost:5000/uploads/${b.image_path}`} className="h-20 w-full object-cover" />
                <div className="flex gap-2 mt-2">
                  <button onClick={() => { setEditId(b.id); setTitle(b.title); setLink(b.link); }} className="bg-yellow-500 text-white p-1 text-xs w-full">កែ</button>
                  <button onClick={() => handleDelete(b.id)} className="bg-red-500 text-white p-1 text-xs w-full">លុប</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* SECTION 2: Slider Homepage */}
        <div className="bg-green-50 p-6 rounded-xl border border-green-200">
          <h2 className="text-xl font-bold mb-4">{sEditId ? "កែសម្រួល Slider" : "Upload Slider"}</h2>
          <form onSubmit={handleSliderSubmit} className="space-y-4">
            <input className="w-full border p-2 rounded" placeholder="ចំណងជើង Slider" value={sTitle} onChange={e => setSTitle(e.target.value)} required />
            <input className="w-full border p-2 rounded" placeholder="លីង Slider" value={sLink} onChange={e => setSLink(e.target.value)} />
            {sPreview && <img src={sPreview} className="h-24 object-cover rounded" />}
            {!sEditId && <input type="file" onChange={e => { setSFile(e.target.files[0]); setSPreview(URL.createObjectURL(e.target.files[0])); }} className="w-full" />}
            <button className="w-full bg-green-600 text-white p-2 rounded">{sLoading ? "កំពុងដំណើរការ..." : "រក្សាទុក Slider"}</button>
          </form>

          <div className="grid grid-cols-2 gap-4 mt-6">
            {sliderBanners.map(s => (
              <div key={s.id} className="border p-2 rounded bg-white shadow-sm">
                <img src={`http://localhost:5000/uploads/${s.image_path}`} className="h-20 w-full object-cover" />
                <p className="text-xs font-semibold mt-2 truncate">{s.title}</p>
                <div className="flex gap-2 mt-2">
                  <button onClick={() => { setSEditId(s.id); setSTitle(s.title); setSLink(s.link); }} className="bg-yellow-500 text-white p-1 text-xs w-full">កែ</button>
                  <button onClick={() => handleSliderDelete(s.id)} className="bg-red-500 text-white p-1 text-xs w-full">លុប</button>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

export default BannerManager;