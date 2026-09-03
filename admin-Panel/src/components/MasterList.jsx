import React, { useState, useEffect } from 'react';
import { Search, Plus, FileSpreadsheet, Filter, ChevronLeft, ChevronRight, X, Edit2, Trash2, Eye } from 'lucide-react';
import { getCustomers, createCustomer, updateCustomer, deleteCustomer } from '../services/api';
import * as XLSX from 'xlsx';

const MasterList = () => {
  const categories = ["Gife", "Sold", "Rental 3Y", "Rental 4Y", "Installment", "Customer Buy Service", "IS 5 Year", "Rental 2Y"];
  const [activeCategory, setActiveCategory] = useState("Gife");
  
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  // State សម្រាប់គ្រប់គ្រង Modal បន្ថែម និង កែប្រែទិន្នន័យ
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null); // រក្សាទុក ID ពេលកំពុង Edit
  
  // State សម្រាប់ Modal មើលព័ត៌មានលម្អិត (View Details)
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const [formData, setFormData] = useState({
    category_type: 'Gife',
    installed_date: '',
    customer_name: '',
    phone: '',
    address: '',
    home_building: '',
    street: '',
    village: '',
    sangkat: '',
    khan: '',
    hc: '',
    cs_pic: '',
    product_type: 'WS 2',
    color: 'W',
    period: '',
    remark: ''
  });

  // ហៅទិន្នន័យពី Database
  const fetchCustomers = () => {
    setLoading(true);
    getCustomers()
      .then(res => {
        setCustomers(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error fetching customers:", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  // Handle ការប្តូរតម្លៃក្នុង Form
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Handle ការ Submit Form (បែងចែកការ Add ថ្មី ឬ Update)
  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (editingId) {
      // មុខងារ Update
      updateCustomer(editingId, formData)
        .then(() => {
          setIsModalOpen(false);
          setEditingId(null);
          fetchCustomers();
          resetForm();
        })
        .catch(err => {
          console.error("Error updating customer:", err);
          alert("មានបញ្ហាក្នុងការកែប្រែទិន្នន័យ!");
        });
    } else {
      // មុខងារ Create ថ្មី
      createCustomer(formData)
        .then(() => {
          setIsModalOpen(false);
          fetchCustomers();
          resetForm();
        })
        .catch(err => {
          console.error("Error creating customer:", err);
          alert("មានបញ្ហាក្នុងការបញ្ចូលទិន្នន័យ!");
        });
    }
  };

  // មុខងារ Reset Form
  const resetForm = () => {
    setFormData({
      category_type: activeCategory,
      installed_date: '',
      customer_name: '',
      phone: '',
      address: '',
      home_building: '',
      street: '',
      village: '',
      sangkat: '',
      khan: '',
      hc: '',
      cs_pic: '',
      product_type: 'WS 2',
      color: 'W',
      period: '',
      remark: ''
    });
  };

  // មុខងារចុចដើម្បី Edit
  const handleEditClick = (cust) => {
    setEditingId(cust.id);
    setFormData({
      category_type: cust.category_type || activeCategory,
      installed_date: cust.installed_date || '',
      customer_name: cust.customer_name || '',
      phone: cust.phone || '',
      address: cust.address || '',
      home_building: cust.home_building || '',
      street: cust.street || '',
      village: cust.village || '',
      sangkat: cust.sangkat || '',
      khan: cust.khan || '',
      hc: cust.hc || '',
      cs_pic: cust.cs_pic || '',
      product_type: cust.product_type || 'WS 2',
      color: cust.color || 'W',
      period: cust.period || '',
      remark: cust.remark || ''
    });
    setIsModalOpen(true);
  };

  // មុខងារចុចដើម្បី មើលព័ត៌មានលម្អិត (View Details)
  const handleViewClick = (cust) => {
    setSelectedCustomer(cust);
    setIsViewModalOpen(true);
  };

  // មុខងារ Delete 
  const handleDelete = (id) => {
    if (window.confirm("តើអ្នកពិតជាចង់លុបទិន្នន័យអតិថិជននេះមែនទេ?")) {
      deleteCustomer(id)
        .then(() => {
          fetchCustomers();
        })
        .catch(err => {
          console.error("Error deleting customer:", err);
          alert("មានបញ្ហាក្នុងការលុបទិន្នន័យ!");
        });
    }
  };

  // Handle មុខងារ Export ទៅជាឯកសារ Excel
  const handleExportExcel = () => {
    const dataToExport = filteredCustomers.map((c, index) => ({
      "No": index + 1,
      "Category Type": c.category_type,
      "Installed Date": c.installed_date,
      "Customer Name": c.customer_name,
      "Phone": c.phone,
      "Address": c.address,
      "Home/Building": c.home_building,
      "Street": c.street,
      "Village": c.village,
      "Sangkat": c.sangkat,
      "Khan": c.khan,
      "HC": c.hc,
      "CS PIC": c.cs_pic,
      "Product Type": c.product_type,
      "Color": c.color,
      "Period": c.period,
      "Remark": c.remark
    }));

    if (dataToExport.length === 0) {
      alert("គ្មានទិន្នន័យសម្រាប់ Export ទេ!");
      return;
    }

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, activeCategory);
    XLSX.writeFile(workbook, `Master_Customer_${activeCategory}.xlsx`);
  };

  const filteredCustomers = customers.filter(c => c.category_type === activeCategory);

  return (
    <div className="p-4 bg-slate-50 min-h-screen font-sans text-slate-800">
      <div className="max-w-[1800px] mx-auto space-y-4">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div>
            <h1 className="text-2xl font-bold text-[#005191]">Master Report Customer</h1>
            <p className="text-slate-500 text-sm">គ្រប់គ្រងទិន្នន័យអតិថិជន និងការដំឡើងឧបករណ៍</p>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => {
                setEditingId(null);
                resetForm();
                setFormData(prev => ({ ...prev, category_type: activeCategory }));
                setIsModalOpen(true);
              }}
              className="flex items-center gap-2 bg-[#005191] text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-[#004074] transition-all cursor-pointer"
            >
              <Plus size={18} /> បន្ថែមថ្មី
            </button>
            <button 
              onClick={handleExportExcel}
              className="flex items-center gap-2 bg-white border border-slate-200 px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-slate-50 text-slate-600 transition-all cursor-pointer"
            >
              <FileSpreadsheet size={18} className="text-green-600" /> Export Excel
            </button>
          </div>
        </div>

        {/* Categories Tabs */}
        <div className="flex items-center gap-2 bg-white p-2 rounded-2xl border border-slate-200 overflow-x-auto no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-6 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                activeCategory === cat 
                ? 'bg-[#005191] text-white shadow-lg' 
                : 'text-slate-500 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search & Filter */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-3 text-slate-400" size={20} />
            <input 
              type="text" 
              placeholder={`ស្វែងរកក្នុង ${activeCategory}...`} 
              className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-[#005191]/20"
            />
          </div>
          <button className="flex items-center justify-center gap-2 px-6 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-600 hover:bg-slate-50">
            <Filter size={18} /> Filter
          </button>
        </div>

        {/* Table Section */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-max">
              <thead>
                {activeCategory === "Customer Buy Service" ? (
                  <tr className="bg-yellow-400/10 text-slate-700 text-[11px] font-black uppercase tracking-widest">
                    <th className="px-4 py-5 border-b text-center sticky left-0 bg-yellow-50">No</th>
                    <th className="px-4 py-5 border-b">Installed</th>
                    <th className="px-6 py-5 border-b">Customer Name</th>
                    <th className="px-4 py-5 border-b">Tel</th>
                    <th className="px-4 py-5 border-b text-center bg-white/50">Home</th>
                    <th className="px-4 py-5 border-b text-center bg-white/50">Street</th>
                    <th className="px-4 py-5 border-b text-center bg-white/50">Village</th>
                    <th className="px-4 py-5 border-b text-center bg-white/50">Sangkat</th>
                    <th className="px-4 py-5 border-b text-center bg-white/50">Khan</th>
                    <th className="px-4 py-5 border-b text-center">HC</th>
                    <th className="px-4 py-5 border-b text-center text-red-600">Period</th>
                    <th className="px-4 py-5 border-b text-center">Remark</th>
                    <th className="px-4 py-5 border-b text-center">Action</th>
                  </tr>
                ) : activeCategory === "Rental 2Y" ? (
                  <tr className="bg-slate-50 text-slate-600 text-[11px] font-black uppercase tracking-widest">
                    <th className="px-4 py-5 border-b text-center sticky left-0 bg-slate-50">No</th>
                    <th className="px-4 py-5 border-b">Installed</th>
                    <th className="px-6 py-5 border-b">Customer Name</th>
                    <th className="px-4 py-5 border-b">Phone</th>
                    <th className="px-4 py-5 border-b bg-blue-50/50 text-blue-600 text-center">Home/Building</th>
                    <th className="px-4 py-5 border-b bg-blue-50/50 text-blue-600 text-center">Street</th>
                    <th className="px-4 py-5 border-b bg-blue-50/50 text-blue-600 text-center">Village</th>
                    <th className="px-4 py-5 border-b bg-blue-50/50 text-blue-600 text-center">Sangkat</th>
                    <th className="px-4 py-5 border-b bg-blue-50/50 text-blue-600 text-center">Khan</th>
                    <th className="px-4 py-5 border-b text-[#005191] text-center">HC</th>
                    <th className="px-4 py-5 border-b">Type</th>
                    <th className="px-4 py-5 border-b">Product</th>
                    <th className="px-4 py-5 border-b text-center">Color</th>
                    <th className="px-4 py-5 border-b text-center">Action</th>
                  </tr>
                ) : (
                  <tr className="bg-slate-50 text-slate-600 text-[11px] font-black uppercase tracking-widest">
                    <th className="px-4 py-5 border-b text-center sticky left-0 bg-slate-50">No</th>
                    <th className="px-4 py-5 border-b">Installed</th>
                    <th className="px-6 py-5 border-b">Customer Name</th>
                    <th className="px-4 py-5 border-b">Tel</th>
                    <th className="px-10 py-5 border-b text-center">Address</th>
                    <th className="px-4 py-5 border-b text-center">CS PIC</th>
                    <th className="px-4 py-5 border-b text-center">Type</th>
                    <th className="px-4 py-5 border-b text-center">Product</th>
                    <th className="px-4 py-5 border-b text-center">Color</th>
                    <th className="px-4 py-5 border-b text-center">Action</th>
                  </tr>
                )}
              </thead>

              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan="14" className="text-center py-6 text-slate-400">កំពុងទាញយកទិន្នន័យ...</td>
                  </tr>
                ) : filteredCustomers.length > 0 ? (
                  filteredCustomers.map((c, idx) => (
                    <tr key={c.id || idx} className="hover:bg-slate-50/80 transition-colors group text-sm">
                      <td className="px-4 py-4 text-center font-bold text-slate-400 sticky left-0 bg-white group-hover:bg-slate-50">{idx + 1}</td>
                      <td className="px-4 py-4 whitespace-nowrap">{c.installed_date}</td>
                      <td className="px-6 py-4 font-bold text-slate-800">{c.customer_name}</td>
                      <td className="px-4 py-4 text-blue-600 font-bold">{c.phone}</td>

                      {activeCategory === "Customer Buy Service" ? (
                        <>
                          <td className="px-4 py-4 text-center text-slate-500">{c.home_building}</td>
                          <td className="px-4 py-4 text-center text-slate-500">{c.street}</td>
                          <td className="px-4 py-4 text-center text-slate-500">{c.village}</td>
                          <td className="px-4 py-4 text-center text-slate-500">{c.sangkat}</td>
                          <td className="px-4 py-4 text-center font-bold text-slate-700">{c.khan}</td>
                          <td className="px-4 py-4 text-center font-bold text-orange-600">{c.hc}</td>
                          <td className="px-4 py-4 text-center font-bold text-red-500">{c.period}</td>
                          <td className="px-4 py-4 text-center italic text-slate-400">{c.remark}</td>
                        </>
                      ) : activeCategory === "Rental 2Y" ? (
                        <>
                          <td className="px-4 py-4 text-center text-slate-500">{c.home_building}</td>
                          <td className="px-4 py-4 text-center text-slate-500">{c.street}</td>
                          <td className="px-4 py-4 text-center text-slate-500">{c.village}</td>
                          <td className="px-4 py-4 text-center text-slate-500">{c.sangkat}</td>
                          <td className="px-4 py-4 text-center text-slate-700 font-bold">{c.khan}</td>
                          <td className="px-4 py-4 text-center text-[#005191] font-bold">{c.hc}</td>
                          <td className="px-4 py-4 text-center">
                            <span className="px-2.5 py-1 bg-green-50 text-green-700 rounded text-[10px] font-black border border-green-100 uppercase">{c.category_type}</span>
                          </td>
                          <td className="px-4 py-4 text-center font-bold">{c.product_type}</td>
                          <td className="px-4 py-4 text-center">
                            <span className={`px-3 py-1 rounded text-[10px] font-black border ${c.color === 'W' ? 'bg-white text-slate-400 border-slate-200' : 'bg-slate-900 text-white border-slate-900'}`}>{c.color}</span>
                          </td>
                        </>
                      ) : (
                        <>
                          <td className="px-4 py-4 text-center text-slate-600">{c.address}</td>
                          <td className="px-4 py-4 text-center italic text-slate-400">{c.cs_pic}</td>
                          <td className="px-4 py-4 text-center">
                            <span className="px-2.5 py-1 bg-green-50 text-green-700 rounded text-[10px] font-black border border-green-100 uppercase">{c.category_type}</span>
                          </td>
                          <td className="px-4 py-4 text-center font-bold">{c.product_type}</td>
                          <td className="px-4 py-4 text-center">
                            <span className={`px-3 py-1 rounded text-[10px] font-black border ${c.color === 'W' ? 'bg-white text-slate-400 border-slate-200' : 'bg-slate-900 text-white border-slate-900'}`}>{c.color}</span>
                          </td>
                        </>
                      )}

                      {/* Action Buttons (View / Edit / Delete) */}
                      <td className="px-4 py-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button 
                            onClick={() => handleViewClick(c)}
                            className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-100 transition-colors cursor-pointer"
                            title="មើលព័ត៌មានពេញលេញ"
                          >
                            <Eye size={16} />
                          </button>
                          <button 
                            onClick={() => handleEditClick(c)}
                            className="p-1.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors cursor-pointer"
                            title="កែប្រែ"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button 
                            onClick={() => handleDelete(c.id)}
                            className="p-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors cursor-pointer"
                            title="លុប"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>

                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="14" className="text-center py-6 text-slate-400">គ្មានទិន្នន័យក្នុង Database សម្រាប់ Tab នេះទេ</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-slate-200">
          <p className="text-xs font-bold text-slate-400">Total: {filteredCustomers.length} Customers</p>
          <div className="flex gap-2">
            <button className="p-2 border border-slate-200 rounded-xl hover:bg-slate-50 text-slate-400"><ChevronLeft size={20} /></button>
            <button className="w-10 h-10 bg-[#005191] text-white rounded-xl font-bold">1</button>
            <button className="p-2 border border-slate-200 rounded-xl hover:bg-slate-50 text-slate-400"><ChevronRight size={20} /></button>
          </div>
        </div>
      </div>

      {/* --- MODAL មើលព័ត៌មានពេញលេញ (View Details Modal) --- */}
      {isViewModalOpen && selectedCustomer && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-6">
            <div className="flex justify-between items-center border-b pb-4">
              <div>
                <h2 className="text-xl font-bold text-[#005191]">ព័ត៌មានលម្អិតអតិថិជន</h2>
                <p className="text-xs text-slate-400">លេខសម្គាល់ ID: #{selectedCustomer.id}</p>
              </div>
              <button onClick={() => setIsViewModalOpen(false)} className="p-2 text-slate-400 hover:bg-slate-100 rounded-full cursor-pointer">
                <X size={20} />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100 text-sm">
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase">ប្រភេទ (Category Type)</span>
                <p className="font-semibold text-slate-700 bg-white p-2.5 rounded-xl border border-slate-200">{selectedCustomer.category_type || "N/A"}</p>
              </div>
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase">កាលបរិច្ឆេទដំឡើង</span>
                <p className="font-semibold text-slate-700 bg-white p-2.5 rounded-xl border border-slate-200">{selectedCustomer.installed_date || "N/A"}</p>
              </div>
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase">ឈ្មោះអតិថិជន</span>
                <p className="font-bold text-[#005191] bg-white p-2.5 rounded-xl border border-slate-200">{selectedCustomer.customer_name || "N/A"}</p>
              </div>
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase">លេខទូរសព្ទ</span>
                <p className="font-semibold text-blue-600 bg-white p-2.5 rounded-xl border border-slate-200">{selectedCustomer.phone || "N/A"}</p>
              </div>
              <div className="space-y-1 md:col-span-2">
                <span className="text-xs font-bold text-slate-400 uppercase">អាសយដ្ឋានទូទៅ (Address)</span>
                <p className="font-semibold text-slate-700 bg-white p-2.5 rounded-xl border border-slate-200">{selectedCustomer.address || "N/A"}</p>
              </div>
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase">ផ្ទះ/អគារ (Home/Building)</span>
                <p className="font-semibold text-slate-700 bg-white p-2.5 rounded-xl border border-slate-200">{selectedCustomer.home_building || "N/A"}</p>
              </div>
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase">ផ្លូវ (Street)</span>
                <p className="font-semibold text-slate-700 bg-white p-2.5 rounded-xl border border-slate-200">{selectedCustomer.street || "N/A"}</p>
              </div>
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase">ភូមិ (Village)</span>
                <p className="font-semibold text-slate-700 bg-white p-2.5 rounded-xl border border-slate-200">{selectedCustomer.village || "N/A"}</p>
              </div>
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase">សង្កាត់ (Sangkat)</span>
                <p className="font-semibold text-slate-700 bg-white p-2.5 rounded-xl border border-slate-200">{selectedCustomer.sangkat || "N/A"}</p>
              </div>
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase">ខណ្ឌ (Khan)</span>
                <p className="font-semibold text-slate-700 bg-white p-2.5 rounded-xl border border-slate-200">{selectedCustomer.khan || "N/A"}</p>
              </div>
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase">HC</span>
                <p className="font-semibold text-orange-600 bg-white p-2.5 rounded-xl border border-slate-200">{selectedCustomer.hc || "N/A"}</p>
              </div>
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase">CS PIC</span>
                <p className="font-semibold text-slate-700 bg-white p-2.5 rounded-xl border border-slate-200">{selectedCustomer.cs_pic || "N/A"}</p>
              </div>
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase">ប្រភេទទំនិញ (Product Type)</span>
                <p className="font-semibold text-slate-700 bg-white p-2.5 rounded-xl border border-slate-200">{selectedCustomer.product_type || "N/A"}</p>
              </div>
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase">ពណ៌ (Color)</span>
                <p className="font-semibold text-slate-700 bg-white p-2.5 rounded-xl border border-slate-200">{selectedCustomer.color || "N/A"}</p>
              </div>
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase">រយៈពេល (Period)</span>
                <p className="font-semibold text-red-500 bg-white p-2.5 rounded-xl border border-slate-200">{selectedCustomer.period || "N/A"}</p>
              </div>
              <div className="space-y-1 md:col-span-2">
                <span className="text-xs font-bold text-slate-400 uppercase">ចំណាំ (Remark)</span>
                <p className="font-semibold text-slate-700 bg-white p-2.5 rounded-xl border border-slate-200">{selectedCustomer.remark || "N/A"}</p>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button 
                onClick={() => setIsViewModalOpen(false)} 
                className="px-6 py-2.5 bg-[#005191] text-white rounded-xl font-bold hover:bg-[#004074] cursor-pointer"
              >
                បិទ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- MODAL បន្ថែម / កែប្រែទិន្នន័យ --- */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-6">
            <div className="flex justify-between items-center border-b pb-4">
              <h2 className="text-xl font-bold text-[#005191]">
                {editingId ? "កែប្រែព័ត៌មានអតិថិជន" : `បន្ថែមអតិថិជនថ្មី (${activeCategory})`}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="p-2 text-slate-400 hover:bg-slate-100 rounded-full cursor-pointer">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">ប្រភេទ (Category Type)</label>
                <select name="category_type" value={formData.category_type} onChange={handleChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none">
                  {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">កាលបរិច្ឆេទដំឡើង (Installed Date)</label>
                <input type="text" name="installed_date" placeholder="ឧ. 27-Feb-2026" value={formData.installed_date} onChange={handleChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none" />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">ឈ្មោះអតិថិជន (Customer Name)</label>
                <input type="text" name="customer_name" required placeholder="ឈ្មោះអតិថិជន" value={formData.customer_name} onChange={handleChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none" />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">លេខទូរសព្ទ (Phone)</label>
                <input type="text" name="phone" placeholder="012 xxx xxx" value={formData.phone} onChange={handleChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none" />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">អាសយដ្ឋានទូទៅ (Address)</label>
                <input type="text" name="address" placeholder="Toul Kok" value={formData.address} onChange={handleChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none" />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">ផ្ទះ/អគារ (Home/Building)</label>
                <input type="text" name="home_building" placeholder="#107" value={formData.home_building} onChange={handleChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none" />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">ផ្លូវ (Street)</label>
                <input type="text" name="street" placeholder="2004" value={formData.street} onChange={handleChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none" />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">ភូមិ (Village)</label>
                <input type="text" name="village" placeholder="ភូមិ..." value={formData.village} onChange={handleChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none" />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">សង្កាត់ (Sangkat)</label>
                <input type="text" name="sangkat" placeholder="Tek Tla" value={formData.sangkat} onChange={handleChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none" />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">ខណ្ឌ (Khan)</label>
                <input type="text" name="khan" placeholder="SenSok" value={formData.khan} onChange={handleChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none" />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">HC</label>
                <input type="text" name="hc" placeholder="HC name" value={formData.hc} onChange={handleChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none" />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">CS PIC</label>
                <input type="text" name="cs_pic" placeholder="Vicheka" value={formData.cs_pic} onChange={handleChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none" />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">ប្រភេទទំនិញ (Product Type)</label>
                <input type="text" name="product_type" placeholder="WS 2" value={formData.product_type} onChange={handleChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none" />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">ពណ៌ (Color)</label>
                <input type="text" name="color" placeholder="W ឬ B" value={formData.color} onChange={handleChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none" />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">រយៈពេល (Period)</label>
                <input type="text" name="period" placeholder="N/A" value={formData.period} onChange={handleChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none" />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">ចំណាំ (Remark)</label>
                <input type="text" name="remark" placeholder="Completed" value={formData.remark} onChange={handleChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none" />
              </div>

              <div className="md:col-span-2 flex justify-end gap-3 pt-4 border-t">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 cursor-pointer">
                  បោះបង់
                </button>
                <button type="submit" className="px-5 py-2.5 bg-[#005191] text-white rounded-xl font-bold hover:bg-[#004074] cursor-pointer">
                  {editingId ? "កែប្រែទិន្នន័យ" : "រក្សាទុក"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MasterList;