import React, { useMemo, useState } from 'react';

// ===== ទិន្នន័យគំរូ (ពេលក្រោយជំនួសដោយ API) =====
const SAMPLE_PRODUCTS = [
  { id: 1, name: 'ផលិតផល A', category: 'Category 1', image_url: '' },
  { id: 2, name: 'ផលិតផល B', category: 'Category 1', image_url: '' },
  { id: 3, name: 'ផលិតផល C', category: 'Category 2', image_url: '' },
];

const SAMPLE_MOVEMENTS = [
  { id: 1, product_id: 1, movement_type: 'IN',  quantity: 120, movement_date: '2026-10-01', note: 'ស្តុកដំបូង' },
  { id: 2, product_id: 2, movement_type: 'IN',  quantity: 60,  movement_date: '2026-10-01', note: 'ស្តុកដំបូង' },
  { id: 3, product_id: 3, movement_type: 'IN',  quantity: 200, movement_date: '2026-10-01', note: 'ស្តុកដំបូង' },
  { id: 4, product_id: 1, movement_type: 'OUT', quantity: 45,  movement_date: '2026-10-05', note: 'លក់ឲ្យអតិថិជន' },
  { id: 5, product_id: 2, movement_type: 'OUT', quantity: 60,  movement_date: '2026-10-07', note: '' },
  { id: 6, product_id: 3, movement_type: 'OUT', quantity: 35,  movement_date: '2026-10-08', note: '' },
];

const today = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

