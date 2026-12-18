import React, { useCallback, useEffect, useMemo, useState } from 'react';
// ⚠ កែផ្លូវ import ឲ្យត្រូវនឹងទីតាំងឯកសារ API របស់អ្នក (ឧ. '../api', '../services/api')
import {
  getStockProducts,
  createStockProduct,
  updateStockProduct,
  deleteStockProduct,
  getStockMovements,
  createStockMovement,
  updateStockMovement,
  deleteStockMovement,
} from '../services/api';

// ===== ការកំណត់ =====
const UPLOADS = 'http://localhost:5000/uploads';
const LOW_STOCK_LIMIT = 5; // ស្តុកនៅសល់ ≤ ចំនួននេះ => ជូនដំណឹង
const EDIT_ROLES = ['admin', 'super_admin', 'superadmin', 'administrator', 'stock'];

const TYPE_LABEL = { MACHINE: 'ម៉ាស៊ីន', FILTER: 'តម្រង' };

// ===== helper =====
const readStored = (key) => {
  try {
    return JSON.parse(sessionStorage.getItem(key) ?? localStorage.getItem(key) ?? 'null');
  } catch {
    return null;
  }
};
// យកសារកំហុសពី server (axios) ឬសារទូទៅ
const errMsg = (err) => err.response?.data?.message || err.message || 'មានបញ្ហា';

const today = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

const money = (n) => `${Number(n).toLocaleString('en-US')}$`;

const EMPTY_PRODUCT = { name: '', type: 'MACHINE', category: '', price: '', image_url: '', image_preview: '', image_file: null };
const emptyMovement = () => ({
  product_id: '',
  movement_type: 'IN',
  quantity: '',
  unit_price: '', // តម្លៃក្នុងមួយឯកតា (ដាក់ស្វ័យប្រវត្តិពីតម្លៃផលិតផល ហើយកែបាន)
  movement_date: today(),
  note: '',
});

