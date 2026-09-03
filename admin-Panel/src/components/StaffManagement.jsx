import React, { useState, useEffect } from 'react';
import { Users, UserPlus, Search, Shield, Phone, DollarSign, Calendar, Trash2, Edit3, Eye, X, CheckCircle, AlertCircle, FileText, TrendingDown } from 'lucide-react';
import { getStaffs, createStaff, updateStaff, deleteStaff, getPayrollReport, getStaffLeaves, createStaffLeave, deleteStaffLeave } from '../services/api';

const StaffManagement = () => {
  const [activeTab, setActiveTab] = useState('staffs'); // 'staffs' ឬ 'payroll'
  const [staffData, setStaffData] = useState([]);
  const [payrollData, setPayrollData] = useState([]);
  const [leavesData, setLeavesData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // States សម្រាប់ Modal បន្ថែម/កែប្រែបុគ្គលិក
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentStaffId, setCurrentStaffId] = useState(null);
  const [formData, setFormData] = useState({
    staff_code: '',
    name: '',
    dept: 'Office Staff',
    role: 'អ្នកគ្រប់គ្រង',
    base_salary: '',
    allowance: 0,
    bank_account: '',
    hired_date: ''
  });

  // State សម្រាប់ Modal មើលព័ត៌មានបុគ្គលិករបស់ View Details
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState(null);

  // States សម្រាប់ Modal ស្នើសុំច្បាប់សម្រាកថ្មី
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
  const [leaveFormData, setLeaveFormData] = useState({
    staff_id: '',
    leave_type: 'Annual Leave',
    start_date: '',
    end_date: '',
    total_days: 1,
    reason: '',
    status: 'Approved'
  });

  useEffect(() => {
    fetchStaffs();
  }, []);

  const fetchStaffs = async () => {
    try {
      setLoading(true);
      const res = await getStaffs();
      setStaffData(res.data);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching staffs:", err);
      setLoading(false);
    }
  };

  const fetchPayroll = async () => {
    try {
      setLoading(true);
      const payrollRes = await getPayrollReport(7, 2026);
      const leavesRes = await getStaffLeaves(7, 2026);
      
      setPayrollData(payrollRes.data);
      setLeavesData(leavesRes.data);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching payroll or leaves:", err);
      setLoading(false);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (tab === 'payroll') {
      fetchPayroll();
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLeaveChange = (e) => {
    setLeaveFormData({ ...leaveFormData, [e.target.name]: e.target.value });
  };

  // បើក Modal សម្រាប់បង្កើតថ្មី
  const handleOpenAddModal = () => {
    setIsEditing(false);
    setCurrentStaffId(null);
    setFormData({
      staff_code: '',
      name: '',
      dept: 'Office Staff',
      role: 'អ្នកគ្រប់គ្រង',
      base_salary: '',
      allowance: 0,
      bank_account: '',
      hired_date: ''
    });
    setIsModalOpen(true);
  };

  // បើក Modal សម្រាប់កែប្រែ (Edit)
  const handleOpenEditModal = (staff) => {
    setIsEditing(true);
    setCurrentStaffId(staff.id);
    setFormData({
      staff_code: staff.staff_code || '',
      name: staff.name || '',
      dept: staff.dept || 'Office Staff',
      role: staff.role || 'អ្នកគ្រប់គ្រង',
      base_salary: staff.base_salary || '',
      allowance: staff.allowance || 0,
      bank_account: staff.bank_account || '',
      hired_date: staff.hired_date ? staff.hired_date.substring(0, 10) : ''
    });
    setIsModalOpen(true);
  };

  // មើលព័ត៌មានលម្អិត (View Details)
  const handleViewDetails = (staff) => {
    setSelectedStaff(staff);
    setIsViewModalOpen(true);
  };

  // រក្សាទុក (Create ឬ Update បុគ្គលិក)
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditing) {
        await updateStaff(currentStaffId, formData);
      } else {
        await createStaff(formData);
      }
      setIsModalOpen(false);
      fetchStaffs();
    } catch (err) {
      console.error("Error saving staff:", err);
    }
  };

  // លុបបុគ្គលិក (Delete Staff)
  const handleDeleteStaff = async (id) => {
    if (window.confirm("តើអ្នកពិតជាចង់លុបទិន្នន័យបុគ្គលិកនេះមែនទេ?")) {
      try {
        await deleteStaff(id);
        fetchStaffs();
      } catch (err) {
        console.error("Error deleting staff:", err);
      }
    }
  };

  // បន្ថែមច្បាប់សម្រាក
  const handleLeaveSubmit = async (e) => {
    e.preventDefault();
    try {
      await createStaffLeave(leaveFormData);
      setIsLeaveModalOpen(false);
      fetchPayroll();
      setLeaveFormData({
        staff_id: '',
        leave_type: 'Annual Leave',
        start_date: '',
        end_date: '',
        total_days: 1,
        reason: '',
        status: 'Approved'
      });
    } catch (err) {
      console.error("Error creating staff leave:", err);
    }
  };

  // លុបច្បាប់សម្រាក (Delete Leave)
  const handleDeleteLeave = async (id) => {
    if (window.confirm("តើអ្នកពិតជាចង់លុបច្បាប់សម្រាកនេះមែនទេ?")) {
      try {
        await deleteStaffLeave(id);
        fetchPayroll();
      } catch (err) {
        console.error("Error deleting staff leave:", err);
      }
    }
  };

  const filteredStaffs = staffData.filter(staff =>
    staff.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    staff.staff_code.includes(searchTerm)
  );

  const totalPayrollAmount = payrollData.reduce((acc, curr) => acc + Number(curr.net_salary || 0), 0);
  const totalDeductionAmount = payrollData.reduce((acc, curr) => acc + Number(curr.total_deduction || 0), 0);

  return (
    <div className="p-8 bg-gradient-to-br from-slate-50 via-slate-100 to-blue-50/30 min-h-screen font-sans text-slate-700">
      
      {/* Header Dashboard */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <span className="p-2.5 bg-blue-600 text-white rounded-2xl shadow-lg shadow-blue-200">
              <Users size={24} />
            </span>
            ប្រព័ន្ធគ្រប់គ្រងបុគ្គលិក និងប្រាក់ខែ
          </h1>
          <p className="text-slate-500 text-sm mt-1">គ្រប់គ្រងវត្តមាន គណនាកាត់ប្រាក់ខែ និងព័ត៌មានបុគ្គលិកស្វ័យប្រវត្តិ CAMPURE</p>
        </div>
        
        <div className="flex items-center gap-3 bg-white p-1.5 rounded-2xl shadow-sm border border-slate-200/80">
          <button 
            onClick={() => handleTabChange('staffs')}
            className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${activeTab === 'staffs' ? 'bg-blue-600 text-white shadow-md shadow-blue-200' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            បញ្ជីបុគ្គលិក
          </button>
          <button 
            onClick={() => handleTabChange('payroll')}
            className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${activeTab === 'payroll' ? 'bg-blue-600 text-white shadow-md shadow-blue-200' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            របាយការណ៍ប្រាក់ខែ (ខែ ៧)
          </button>
          <button 
            onClick={handleOpenAddModal}
            className="flex items-center gap-2 bg-emerald-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200 cursor-pointer ml-2"
          >
            <UserPlus size={18} /> បន្ថែមបុគ្គលិកថ្មី
          </button>
        </div>
      </div>

      {/* Tabs Content */}
      {activeTab === 'staffs' ? (
        <div className="space-y-6">
          {/* Search Bar */}
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200/80 flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-3.5 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="ស្វែងរកតាមឈ្មោះ ឬ លេខកូដបុគ្គលិក (Staff Code)..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-11 pr-4 outline-none focus:ring-2 focus:ring-blue-500/20 text-sm transition-all"
              />
            </div>
            <div className="text-xs font-bold text-slate-400 px-4">
              សរុបបុគ្គលិក: <span className="text-blue-600 text-base">{staffData.length}</span> នាក់
            </div>
          </div>

          {/* Table Staffs */}
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50/80 text-slate-400 text-xs uppercase font-extrabold tracking-wider border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4">បុគ្គលិក</th>
                  <th className="px-6 py-4">ផ្នែក និងតួនាទី</th>
                  <th className="px-6 py-4">ប្រាក់ខែគោល</th>
                  <th className="px-6 py-4">ប្រាក់ឧបត្ថម្ភ</th>
                  <th className="px-6 py-4">ថ្ងៃចូលធ្វើការ</th>
                  <th className="px-6 py-4 text-center">សកម្មភាព</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {loading ? (
                  <tr><td colSpan="6" className="text-center py-12 text-slate-400 font-medium">កំពុងទាញយកទិន្នន័យ...</td></tr>
                ) : filteredStaffs.length > 0 ? (
                  filteredStaffs.map((staff) => (
                    <tr key={staff.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-black text-sm shadow-inner">
                            {staff.name.substring(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-bold text-slate-800">{staff.name}</p>
                            <p className="text-xs text-slate-400 font-medium">ID: #{staff.staff_code}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-0.5">
                          <p className="font-semibold text-slate-700 flex items-center gap-1.5"><Shield size={14} className="text-blue-500"/> {staff.role}</p>
                          <p className="text-xs text-slate-400">{staff.dept}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-bold text-emerald-600 text-base">
                        ${Number(staff.base_salary).toFixed(2)}
                      </td>
                      <td className="px-6 py-4 text-slate-600 font-medium">
                        ${Number(staff.allowance || 0).toFixed(2)}
                      </td>
                      <td className="px-6 py-4 text-slate-500 text-xs font-medium">
                        {staff.hired_date ? new Date(staff.hired_date).toLocaleDateString() : 'N/A'}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          {/* មុខងារ View Details */}
                          <button 
                            onClick={() => handleViewDetails(staff)}
                            className="p-2 bg-slate-100 text-slate-600 hover:bg-blue-50 hover:text-blue-600 rounded-xl transition-all cursor-pointer"
                            title="មើលព័ត៌មានលម្អិត"
                          >
                            <Eye size={16} />
                          </button>
                          {/* មុខងារ Update / Edit */}
                          <button 
                            onClick={() => handleOpenEditModal(staff)}
                            className="p-2 bg-slate-100 text-slate-600 hover:bg-amber-50 hover:text-amber-600 rounded-xl transition-all cursor-pointer"
                            title="កែប្រែ"
                          >
                            <Edit3 size={16} />
                          </button>
                          {/* មុខងារ Delete */}
                          <button 
                            onClick={() => handleDeleteStaff(staff.id)}
                            className="p-2 bg-slate-100 text-slate-600 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all cursor-pointer"
                            title="លុប"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan="6" className="text-center py-12 text-slate-400">រកមិនឃើញទិន្នន័យបុគ្គលិកទេ</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Tab របាយការណ៍ប្រាក់ខែ និងកាត់ប្រាក់ */
        <div className="space-y-6">
          
          {/* Metric Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm flex items-center gap-4">
              <div className="p-4 bg-emerald-50 text-emerald-600 rounded-2xl">
                <DollarSign size={24} />
              </div>
              <div>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">ប្រាក់ខែសរុបត្រូវបើក</p>
                <h3 className="text-2xl font-black text-slate-800 mt-0.5">${totalPayrollAmount.toFixed(2)}</h3>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm flex items-center gap-4">
              <div className="p-4 bg-red-50 text-red-600 rounded-2xl">
                <TrendingDown size={24} />
              </div>
              <div>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">ប្រាក់កាត់សរុប (អវត្តមាន)</p>
                <h3 className="text-2xl font-black text-red-600 mt-0.5">-${totalDeductionAmount.toFixed(2)}</h3>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm flex items-center gap-4">
              <div className="p-4 bg-amber-50 text-amber-600 rounded-2xl">
                <FileText size={24} />
              </div>
              <div>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">សំណើសុំច្បាប់សម្រាក</p>
                <h3 className="text-2xl font-black text-slate-800 mt-0.5">{leavesData.length} នាក់</h3>
              </div>
            </div>
          </div>

          {/* Payroll Table */}
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 overflow-hidden">
            <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-slate-800 text-base">តារាងគណនាកាត់ប្រាក់ខែប្រចាំខែ ០៧ ឆ្នាំ ២០២៦</h3>
                <p className="text-xs text-slate-400">គណនាតាមចំនួនថ្ងៃអវត្តមាន (Absent) និងច្បាប់សម្រាកស្វ័យប្រវត្តិ</p>
              </div>
            </div>
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 text-slate-400 text-xs uppercase font-extrabold tracking-wider border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4">បុគ្គលិក</th>
                  <th className="px-6 py-4">ប្រាក់ខែគោល</th>
                  <th className="px-6 py-4 text-center">ថ្ងៃអត់មក (Absent)</th>
                  <th className="px-6 py-4 text-red-500">ប្រាក់ត្រូវកាត់</th>
                  <th className="px-6 py-4 text-emerald-600 font-bold">ប្រាក់ខែទទួលបានចុងក្រោយ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {loading ? (
                  <tr><td colSpan="5" className="text-center py-12 text-slate-400">កំពុងគណនាប្រាក់ខែ...</td></tr>
                ) : payrollData.length > 0 ? (
                  payrollData.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-6 py-4">
                        <p className="font-bold text-slate-800">{row.name}</p>
                        <p className="text-xs text-slate-400">ID: #{row.staff_code} | {row.dept}</p>
                      </td>
                      <td className="px-6 py-4 font-semibold text-slate-600">${Number(row.base_salary).toFixed(2)}</td>
                      <td className="px-6 py-4 text-center">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${row.absent_days > 0 ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-600'}`}>
                          {row.absent_days || 0} ថ្ងៃ
                        </span>
                      </td>
                      <td className="px-6 py-4 font-bold text-red-500">
                        -${Number(row.total_deduction || 0).toFixed(2)}
                      </td>
                      <td className="px-6 py-4 font-black text-emerald-600 text-base">
                        ${Number(row.net_salary).toFixed(2)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan="5" className="text-center py-12 text-slate-400">គ្មានទិន្នន័យប្រាក់ខែសម្រាប់ខែនេះទេ</td></tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Staff Leaves Table */}
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 overflow-hidden">
            <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-slate-800 text-base">បញ្ជីស្នើសុំច្បាប់សម្រាកប្រចាំខែ ០៧</h3>
                <p className="text-xs text-slate-400">ទិន្នន័យពីតារាង staff_leaves</p>
              </div>
              <button 
                onClick={() => setIsLeaveModalOpen(true)}
                className="flex items-center gap-2 bg-amber-600 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-amber-700 transition-all cursor-pointer shadow-md shadow-amber-200"
              >
                <Calendar size={15} /> + បន្ថែមច្បាប់សម្រាក
              </button>
            </div>
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 text-slate-400 text-xs uppercase font-extrabold tracking-wider border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4">បុគ្គលិក</th>
                  <th className="px-6 py-4">ប្រភេទច្បាប់សម្រាក</th>
                  <th className="px-6 py-4">កាលបរិច្ឆេទ</th>
                  <th className="px-6 py-4 text-center">ចំនួនថ្ងៃ</th>
                  <th className="px-6 py-4">មូលហេតុ</th>
                  <th className="px-6 py-4 text-center">សកម្មភាព</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {leavesData.length > 0 ? (
                  leavesData.map((leave) => (
                    <tr key={leave.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-6 py-4 font-bold text-slate-800">{leave.name} (#{leave.staff_code})</td>
                      <td className="px-6 py-4"><span className="px-3 py-1 bg-amber-100 text-amber-700 rounded-lg text-xs font-bold">{leave.leave_type}</span></td>
                      <td className="px-6 py-4 text-xs text-slate-500 font-medium">{leave.start_date?.substring(0, 10)} ដល់ {leave.end_date?.substring(0, 10)}</td>
                      <td className="px-6 py-4 text-center font-bold text-slate-700">{leave.total_days} ថ្ងៃ</td>
                      <td className="px-6 py-4 text-xs text-slate-500">{leave.reason}</td>
                      <td className="px-6 py-4 text-center">
                        <button 
                          onClick={() => handleDeleteLeave(leave.id)}
                          className="p-2 bg-slate-100 text-slate-600 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all cursor-pointer"
                          title="លុបច្បាប់សម្រាក"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan="6" className="text-center py-10 text-slate-400">គ្មានទិន្នន័យច្បាប់សម្រាកក្នុងខែនេះទេ</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal បន្ថែម / កែប្រែបុគ្គលិក (Create & Update Modal) */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl w-full max-w-lg p-6 shadow-2xl space-y-6">
            <div className="flex justify-between items-center border-b pb-4">
              <h2 className="text-lg font-bold text-slate-800">
                {isEditing ? 'កែប្រែព័ត៌មានបុគ្គលិក' : 'បន្ថែមបុគ្គលិកថ្មីចូលប្រព័ន្ធ'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="p-2 text-slate-400 hover:bg-slate-100 rounded-full cursor-pointer">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">លេខកូដបុគ្គលិក (Staff ID/Code)</label>
                  <input type="text" name="staff_code" required placeholder="ឧ. 1 ឬ 25" value={formData.staff_code} onChange={handleChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">ឈ្មោះពេញ</label>
                  <input type="text" name="name" required placeholder="បញ្ចូលឈ្មោះ" value={formData.name} onChange={handleChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">ផ្នែក (Department)</label>
                  <input type="text" name="dept" placeholder="Office Staff" value={formData.dept} onChange={handleChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">តួនាទី</label>
                  <input type="text" name="role" placeholder="អ្នកគ្រប់គ្រង" value={formData.role} onChange={handleChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">ប្រាក់ខែគោល ($)</label>
                  <input type="number" step="0.01" name="base_salary" required placeholder="500.00" value={formData.base_salary} onChange={handleChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">ប្រាក់ឧបត្ថម្ភ ($)</label>
                  <input type="number" step="0.01" name="allowance" placeholder="0.00" value={formData.allowance} onChange={handleChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">ថ្ងៃចូលធ្វើការ</label>
                <input type="date" name="hired_date" value={formData.hired_date} onChange={handleChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm" />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 text-sm cursor-pointer">
                  បោះបង់
                </button>
                <button type="submit" className="px-5 py-2.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 text-sm shadow-md cursor-pointer">
                  {isEditing ? 'ធ្វើបច្ចុប្បន្នភាព' : 'រក្សាទុក'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal មើលព័ត៌មានលម្អិតបុគ្គលិក (View Details Modal) */}
      {isViewModalOpen && selectedStaff && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-6">
            <div className="flex justify-between items-center border-b pb-4">
              <h2 className="text-lg font-bold text-slate-800">ព័ត៌មានលម្អិតបុគ្គលិក</h2>
              <button onClick={() => setIsViewModalOpen(false)} className="p-2 text-slate-400 hover:bg-slate-100 rounded-full cursor-pointer">
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4 text-sm">
              <div className="flex items-center gap-4 bg-blue-50/50 p-4 rounded-2xl">
                <div className="w-14 h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-black text-lg shadow-md">
                  {selectedStaff.name.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">{selectedStaff.name}</h3>
                  <p className="text-xs text-blue-600 font-semibold">Staff Code: #{selectedStaff.staff_code}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-2xl">
                <div>
                  <p className="text-xs text-slate-400 font-bold">ផ្នែក (Department)</p>
                  <p className="font-semibold text-slate-700 mt-0.5">{selectedStaff.dept || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-bold">តួនាទី (Role)</p>
                  <p className="font-semibold text-slate-700 mt-0.5">{selectedStaff.role || 'N/A'}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-2xl">
                <div>
                  <p className="text-xs text-slate-400 font-bold">ប្រាក់ខែគោល</p>
                  <p className="font-bold text-emerald-600 text-base mt-0.5">${Number(selectedStaff.base_salary).toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-bold">ប្រាក់ឧបត្ថម្ភ</p>
                  <p className="font-semibold text-slate-700 text-base mt-0.5">${Number(selectedStaff.allowance || 0).toFixed(2)}</p>
                </div>
              </div>

              <div>
                <p className="text-xs text-slate-400 font-bold">ថ្ងៃចូលធ្វើការ</p>
                <p className="font-medium text-slate-700 mt-0.5">
                  {selectedStaff.hired_date ? new Date(selectedStaff.hired_date).toLocaleDateString() : 'N/A'}
                </p>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t">
              <button type="button" onClick={() => setIsViewModalOpen(false)} className="px-5 py-2.5 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 text-sm cursor-pointer w-full">
                បិទ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal បន្ថែមច្បាប់សម្រាក */}
      {isLeaveModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl w-full max-w-lg p-6 shadow-2xl space-y-6">
            <div className="flex justify-between items-center border-b pb-4">
              <h2 className="text-lg font-bold text-slate-800">បន្ថែមសេចក្តីស្នើសុំច្បាប់សម្រាក</h2>
              <button onClick={() => setIsLeaveModalOpen(false)} className="p-2 text-slate-400 hover:bg-slate-100 rounded-full cursor-pointer">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleLeaveSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">ជ្រើសរើសបុគ្គលិក</label>
                <select name="staff_id" required value={leaveFormData.staff_id} onChange={handleLeaveChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm">
                  <option value="">-- ជ្រើសរើសបុគ្គលិក --</option>
                  {staffData.map(s => (
                    <option key={s.id} value={s.id}>{s.name} (ID: #{s.staff_code})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">ប្រភេទច្បាប់សម្រាក</label>
                  <select name="leave_type" value={leaveFormData.leave_type} onChange={handleLeaveChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm">
                    <option value="Annual Leave">Annual Leave (ច្បាប់ប្រចាំឆ្នាំ)</option>
                    <option value="Sick Leave">Sick Leave (ច្បាប់ឈឺ)</option>
                    <option value="Unpaid Leave">Unpaid Leave (ច្បាប់អត់ប្រាក់ខែ)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">ចំនួនថ្ងៃសម្រាក</label>
                  <input type="number" step="0.5" name="total_days" required value={leaveFormData.total_days} onChange={handleLeaveChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">ថ្ងៃចាប់ផ្តើម</label>
                  <input type="date" name="start_date" required value={leaveFormData.start_date} onChange={handleLeaveChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">ថ្ងៃបញ្ចប់</label>
                  <input type="date" name="end_date" required value={leaveFormData.end_date} onChange={handleLeaveChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">មូលហេតុ</label>
                <textarea name="reason" rows="3" placeholder="បញ្ជាក់មូលហេតុ..." value={leaveFormData.reason} onChange={handleLeaveChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm"></textarea>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button type="button" onClick={() => setIsLeaveModalOpen(false)} className="px-5 py-2.5 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 text-sm cursor-pointer">
                  បោះបង់
                </button>
                <button type="submit" className="px-5 py-2.5 bg-amber-600 text-white rounded-xl font-bold hover:bg-amber-700 text-sm shadow-md cursor-pointer">
                  រក្សាទុកច្បាប់សម្រាក
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default StaffManagement;