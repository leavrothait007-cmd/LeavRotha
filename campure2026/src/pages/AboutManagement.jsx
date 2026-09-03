import React, { useState } from 'react';

const AboutManagement = () => {
  // Mock State សម្រាប់គ្រប់គ្រងព័ត៌មានក្រុមហ៊ុន ឬអ្នកគ្រប់គ្រង
  const [aboutInfo, setAboutInfo] = useState({
    title: "អំពីក្រុមហ៊ុន CAMPURE CO., LTD.",
    subtitle: "ผู้นำด้านระบบน้ำดื่มและเครื่องกรองน้ำมาตรฐานสากล",
    description: "CAMPURE CO., LTD. គឺជាក្រុមហ៊ុនឈានមុខគេក្នុងការផ្តល់ជូននូវដំណោះស្រាយ និងប្រព័ន្ធទឹកស្អាត ព្រមទាំងเครื่องกรองน้ำที่มีคุณภาพสูงសម្រាប់គេហដ្ឋាន និងការិយាល័យ។",
    managerName: "ท่าน  CEO Name",
    managerPosition: "ប្រធាននាយកប្រតិបត្តិ (CEO)",
    image: ""
  });

  const [isEditing, setIsEditing] = useState(false);

  const handleChange = (e) => {
    setAboutInfo({ ...aboutInfo, [e.target.name]: e.target.value });
  };

  const handleSave = (e) => {
    e.preventDefault();
    setIsEditing(false);
    alert("រក្សាទុកព័ត៌មានជោគជ័យ!");
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 bg-gray-50 min-h-screen">
      
      {/* Header Title */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">គ្រប់គ្រងព័ត៌មានក្រុមហ៊ុន / អ្នកគ្រប់គ្រង</h1>
          <p className="text-sm text-gray-500">កែសម្រួលមាតិកាទំព័រ About Us របស់វេបសាយ</p>
        </div>
        <button
          onClick={() => setIsEditing(!isEditing)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-all"
        >
          {isEditing ? "បោះបង់" : "កែប្រែព័ត៌មាន"}
        </button>
      </div>

      {/* Main Content Form / Preview */}
      <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
        {!isEditing ? (
          /* Preview Section */
          <div className="space-y-6">
            <div className="border-b pb-4">
              <span className="text-xs font-semibold text-blue-600 uppercase tracking-wider">Company Profile</span>
              <h2 className="text-3xl font-bold text-gray-900 mt-1">{aboutInfo.title}</h2>
              <p className="text-lg text-gray-600 mt-1">{aboutInfo.subtitle}</p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-2">បរិយាយក្រុមហ៊ុន</h3>
              <p className="text-gray-700 leading-relaxed bg-gray-50 p-4 rounded-lg border">
                {aboutInfo.description}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t">
              <div>
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-1">ឈ្មោះអ្នកគ្រប់គ្រង / CEO</h3>
                <p className="text-xl font-bold text-gray-800">{aboutInfo.managerName}</p>
                <p className="text-sm text-gray-500">{aboutInfo.managerPosition}</p>
              </div>
            </div>
          </div>
        ) : (
          /* Edit Form Section */
          <form onSubmit={handleSave} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">ចំណងជើងធំ (Title)</label>
                <input
                  type="text"
                  name="title"
                  value={aboutInfo.title}
                  onChange={handleChange}
                  className="border border-gray-300 p-3 w-full rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">ចំណងជើងរង (Subtitle)</label>
                <input
                  type="text"
                  name="subtitle"
                  value={aboutInfo.subtitle}
                  onChange={handleChange}
                  className="border border-gray-300 p-3 w-full rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">បរិយាយលម្អិត (Description)</label>
              <textarea
                name="description"
                rows="4"
                value={aboutInfo.description}
                onChange={handleChange}
                className="border border-gray-300 p-3 w-full rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">ឈ្មោះអ្នកគ្រប់គ្រង (Manager / CEO)</label>
                <input
                  type="text"
                  name="managerName"
                  value={aboutInfo.managerName}
                  onChange={handleChange}
                  className="border border-gray-300 p-3 w-full rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">តួនាទី (Position)</label>
                <input
                  type="text"
                  name="managerPosition"
                  value={aboutInfo.managerPosition}
                  onChange={handleChange}
                  className="border border-gray-300 p-3 w-full rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-4 pt-4 border-t">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-6 py-2.5 rounded-lg font-medium transition-all"
              >
                បោះបង់
              </button>
              <button
                type="submit"
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-2.5 rounded-lg font-medium transition-all shadow-sm"
              >
                រក្សាទុកការផ្លាស់ប្តូរ
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default AboutManagement;