export default function StockManagement() {
  // role: admin + stock កែបាន, role ផ្សេងមើលបានតែ
  const user = readStored('user');
  const rawRole = user?.role ?? user?.role_name ?? user?.type ?? '';
  const role = String(rawRole).trim().toLowerCase().replace(/[\s-]+/g, '_');
  const canEdit = user ? EDIT_ROLES.includes(role) : true;
  console.log('Stock page → user:', user, '| role:', role, '| canEdit:', canEdit);

  const [products, setProducts] = useState([]);
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [filterProduct, setFilterProduct] = useState('');
  const [filterType, setFilterType] = useState('');

  // form ចូល/ចេញ ស្តុក
  const [form, setForm] = useState(emptyMovement());
  const [editingMovementId, setEditingMovementId] = useState(null);

  // form ផលិតផល (បន្ថែម / កែ)
  const [showProductForm, setShowProductForm] = useState(false);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT);
  const [editingProductId, setEditingProductId] = useState(null);

  // ===== ទាញទិន្នន័យពី server =====
  const loadAll = useCallback(async () => {
    try {
      const [p, m] = await Promise.all([getStockProducts(), getStockMovements()]);
      setProducts(p.data);
      setMovements(m.data);
      setLoadError('');
    } catch (err) {
      setLoadError(errMsg(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // ស្តុកនៅសល់ = ចូល - ចេញ (server គណនា total_in / total_out ឲ្យរួចហើយ)
  const balances = useMemo(
    () =>
      products.map((p) => {
        const balance = p.total_in - p.total_out;
        return { ...p, balance, stock_value: balance * p.price };
      }),
    [products]
  );

  const visibleBalances = balances.filter((b) => !filterType || b.type === filterType);
  const lowStockItems = balances.filter((b) => b.balance <= LOW_STOCK_LIMIT);
  const totalValue = visibleBalances.reduce((s, b) => s + b.stock_value, 0);

  const history = movements.filter((m) => !filterProduct || String(m.product_id) === filterProduct);

  // សរុបតម្លៃនៃកំណត់ត្រាដែលកំពុងបំពេញ (ចំនួន × តម្លៃ)
  const formTotal = Number(form.quantity) > 0 && form.unit_price !== '' ? Number(form.quantity) * Number(form.unit_price) : null;

  // ===== ផលិតផល: បន្ថែម / កែ / លុប =====
  const openAddProduct = () => {
    setEditingProductId(null);
    setProductForm(EMPTY_PRODUCT);
    setShowProductForm(true);
  };

  const openEditProduct = (p) => {
    setEditingProductId(p.id);
    setProductForm({
      name: p.name,
      type: p.type,
      category: p.category || '',
      price: String(p.price),
      image_url: p.image_url || '',
      image_preview: p.image_url ? `${UPLOADS}/${p.image_url}` : '',
      image_file: null,
    });
    setShowProductForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeProductForm = () => {
    setShowProductForm(false);
    setEditingProductId(null);
    setProductForm(EMPTY_PRODUCT);
  };

  const handleImagePick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProductForm({ ...productForm, image_preview: URL.createObjectURL(file), image_file: file });
  };

  const handleSaveProduct = async () => {
    const price = Number(productForm.price);
    if (!productForm.name.trim()) return alert('សូមបញ្ចូលឈ្មោះផលិតផល');
    if (productForm.price === '' || !Number.isFinite(price) || price < 0) {
      return alert('សូមបញ្ចូលតម្លៃឲ្យត្រឹមត្រូវ');
    }
    const fd = new FormData();
    fd.append('name', productForm.name.trim());
    fd.append('type', productForm.type);
    fd.append('category', productForm.category.trim());
    fd.append('price', price);
    if (productForm.image_file) fd.append('image', productForm.image_file);

    setSaving(true);
    try {
      if (editingProductId) {
        await updateStockProduct(editingProductId, fd);
      } else {
        await createStockProduct(fd);
      }
      closeProductForm();
      await loadAll();
    } catch (err) {
      alert(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (p) => {
    if (!window.confirm(`តើអ្នកប្រាកដថាចង់លុប "${p.name}" មែនទេ?`)) return;
    try {
      await deleteStockProduct(p.id);
      await loadAll();
    } catch (err) {
      alert(errMsg(err));
    }
  };

  // ===== ចូល/ចេញ ស្តុក: បន្ថែម / កែ / លុប =====
  const resetMovementForm = () => {
    setEditingMovementId(null);
    setForm(emptyMovement());
  };

  // ពេលជ្រើសផលិតផល => ដាក់តម្លៃផលិតផលជាតម្លៃដើម (អាចកែបាន)
  const handleSelectProduct = (e) => {
    const id = e.target.value;
    const p = products.find((x) => String(x.id) === id);
    setForm({ ...form, product_id: id, unit_price: p ? String(p.price) : '' });
  };

  const handleSave = async () => {
    const qty = Number(form.quantity);
    const unitPrice = Number(form.unit_price);
    if (!form.product_id || !Number.isInteger(qty) || qty <= 0) {
      return alert('សូមជ្រើសរើសផលិតផល និងបញ្ចូលចំនួនឲ្យត្រឹមត្រូវ');
    }
    if (form.unit_price === '' || !Number.isFinite(unitPrice) || unitPrice < 0) {
      return alert('សូមបញ្ចូលតម្លៃឲ្យត្រឹមត្រូវ');
    }
    const body = {
      ...form,
      product_id: Number(form.product_id),
      quantity: qty,
      unit_price: unitPrice,
    };

    setSaving(true);
    try {
      if (editingMovementId) {
        await updateStockMovement(editingMovementId, body);
        resetMovementForm();
      } else {
        await createStockMovement(body);
        setForm({ ...form, quantity: '', note: '' });
      }
      await loadAll();
    } catch (err) {
      alert(errMsg(err)); // ឧ. "ស្តុកមិនគ្រប់"
    } finally {
      setSaving(false);
    }
  };

  const handleEditMovement = (m) => {
    const p = products.find((x) => x.id === m.product_id);
    setEditingMovementId(m.id);
    setForm({
      product_id: String(m.product_id),
      movement_type: m.movement_type,
      quantity: String(m.quantity),
      unit_price: m.unit_price != null ? String(m.unit_price) : p ? String(p.price) : '',
      movement_date: m.movement_date,
      note: m.note || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('តើអ្នកប្រាកដថាចង់លុបកំណត់ត្រានេះមែនទេ?')) return;
    try {
      await deleteStockMovement(id);
      if (editingMovementId === id) resetMovementForm();
      await loadAll();
    } catch (err) {
      alert(errMsg(err));
    }
  };

  const imgSrc = (p) => (p.image_url ? `${UPLOADS}/${p.image_url}` : '');

  if (loading) {
    return <div className="p-8 text-center text-gray-500">កំពុងផ្ទុកទិន្នន័យ...</div>;
  }

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-wrap justify-between items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">គ្រប់គ្រងស្តុក (Stock)</h1>
          <p className="text-sm text-gray-500">
            តាមដានចំនួនស្តុក និងប្រវត្តិ ចូល/ចេញ នៃម៉ាស៊ីនចម្រោះទឹក និងតម្រង
          </p>
        </div>
        {canEdit && !showProductForm && (
          <button
            onClick={openAddProduct}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-4 py-2.5 rounded-lg"
          >
            + បន្ថែមផលិតផលថ្មី
          </button>
        )}
      </div>

      {loadError && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex justify-between items-center gap-3">
          <span>មិនអាចទាញទិន្នន័យបានទេ៖ {loadError}</span>
          <button onClick={loadAll} className="font-semibold underline">ព្យាយាមម្តងទៀត</button>
        </div>
      )}

      {/* ជូនដំណឹងស្តុកជិតអស់ */}
      {lowStockItems.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-xl">
          <p className="font-bold mb-1">⚠ ស្តុកជិតអស់ (នៅសល់ ≤ {LOW_STOCK_LIMIT})</p>
          <p className="text-sm">
            {lowStockItems.map((b) => `${b.name} (${b.balance})`).join(' • ')}
          </p>
        </div>
      )}

      {/* Form បន្ថែម/កែ ផលិតផល */}
      {canEdit && showProductForm && (
        <section className="bg-white p-6 rounded-xl shadow-sm border border-emerald-200">
          <h2 className="text-lg font-bold text-gray-800 mb-4">
            {editingProductId ? 'កែប្រែផលិតផល' : 'បន្ថែមផលិតផលថ្មី'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <input
              placeholder="ឈ្មោះផលិតផល"
              className="border border-gray-300 p-2.5 rounded-lg md:col-span-2"
              value={productForm.name}
              onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
            />
            <select
              className="border border-gray-300 p-2.5 rounded-lg bg-white"
              value={productForm.type}
              onChange={(e) => setProductForm({ ...productForm, type: e.target.value })}
            >
              <option value="MACHINE">ម៉ាស៊ីន</option>
              <option value="FILTER">តម្រង</option>
            </select>
            <input
              placeholder="Category (ឧ. RO, UF, Filter)"
              className="border border-gray-300 p-2.5 rounded-lg"
              value={productForm.category}
              onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
            />
            <input
              type="number"
              min="0"
              step="any"
              placeholder="តម្លៃ ($)"
              className="border border-gray-300 p-2.5 rounded-lg"
              value={productForm.price}
              onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
            />
            <div className="md:col-span-2 flex items-center gap-3">
              {productForm.image_preview ? (
                <img
                  src={productForm.image_preview}
                  alt="preview"
                  className="w-12 h-12 object-cover rounded-lg border"
                />
              ) : (
                <div className="w-12 h-12 bg-gray-100 rounded-lg border" />
              )}
              <input type="file" accept="image/*" onChange={handleImagePick} className="text-sm text-gray-600" />
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleSaveProduct}
                disabled={saving}
                className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-medium p-2.5 rounded-lg"
              >
                {saving ? 'កំពុងរក្សា...' : 'រក្សាទុក'}
              </button>
              <button
                onClick={closeProductForm}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium p-2.5 rounded-lg"
              >
                បោះបង់
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Form ចូល/ចេញ ស្តុក */}
      {canEdit && (
        <section
          className={`bg-white p-6 rounded-xl shadow-sm border ${
            editingMovementId ? 'border-blue-300' : 'border-gray-100'
          }`}
        >
          <h2 className="text-lg font-bold text-gray-800 mb-4">
            {editingMovementId ? 'កែប្រែកំណត់ត្រា ចូល / ចេញ' : 'កត់ត្រា ចូល / ចេញ ស្តុក'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <select
              className="border border-gray-300 p-2.5 rounded-lg bg-white md:col-span-2"
              value={form.product_id}
              onChange={handleSelectProduct}
            >
              <option value="">-- ជ្រើសរើសផលិតផល --</option>
              <optgroup label="ម៉ាស៊ីន">
                {balances.filter((p) => p.type === 'MACHINE').map((p) => (
                  <option key={p.id} value={p.id}>{p.name} (នៅសល់ {p.balance})</option>
                ))}
              </optgroup>
              <optgroup label="តម្រង">
                {balances.filter((p) => p.type === 'FILTER').map((p) => (
                  <option key={p.id} value={p.id}>{p.name} (នៅសល់ {p.balance})</option>
                ))}
              </optgroup>
            </select>
            <select
              className="border border-gray-300 p-2.5 rounded-lg bg-white"
              value={form.movement_type}
              onChange={(e) => setForm({ ...form, movement_type: e.target.value })}
            >
              <option value="IN">ចូលស្តុក (IN)</option>
              <option value="OUT">ចេញស្តុក (OUT)</option>
            </select>
            <input
              type="number"
              min="1"
              placeholder="ចំនួន"
              className="border border-gray-300 p-2.5 rounded-lg"
              value={form.quantity}
              onChange={(e) => setForm({ ...form, quantity: e.target.value })}
            />
            <input
              type="number"
              min="0"
              step="any"
              placeholder="តម្លៃ ($) / ឯកតា"
              className="border border-gray-300 p-2.5 rounded-lg"
              value={form.unit_price}
              onChange={(e) => setForm({ ...form, unit_price: e.target.value })}
            />
            <input
              type="date"
              className="border border-gray-300 p-2.5 rounded-lg"
              value={form.movement_date}
              onChange={(e) => setForm({ ...form, movement_date: e.target.value })}
            />
            <input
              placeholder="កំណត់ចំណាំ (មិនបង្ខំ)"
              className="border border-gray-300 p-2.5 rounded-lg md:col-span-2"
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
            />
            <div className="flex items-center text-sm text-gray-600">
              {formTotal !== null && (
                <span>
                  សរុប: <span className="font-bold text-gray-900">{money(formTotal)}</span>
                </span>
              )}
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-medium p-2.5 rounded-lg"
              >
                {saving ? 'កំពុងរក្សា...' : editingMovementId ? 'រក្សាការកែប្រែ' : 'រក្សាទុក'}
              </button>
              {editingMovementId && (
                <button
                  onClick={resetMovementForm}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium p-2.5 rounded-lg"
                >
                  បោះបង់
                </button>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ចំនួនស្តុកបច្ចុប្បន្ន */}
      <section className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
          <h2 className="text-lg font-bold text-gray-800">ចំនួនស្តុកបច្ចុប្បន្ន</h2>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">
              តម្លៃស្តុកសរុប: <span className="font-bold text-gray-900">{money(totalValue)}</span>
            </span>
            <select
              className="border border-gray-300 p-2 rounded-lg bg-white text-sm"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
            >
              <option value="">ទាំងអស់</option>
              <option value="MACHINE">ម៉ាស៊ីន</option>
              <option value="FILTER">តម្រង</option>
            </select>
          </div>
        </div>
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-100 text-gray-700 uppercase text-xs">
              <tr>
                <th className="p-3 w-16 text-center">ល.រ</th>
                <th className="p-3">រូបភាព</th>
                <th className="p-3">ផលិតផល</th>
                <th className="p-3">ប្រភេទ</th>
                <th className="p-3">Category</th>
                <th className="p-3 text-right">តម្លៃ</th>
                <th className="p-3 text-center">ចូលសរុប</th>
                <th className="p-3 text-center">ចេញសរុប</th>
                <th className="p-3 text-center">នៅសល់</th>
                <th className="p-3 text-right">តម្លៃស្តុក</th>
                {canEdit && <th className="p-3 text-right">សកម្មភាព</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 text-sm">
              {visibleBalances.length === 0 && (
                <tr>
                  <td colSpan={canEdit ? 11 : 10} className="p-6 text-center text-gray-400">
                    មិនទាន់មានផលិតផល
                  </td>
                </tr>
              )}
              {visibleBalances.map((p, i) => {
                const low = p.balance <= LOW_STOCK_LIMIT;
                const src = imgSrc(p);
                return (
                  <tr key={p.id} className={`hover:bg-gray-50 ${low ? 'bg-amber-50/50' : ''}`}>
                    <td className="p-3 text-center text-gray-500">{i + 1}</td>
                    <td className="p-3">
                      {src ? (
                        <img src={src} alt={p.name} className="w-12 h-12 object-cover rounded-lg border" />
                      ) : (
                        <div className="w-12 h-12 bg-gray-100 rounded-lg border" />
                      )}
                    </td>
                    <td className="p-3 font-medium text-gray-900">{p.name}</td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-1 rounded text-xs font-semibold ${
                          p.type === 'MACHINE' ? 'bg-blue-50 text-blue-700' : 'bg-purple-50 text-purple-700'
                        }`}
                      >
                        {TYPE_LABEL[p.type]}
                      </span>
                    </td>
                    <td className="p-3 text-gray-600">{p.category || 'N/A'}</td>
                    <td className="p-3 text-right text-gray-700">{money(p.price)}</td>
                    <td className="p-3 text-center text-emerald-600 font-semibold">{p.total_in}</td>
                    <td className="p-3 text-center text-red-600 font-semibold">{p.total_out}</td>
                    <td className={`p-3 text-center font-bold ${p.balance <= 0 ? 'text-red-600' : low ? 'text-amber-600' : 'text-gray-900'}`}>
                      {p.balance}
                      {p.balance <= 0 ? ' (អស់)' : low ? ' ⚠' : ''}
                    </td>
                    <td className="p-3 text-right font-semibold text-gray-900">{money(p.stock_value)}</td>
                    {canEdit && (
                      <td className="p-3 text-right whitespace-nowrap">
                        <button onClick={() => openEditProduct(p)} className="text-blue-600 hover:underline font-semibold mr-3">
                          កែ
                        </button>
                        <button onClick={() => handleDeleteProduct(p)} className="text-red-600 hover:underline font-semibold">
                          លុប
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* ប្រវត្តិ ចូល/ចេញ */}
      <section className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold text-gray-800">ប្រវត្តិ ចូល / ចេញ</h2>
          <select
            className="border border-gray-300 p-2 rounded-lg bg-white text-sm"
            value={filterProduct}
            onChange={(e) => setFilterProduct(e.target.value)}
          >
            <option value="">ផលិតផលទាំងអស់</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-100 text-gray-700 uppercase text-xs">
              <tr>
                <th className="p-3">ថ្ងៃ</th>
                <th className="p-3">ផលិតផល</th>
                <th className="p-3">ប្រភេទ</th>
                <th className="p-3 text-center">ចំនួន</th>
                <th className="p-3 text-right">តម្លៃ / ឯកតា</th>
                <th className="p-3 text-right">សរុប</th>
                <th className="p-3">កំណត់ចំណាំ</th>
                {canEdit && <th className="p-3 text-right">សកម្មភាព</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 text-sm">
              {history.length === 0 && (
                <tr>
                  <td colSpan={canEdit ? 8 : 7} className="p-6 text-center text-gray-400">
                    មិនទាន់មានកំណត់ត្រា
                  </td>
                </tr>
              )}
              {history.map((m) => {
                const hasPrice = m.unit_price != null && m.unit_price !== '';
                return (
                  <tr key={m.id} className="hover:bg-gray-50">
                    <td className="p-3 text-gray-600">{m.movement_date}</td>
                    <td className="p-3 font-medium text-gray-900">{m.product_name}</td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-1 rounded text-xs font-semibold ${
                          m.movement_type === 'IN' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                        }`}
                      >
                        {m.movement_type === 'IN' ? 'ចូល' : 'ចេញ'}
                      </span>
                    </td>
                    <td className="p-3 text-center font-semibold">{m.quantity}</td>
                    <td className="p-3 text-right text-gray-700">{hasPrice ? money(m.unit_price) : '-'}</td>
                    <td className="p-3 text-right font-semibold text-gray-900">
                      {hasPrice ? money(m.unit_price * m.quantity) : '-'}
                    </td>
                    <td className="p-3 text-gray-500">{m.note}</td>
                    {canEdit && (
                      <td className="p-3 text-right whitespace-nowrap">
                        <button onClick={() => handleEditMovement(m)} className="text-blue-600 hover:underline font-semibold mr-3">
                          កែ
                        </button>
                        <button onClick={() => handleDelete(m.id)} className="text-red-600 hover:underline font-semibold">
                          លុប
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}