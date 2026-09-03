import React from 'react';
import { 
  FaTh, 
  FaBriefcase, 
  FaBox, 
  FaUser, 
  FaCog, 
  FaListUl, 
  FaImage, 
  FaDatabase,   
  FaUsersCog,
  FaFileAlt, // <-- បន្ថែម Icon សម្រាប់គ្រប់គ្រងមាតិកា Page Content
  FaSignOutAlt 
} from 'react-icons/fa'; 
import logoCampure from "../../assets/logo-campure.png";

const Sidebar = ({ activeTab, setActiveTab, onLogout }) => {
  const menu = [
    { name: 'Dashboard', icon: <FaTh /> },
    { name: 'Career Opps', icon: <FaBriefcase /> },
    { name: 'Banners', icon: <FaImage /> }, 
    { name: 'Categories', icon: <FaListUl /> },
    { name: 'Products', icon: <FaBox /> },
    { name: 'Page Content', icon: <FaFileAlt /> }, // <-- បន្ថែម Menu ថ្មីសម្រាប់គ្រប់គ្រងមាតិកា Menu នីមួយៗនៅទីនេះ
    { name: 'MasterList', icon: <FaDatabase /> },       
    { name: 'StaffManagement', icon: <FaUsersCog /> },  
    { name: 'Users', icon: <FaUser /> },
    { name: 'Settings', icon: <FaCog /> },
  ];

  return (
   <aside className="w-64 bg-[#005191] text-white p-6 h-screen sticky top-0 shadow-2xl flex flex-col justify-between overflow-y-auto">
      <div>
        {/* ផ្នែក LOGO រូបភាព */}
        <div className="flex items-center gap-3 mb-10 p-2 border-b border-blue-800 pb-6">
          <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center overflow-hidden shadow-lg border-2 border-white">
            <img 
              src={logoCampure} 
              alt="Campure Logo" 
              className="w-full h-full object-contain p-1" 
              onError={(e) => { e.target.style.display = 'none'; }}
            />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-wider leading-tight">CAMPURE</h1>
            <p className="text-[10px] text-blue-300 uppercase tracking-widest">CO., LTD.DASHBOARD</p>
          </div>
        </div>
        
        {/* ផ្នែក Navigation Menu */}
        <nav className="space-y-2">
          {menu.map((item) => (
            <button
              key={item.name} 
              onClick={() => setActiveTab(item.name)}
              className={`flex items-center gap-3 w-full p-3 rounded-xl transition-all duration-300 ${
                activeTab === item.name 
                  ? 'bg-blue-800/50 shadow-md border-l-4 border-yellow-400' 
                  : 'hover:bg-blue-800/30 border-l-4 border-transparent'
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              <span className="font-medium">{item.name}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* ផ្នែកប៊ូតុង Logout នៅខាងក្រោមបង្អស់នៃ Sidebar */}
      <div className="pt-6 border-t border-blue-800">
        <button
          onClick={() => {
            const confirmLogout = window.confirm("តើអ្នកប្រាកដថាចង់ចាកចេញមែនទេ?");
            if (confirmLogout) {
              onLogout();
            }
          }}
          className="flex items-center gap-3 w-full p-3 rounded-xl bg-red-500/20 text-red-300 hover:bg-red-500 hover:text-white transition-all duration-300"
        >
          <span className="text-lg"><FaSignOutAlt /></span>
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;