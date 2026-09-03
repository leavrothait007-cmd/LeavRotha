import React, { useState } from 'react';

const CareerForm = ({ onSave }) => {
  const [formData, setFormData] = useState({
    title: '',
    department: '',
    description: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    // ហៅមុខងារ onSave ដែលយើងនឹងកំណត់ក្នុង App.jsx
    onSave(formData);
    // លុបទិន្នន័យចេញពី Form បន្ទាប់ពី Save រួច
    setFormData({ title: '', department: '', description: '' });
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
      <h3 className="text-lg font-bold mb-4 text-[#005191]">Add New Career Opportunity</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Job Title</label>
          <input 
            className="w-full p-2 mt-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            value={formData.title}
            onChange={(e) => setFormData({...formData, title: e.target.value})}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Department</label>
          <input 
            className="w-full p-2 mt-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            value={formData.department}
            onChange={(e) => setFormData({...formData, department: e.target.value})}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Description</label>
          <textarea 
            className="w-full p-2 mt-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            rows="4"
            value={formData.description}
            onChange={(e) => setFormData({...formData, description: e.target.value})}
            required
          />
        </div>
        <button 
          type="submit" 
          className="w-full bg-[#005191] text-white py-2 rounded-lg font-bold hover:bg-blue-800 transition"
        >
          Publish Career
        </button>
      </form>
    </div>
  );
};

export default CareerForm;