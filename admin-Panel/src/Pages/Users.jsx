import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import {
  Plus, Search, Edit2, Trash2, X, Eye, EyeOff,
  Shield, Mail, CheckCircle2, KeyRound, Clock, RefreshCw
} from 'lucide-react';

const API_URL = 'http://localhost:5000/api/users';

const formatCambodiaDateTime = (dateValue) => {
  if (!dateValue) return '';
  const raw = String(dateValue).trim();
  const normalized = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(raw)
    ? `${raw.replace(' ', 'T')}Z`
    : raw;

  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return raw;

  return date
    .toLocaleString('en-GB', {
      timeZone: 'Asia/Phnom_Penh',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    })
    .replace(',', '');
};

export default function UsersManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');

  // States សម្រាប់ Modal Form
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // State សម្រាប់ទិន្នន័យក្នុង Form (ត្រូវតាម Database)
  const initialFormState = {
    username: '',
    password: '',
    confirmPassword: '',
    role: 'sales',
    staff_id: ''
  };
  const [formData, setFormData] = useState(initialFormState);

  const getAuthConfig = () => {
    const token = sessionStorage.getItem('token');
    return token
      ? { headers: { Authorization: `Bearer ${token}` } }
      : { headers: {} };
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setApiError('');
      const response = await axios.get(API_URL, getAuthConfig());
      if (response.data?.success && Array.isArray(response.data.users)) {
        setUsers(response.data.users);
      } else if (Array.isArray(response.data)) {
        setUsers(response.data);
      } else {
        setUsers([]);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      setApiError(
        error.response?.data?.message ||
        'មិនអាចទាញយកទិន្នន័យអ្នកប្រើប្រាស់បានទេ! សូមពិនិត្យ Backend និង Session Login។'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (user = null) => {
    setErrors({});
    setApiError('');
    setSuccessMsg('');
    setShowPassword(false);

    if (user) {
      if (user.id === 1 || user.role === 'admin') {
        setApiError('សេចក្តីជូនដំណឹងសុវត្ថិភាព៖ មិនអាចកែប្រែគណនី Admin គោលបានទេ!');
        return;
      }
      setEditingUser(user);
      setFormData({
        username: user.username || '',
        password: '',
        confirmPassword: '',
        role: user.role || 'sales',
        staff_id: user.staff_id || ''
      });
    } else {
      setEditingUser(null);
      setFormData(initialFormState);
    }
    setIsModalOpen(true);
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.username.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.username)) {
      newErrors.username = 'សូមបញ្ចូលអ៊ីម៉ែល (Username) ឱ្យបានត្រឹមត្រូវ';
    }

    if (!editingUser || formData.password) {
      if (!formData.password || formData.password.length < 6) {
        newErrors.password = 'ពាក្យសម្ងាត់ត្រូវមានយ៉ាងតិច ៦ តួអក្សរ';
      }
      if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = 'ពាក្យសម្ងាត់ទាំងពីរមិនដូចគ្នាទេ';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    if (formData.role === 'admin') {
      setApiError('កំហុសសុវត្ថិភាព៖ មិនអនុញ្ញាតឱ្យកំណត់តួនាទីជា admin ទេ។');
      return;
    }

    try {
      setApiError('');
      if (editingUser) {
        await axios.put(`${API_URL}/${editingUser.id}`, formData, getAuthConfig());
        setSuccessMsg('កែប្រែគណនីបានជោគជ័យ!');
      } else {
        await axios.post(API_URL, formData, getAuthConfig());
        setSuccessMsg('បង្កើតគណនីថ្មីបានជោគជ័យ!');
      }
      setIsModalOpen(false);
      fetchUsers();
    } catch (error) {
      setApiError(error.response?.data?.message || 'មានបញ្ហាក្នុងការរក្សាទុកទិន្នន័យ!');
    }
  };

  const handleDelete = async (id, role) => {
    if (id === 1 || role === 'admin') {
      setApiError('អសុវត្ថិភាព៖ មិនអាចលុបគណនី Admin គោលបានទេ!');
      return;
    }
    if (window.confirm('តើអ្នកពិតជាចង់លុបគណនីអ្នកប្រើប្រាស់នេះមែនទេ?')) {
      try {
        setApiError('');
        await axios.delete(`${API_URL}/${id}`, getAuthConfig());
        setSuccessMsg('លុបគណនីបានជោគជ័យ!');
        fetchUsers();
      } catch (error) {
        setApiError(error.response?.data?.message || 'បរាជ័យក្នុងការលុបគណនី!');
      }
    }
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case 'admin':
        return { label: 'Admin (ម្ចាស់ប្រព័ន្ធ)', style: 'bg-purple-100 text-purple-700 border-purple-200' };
      case 'administration':
        return { label: 'Administration (រដ្ឋបាល)', style: 'bg-blue-100 text-blue-700 border-blue-200' };
      case 'stock':
        return { label: 'Stock (គ្រប់គ្រងស្តុក)', style: 'bg-amber-100 text-amber-700 border-amber-200' };
      case 'sales':
        return { label: 'Sales (ផ្នែកលក់)', style: 'bg-emerald-100 text-emerald-700 border-emerald-200' };
      default:
        return { label: role, style: 'bg-gray-100 text-gray-700 border-gray-200' };
    }
  };

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesSearch =
        (user.username || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (user.full_name && user.full_name.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesRole = roleFilter === 'All' || user.role === roleFilter;
      return matchesSearch && matchesRole;
    });
  }, [users, searchTerm, roleFilter]);

  return (
    <div className="p-6 md:p-8 bg-gray-50 min-h-screen font-sans">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            Users Management
            <span className="text-xs bg-blue-50 text-blue-700 px-2.5 py-1 rounded-full font-semibold">
              {users.length} Total
            </span>
          </h1>
          <p className="text-sm text-gray-500 mt-1">គ្រប់គ្រងគណនី Login និងសិទ្ធិប្រើប្រាស់ប្រព័ន្ធ CAMPURE</p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={fetchUsers}
            disabled={loading}
            className="flex items-center gap-1.5 bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer"
            title="Refresh"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={() => handleOpenModal()}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl font-medium shadow-sm transition-all cursor-pointer"
          >
            <Plus size={18} />
            <span>Add New User</span>
          </button>
        </div>
      </div>

      {/* Success Banner */}
      {successMsg && (
        <div className="mb-4 p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm rounded-xl flex items-center justify-between">
          <span>{successMsg}</span>
          <button type="button" onClick={() => setSuccessMsg('')} className="text-emerald-600 hover:text-emerald-800">
            <X size={16} />
          </button>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="bg-white p-4 rounded-t-2xl border border-b-0 border-gray-100 flex flex-col sm:flex-row justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="ស្វែងរកតាមអ៊ីម៉ែល ឬឈ្មោះបុគ្គលិក..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:border-blue-500 outline-none transition"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500">តួនាទី (Role):</span>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-700 outline-none focus:border-blue-500"
          >
            <option value="All">ទាំងអស់ (All)</option>
            <option value="admin">Admin</option>
            <option value="administration">Administration</option>
            <option value="stock">Stock</option>
            <option value="sales">Sales</option>
          </select>
        </div>
      </div>

      {/* API Error Banner */}
      {apiError && (
        <div className="bg-red-50 border-x border-red-200 px-4 py-3 text-red-600 text-sm flex items-center justify-between">
          <span>{apiError}</span>
          <button type="button" onClick={() => setApiError('')} className="text-red-500 hover:text-red-700">
            <X size={16} />
          </button>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-b-2xl shadow-sm border border-gray-100 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50/80 text-gray-600 text-xs uppercase tracking-wider border-b border-gray-100">
              <th className="p-4">ID</th>
              <th className="p-4">គណនី Login (Email)</th>
              <th className="p-4">បុគ្គលិកពាក់ព័ន្ធ (Staff Name)</th>
              <th className="p-4">តួនាទី (Role)</th>
              <th className="p-4">ថ្ងៃបង្កើត</th>
              <th className="p-4 text-center">សកម្មភាព</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-sm">
            {filteredUsers.length > 0 ? (
              filteredUsers.map((user) => {
                const badge = getRoleBadge(user.role);
                const hasDistinctStaffName =
                  user.full_name &&
                  String(user.full_name).trim() !== '' &&
                  String(user.full_name).trim() !== String(user.username).trim();

                return (
                  <tr key={user.id} className="hover:bg-blue-50/30 transition-colors">
                    <td className="p-4 font-mono text-gray-500">#{user.id}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-2.5">
                        <Mail size={16} className="text-blue-500" />
                        <span className="font-semibold text-gray-900">{user.username}</span>
                      </div>
                    </td>
                    <td className="p-4 text-gray-700 font-medium">
                      {hasDistinctStaffName ? (
                        user.full_name
                      ) : (
                        <span className="text-gray-400 italic">មិនមានទិន្នន័យបុគ្គលិក</span>
                      )}
                    </td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold border inline-flex items-center gap-1 ${badge.style}`}>
                        <Shield size={12} />
                        {badge.label}
                      </span>
                    </td>
                    <td className="p-4 text-gray-500 text-xs">
                      <div className="flex items-center gap-1">
                        <Clock size={13} className="text-gray-400" />
                        <span>{formatCambodiaDateTime(user.created_at)}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenModal(user)}
                          disabled={user.id === 1}
                          className={`p-2 rounded-lg transition ${user.id === 1 ? 'text-gray-300 cursor-not-allowed' : 'text-blue-600 hover:bg-blue-50'}`}
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(user.id, user.role)}
                          disabled={user.id === 1}
                          className={`p-2 rounded-lg transition ${user.id === 1 ? 'text-gray-300 cursor-not-allowed' : 'text-red-600 hover:bg-red-50'}`}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="6" className="p-8 text-center text-gray-400">
                  {loading ? 'កំពុងទាញទិន្នន័យ...' : 'មិនមានទិន្នន័យអ្នកប្រើប្រាស់ទេ។'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Form */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="bg-[#004a8f] px-6 py-4 flex justify-between items-center text-white">
              <div className="flex items-center gap-2.5">
                <KeyRound size={20} />
                <h2 className="text-lg font-bold">
                  {editingUser ? 'កែប្រែគណនី Login' : 'បង្កើតគណនី Login ថ្មី'}
                </h2>
              </div>
              <button type="button" onClick={() => setIsModalOpen(false)} className="p-1.5 hover:bg-white/20 rounded-lg">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {apiError && (
                <div className="p-3 bg-red-50 text-red-600 text-xs rounded-xl border border-red-200">
                  {apiError}
                </div>
              )}

              {/* Username / Email */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  អ៊ីម៉ែលសម្រាប់ Login (Username) <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  placeholder="staff@campure.com"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  className={`w-full px-3.5 py-2.5 border rounded-xl text-sm outline-none ${errors.username ? 'border-red-500' : 'border-gray-200 focus:border-blue-500'}`}
                />
                {errors.username && <p className="text-xs text-red-500 mt-1">{errors.username}</p>}
              </div>

              {/* Role Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  តួនាទីក្នុងប្រព័ន្ធ (Role) <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm bg-white outline-none focus:border-blue-500"
                >
                  <option value="administration">Administration (រដ្ឋបាល)</option>
                  <option value="stock">Stock (ឃ្លាំង)</option>
                  <option value="sales">Sales (ផ្នែកលក់)</option>
                </select>
              </div>

              {/* Staff ID Link (Optional) */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Staff ID ភ្ជាប់ជាមួយ (ID ពីតារាង staffs)
                </label>
                <input
                  type="number"
                  placeholder="ឧ. 1, 2 ឬ 3"
                  value={formData.staff_id}
                  onChange={(e) => setFormData({ ...formData, staff_id: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-blue-500"
                />
                <p className="text-[11px] text-gray-400 mt-1">
                  បំពេញ ID របស់បុគ្គលិកពីតារាង StaffManagement ដើម្បីឱ្យតារាងបង្ហាញឈ្មោះភ្ជាប់គ្នា។
                </p>
              </div>

              {/* Password */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    ពាក្យសម្ងាត់ {editingUser ? '(ទុកទំនេរបើមិនប្តូរ)' : <span className="text-red-500">*</span>}
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className={`w-full px-3.5 py-2.5 border rounded-xl text-sm outline-none ${errors.password ? 'border-red-500' : 'border-gray-200 focus:border-blue-500'}`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    បញ្ជាក់ពាក្យសម្ងាត់
                  </label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    className={`w-full px-3.5 py-2.5 border rounded-xl text-sm outline-none ${errors.confirmPassword ? 'border-red-500' : 'border-gray-200 focus:border-blue-500'}`}
                  />
                  {errors.confirmPassword && <p className="text-xs text-red-500 mt-1">{errors.confirmPassword}</p>}
                </div>
              </div>

              {/* Footer buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-100"
                >
                  បោះបង់
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm"
                >
                  <CheckCircle2 size={16} />
                  <span>រក្សាទុក</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}