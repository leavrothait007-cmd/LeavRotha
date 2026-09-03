import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom'; // ប្រើ NavLink ដើម្បីសម្គាល់ Active State
import { getNavItems } from "../services/api.js";

const Navbar = () => {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true); 

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      setLoading(true);
      const res = await getNavItems();
      setMenuItems(res.data);
    } catch (err) { 
      console.error(err); 
    } finally {
      setLoading(false); 
    }
  };

  const mainMenus = menuItems.filter(item => !item.parent_id || item.parent_id == 0);

  return (
    <nav className="sticky top-0 z-50 bg-white/70 backdrop-blur-md border-b border-white/20 shadow-sm transition-all duration-300">
      {loading ? (
        <div className="text-center py-4 text-gray-500 font-medium">កំពុងផ្ទុកទិន្នន័យ...</div>
      ) : (
        <ul className="flex justify-center items-center py-4">
          {mainMenus.map((main) => {
            const subMenus = menuItems.filter(item => item.parent_id == main.id);
            
            const isAdmin = main.link?.toLowerCase() === 'admin' || main.name?.toLowerCase() === 'admin';
            const isProduct = main.name?.toLowerCase() === 'products';
            // បន្ថែមការពិនិត្យសម្រាប់ Home
            const isHome = main.name?.toLowerCase() === 'home';

            return (
              <li key={main.id} className="relative group px-6">
                {/* Main Link */}
                {isAdmin ? (
                  <NavLink 
                    to="/admin" 
                    className={({ isActive }) => `relative uppercase font-bold tracking-wide text-sm transition-colors duration-300 flex items-center gap-1 ${isActive ? 'text-blue-600' : 'text-blue-600 hover:text-blue-800'}`}
                  >
                    {main.name}
                    <span className="absolute -bottom-5 left-0 w-0 h-0.5 bg-blue-600 transition-all duration-300 group-hover:w-full"></span>
                  </NavLink>
                ) : isProduct ? (
                  <NavLink 
                    to="/products"
                    className={({ isActive }) => `relative uppercase font-bold tracking-wide text-sm transition-colors duration-300 flex items-center gap-1 ${isActive ? 'text-blue-600' : 'text-gray-800 hover:text-blue-600'}`}
                  >
                    {main.name}
                    {subMenus.length > 0 && <span className="text-[10px] opacity-60">▼</span>}
                    <span className="absolute -bottom-5 left-0 w-0 h-0.5 bg-blue-600 transition-all duration-300 group-hover:w-full"></span>
                  </NavLink>
                ) : isHome ? (
                  /* បន្ថែមចំណុចនេះសម្រាប់ Home */
                  <NavLink 
                    to="/"
                    className={({ isActive }) => `relative uppercase font-bold tracking-wide text-sm transition-colors duration-300 flex items-center gap-1 ${isActive ? 'text-blue-600' : 'text-gray-800 hover:text-blue-600'}`}
                  >
                    {main.name}
                    <span className="absolute -bottom-5 left-0 w-0 h-0.5 bg-blue-600 transition-all duration-300 group-hover:w-full"></span>
                  </NavLink>
                ) : subMenus.length > 0 ? (
                  <NavLink 
                    to={`/page/${main.id}`}
                    className={({ isActive }) => `relative uppercase font-bold tracking-wide text-sm transition-colors duration-300 flex items-center gap-1 ${isActive ? 'text-blue-600' : 'text-gray-800 hover:text-blue-600'}`}
                  >
                    {main.name}
                    <span className="text-[10px] opacity-60">▼</span>
                    <span className="absolute -bottom-5 left-0 w-0 h-0.5 bg-blue-600 transition-all duration-300 group-hover:w-full"></span>
                  </NavLink>
                ) : (
                  <NavLink 
                    to={`/page/${main.id}`}
                    className={({ isActive }) => `relative uppercase font-bold tracking-wide text-sm transition-colors duration-300 flex items-center gap-1 ${isActive ? 'text-blue-600' : 'text-gray-800 hover:text-blue-600'}`}
                  >
                    {main.name}
                    <span className="absolute -bottom-5 left-0 w-0 h-0.5 bg-blue-600 transition-all duration-300 group-hover:w-full"></span>
                  </NavLink>
                )}

                {/* Dropdown Menu */}
                {subMenus.length > 0 && (
                  <ul className="absolute left-1/2 -translate-x-1/2 top-full mt-4 w-56 bg-white/95 backdrop-blur-md border border-gray-100 shadow-2xl rounded-xl py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 transform group-hover:translate-y-0 translate-y-2 z-50">
                    {subMenus.map((sub) => {
                      const isSubAdmin = sub.link?.toLowerCase() === 'admin' || sub.name?.toLowerCase() === 'admin';
                      const isSubProduct = sub.name?.toLowerCase() === 'products';

                      return (
                        <li key={sub.id}>
                          {isSubAdmin ? (
                            <NavLink 
                              to="/admin" 
                              className={({ isActive }) => `block px-6 py-2.5 text-sm font-medium transition-all duration-200 ${isActive ? 'text-blue-600 bg-blue-50' : 'text-blue-600 hover:bg-blue-50'}`}
                            >
                              {sub.name}
                            </NavLink>
                          ) : isSubProduct ? (
                             <NavLink 
                              to="/products" 
                              className={({ isActive }) => `block px-6 py-2.5 text-sm font-medium transition-all duration-200 ${isActive ? 'text-blue-600 bg-blue-50' : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50'}`}
                            >
                              {sub.name}
                            </NavLink>
                          ) : (
                            <NavLink 
                              to={`/page/${sub.id}`} 
                              className={({ isActive }) => `block px-6 py-2.5 text-sm font-medium transition-all duration-200 ${isActive ? 'text-blue-600 bg-blue-50' : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50'}`}
                            >
                              {sub.name}
                            </NavLink>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </nav>
  );
};

export default Navbar;