export default function StockManagement() {
  // role: admin + stock កែបាន, role ផ្សេងមើលបានតែ
  // (បើមិនទាន់មាន user ក្នុង session ដាក់ true ជាបណ្តោះអាសន្នសម្រាប់មើល UI)
  const user = JSON.parse(sessionStorage.getItem('user') || 'null');
  const canEdit = user ? ['admin', 'stock'].includes(user.role) : true;

  const [products] = useState(SAMPLE_PRODUCTS);
  const [movements, setMovements] = useState(SAMPLE_MOVEMENTS);
  const [filterProduct, setFilterProduct] = useState('');
  const [form, setForm] = useState({
    product_id: '',
    movement_type: 'IN',
    quantity: '',
    movement_date: today(),
    note: '',
  });

  // គណនាចំនួនស្តុកបច្ចុប្បន្ន = ចូល - ចេញ
  const balances = useMemo(
    () =>
      products.map((p) => {
        const mv = movements.filter((m) => m.product_id === p.id);
        const total_in = mv.filter((m) => m.movement_type === 'IN').reduce((s, m) => s + m.quantity, 0);
        const total_out = mv.filter((m) => m.movement_type === 'OUT').reduce((s, m) => s + m.quantity, 0);
        return { ...p, total_in, total_out, balance: total_in - total_out };
      }),
    [products, movements]
  );

  const productName = (id) => products.find((p) => p.id === id)?.name || '(ផលិតផលត្រូវបានលុប)';

  const history = movements
    .filter((m) => !filterProduct || String(m.product_id) === filterProduct)
    .sort((a, b) => b.movement_date.localeCompare(a.movement_date) || b.id - a.id);

  const handleSave = () => {
    const qty = Number(form.quantity);
    if (!form.product_id || !Number.isInteger(qty) || qty <= 0) {
      return alert('សូមជ្រើសរើសផលិតផល និងបញ្ចូលចំនួនឲ្យត្រឹមត្រូវ');
    }
    const pid = Number(form.product_id);
    if (form.movement_type === 'OUT') {
      const current = balances.find((b) => b.id === pid)?.balance || 0;
      if (qty > current) return alert(`ស្តុកមិនគ្រប់ (នៅសល់ ${current})`);
    }
    setMovements([
      ...movements,
      {
        id: Date.now(),
        product_id: pid,
        movement_type: form.movement_type,
        quantity: qty,
        movement_date: form.movement_date,
        note: form.note,
      },
    ]);
    setForm({ ...form, quantity: '', note: '' });
  };

  const handleDelete = (id) => {
    if (!window.confirm('តើអ្នកប្រាកដថាចង់លុបកំណត់ត្រានេះមែនទេ?')) return;
    setMovements(movements.filter((m) => m.id !== id));
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h1 className="text-2xl font-bold text-gray-800">គ្រប់គ្រងស្តុក (Stock)</h1>
        <p className="text-sm text-gray-500">តាមដានចំនួនស្តុក និងប្រវត្តិ ចូល/ចេញ នៃផលិតផល</p>
      </div>

      {/* Form ចូល/ចេញ ស្តុក: តែ admin + stock ទើបឃើញ */}
      {canEdit && (
        <section className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-lg font-bold text-gray-800 mb-4">កត់ត្រា ចូល / ចេញ ស្តុក</h2>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <select
              className="border border-gray-300 p-2.5 rounded-lg bg-white md:col-span-2"
              value={form.product_id}
              onChange={(e) => setForm({ ...form, product_id: e.target.value })}
            >
              <option value="">-- ជ្រើសរើសផលិតផល --</option>
              {balances.map((p) => (
                <option key={p.id} value={p.id}>{p.name} (នៅសល់ {p.balance})</option>
              ))}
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
              type="date"
              className="border border-gray-300 p-2.5 rounded-lg"
              value={form.movement_date}
              onChange={(e) => setForm({ ...form, movement_date: e.target.value })}
            />
            <input
              placeholder="កំណត់ចំណាំ (មិនបង្ខំ)"
              className="border border-gray-300 p-2.5 rounded-lg md:col-span-4"
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
            />
            <button
              onClick={handleSave}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium p-2.5 rounded-lg"
            >
              រក្សាទុក
            </button>
          </div>
        </section>
      )}

      {/* ចំនួនស្តុកបច្ចុប្បន្ន */}
      <section className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h2 className="text-lg font-bold text-gray-800 mb-4">ចំនួនស្តុកបច្ចុប្បន្ន</h2>
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-100 text-gray-700 uppercase text-xs">
              <tr>
                <th className="p-3 w-16 text-center">ល.រ</th>
                <th className="p-3">រូបភាព</th>
                <th className="p-3">ផលិតផល</th>
                <th className="p-3">Category</th>
                <th className="p-3 text-center">ចូលសរុប</th>
                <th className="p-3 text-center">ចេញសរុប</th>
                <th className="p-3 text-center">នៅសល់</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 text-sm">
              {balances.map((p, i) => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="p-3 text-center text-gray-500">{i + 1}</td>
                  <td className="p-3">
                    {p.image_url ? (
                      <img
                        src={`http://localhost:5000/uploads/${p.image_url}`}
                        alt={p.name}
                        className="w-12 h-12 object-cover rounded-lg border"
                      />
                    ) : (
                      <div className="w-12 h-12 bg-gray-100 rounded-lg border" />
                    )}
                  </td>
                  <td className="p-3 font-medium text-gray-900">{p.name}</td>
                  <td className="p-3 text-gray-600">{p.category || 'N/A'}</td>
                  <td className="p-3 text-center text-emerald-600 font-semibold">{p.total_in}</td>
                  <td className="p-3 text-center text-red-600 font-semibold">{p.total_out}</td>
                  <td className={`p-3 text-center font-bold ${p.balance <= 0 ? 'text-red-600' : 'text-gray-900'}`}>
                    {p.balance}
                  </td>
                </tr>
              ))}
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
                <th className="p-3">កំណត់ចំណាំ</th>
                {canEdit && <th className="p-3 text-right">សកម្មភាព</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 text-sm">
              {history.length === 0 && (
                <tr>
                  <td colSpan={canEdit ? 6 : 5} className="p-6 text-center text-gray-400">
                    មិនទាន់មានកំណត់ត្រា
                  </td>
                </tr>
              )}
              {history.map((m) => (
                <tr key={m.id} className="hover:bg-gray-50">
                  <td className="p-3 text-gray-600">{m.movement_date}</td>
                  <td className="p-3 font-medium text-gray-900">{productName(m.product_id)}</td>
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
                  <td className="p-3 text-gray-500">{m.note}</td>
                  {canEdit && (
                    <td className="p-3 text-right">
                      <button onClick={() => handleDelete(m.id)} className="text-red-600 hover:underline font-semibold">
                        លុប
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}