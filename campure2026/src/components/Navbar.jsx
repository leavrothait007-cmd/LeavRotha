
import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { getNavItems } from '../services/api.js';

const LOADING_TEXT = {
  km: 'កំពុងផ្ទុកទិន្នន័យ...',
  en: 'Loading menu...',
};

const STANDARD_MENU_LABELS = {
  home: { km: 'ទំព័រដើម', en: 'Home' },
  'about us': { km: 'អំពីយើង', en: 'About Us' },
  discount: { km: 'ការបញ្ចុះតម្លៃ', en: 'Discount' },
  'contact us': { km: 'ទំនាក់ទំនង', en: 'Contact Us' },
  blog: { km: 'ប្លុក', en: 'Blog' },
  products: { km: 'ផលិតផល', en: 'Products' },
  service: { km: 'សេវាកម្ម', en: 'Service' },
  services: { km: 'សេវាកម្ម', en: 'Services' },
  admin: { km: 'គ្រប់គ្រង', en: 'Admin' },
  careers: { km: 'ឱកាសការងារ', en: 'Careers' },
  'career': { km: 'ឱកាសការងារ', en: 'Careers' },
  'job opportunities': { km: 'ឱកាសការងារ', en: 'Job Opportunities' },
};

const hasValue = (v) =>
  v !== null && v !== undefined && String(v).trim() !== '';

const getMenuLabel = (item, lang) => {
  if (!item) return '';

  const suffix = lang === 'en' ? '_en' : '_km';
  const otherSuffix = lang === 'en' ? '_km' : '_en';

  if (hasValue(item[`name${suffix}`])) {
    return item[`name${suffix}`];
  }

  if (hasValue(item[`title${suffix}`])) {
    return item[`title${suffix}`];
  }

  const baseName = hasValue(item.name)
    ? item.name
    : hasValue(item.title)
    ? item.title
    : hasValue(item[`name${otherSuffix}`])
    ? item[`name${otherSuffix}`]
    : '';

  const mapped =
    STANDARD_MENU_LABELS[String(baseName).trim().toLowerCase()];

  if (mapped && mapped[lang]) {
    return mapped[lang];
  }

  return baseName;
};

const Navbar = ({ currentLang = 'km' }) => {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const lang = LOADING_TEXT[currentLang] ? currentLang : 'km';

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      setLoading(true);

      const res = await getNavItems();

      setMenuItems(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Navbar Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const mainMenus = menuItems.filter(
    (item) => !item.parent_id || item.parent_id == 0
  );

  // Identify special menu routes
  const getMenuRoute = (item) => {
    const name = String(item.name || item.title || '')
      .trim()
      .toLowerCase();

    const link = String(item.link || '')
      .trim()
      .toLowerCase();

    if (name === 'home' || name === 'ទំព័រដើម') {
      return '/';
    }

    if (name === 'products' || name === 'ផលិតផល') {
      return '/products';
    }

    if (
      name === 'careers' ||
      name === 'career' ||
      name === 'job opportunities' ||
      name === 'ឱកាសការងារ' ||
      link === 'careers' ||
      link === '/careers'
    ) {
      return '/careers';
    }

    if (name === 'admin' || link === 'admin') {
      return '/admin';
    }

    return `/page/${item.id}`;
  };

  const isSpecialActive = (route, isActive) => {
    if (route === '/careers') {
      return window.location.pathname === '/careers';
    }

    return isActive;
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/70 backdrop-blur-md border-b border-white/20 shadow-sm transition-all duration-300">

      {loading ? (
        <div className="text-center py-4 text-gray-500 font-medium">
          {LOADING_TEXT[lang]}
        </div>
      ) : (
        <ul className="flex justify-center items-center py-4 flex-wrap">

          {mainMenus.map((main) => {
            const subMenus = menuItems.filter(
              (item) => item.parent_id == main.id
            );

            const displayMainLabel = getMenuLabel(main, lang);
            const mainRoute = getMenuRoute(main);

            const isAdmin = mainRoute === '/admin';
            const isProduct = mainRoute === '/products';
            const isHome = mainRoute === '/';
            const isCareer = mainRoute === '/careers';

            return (
              <li
                key={main.id}
                className="relative group px-6"
              >

                {/* MAIN MENU */}

                <NavLink
                  to={mainRoute}
                  className={({ isActive }) => {
                    const active = isSpecialActive(
                      mainRoute,
                      isActive
                    );

                    return `relative uppercase font-bold tracking-wide text-sm transition-colors duration-300 flex items-center gap-1 ${
                      active || isAdmin
                        ? 'text-blue-600'
                        : 'text-gray-800 hover:text-blue-600'
                    }`;
                  }}
                >
                  {displayMainLabel}

                  {subMenus.length > 0 && (
                    <span className="text-[10px] opacity-60">
                      ▼
                    </span>
                  )}

                  <span className="absolute -bottom-5 left-0 w-0 h-0.5 bg-blue-600 transition-all duration-300 group-hover:w-full"></span>
                </NavLink>

                {/* DROPDOWN MENU */}

                {subMenus.length > 0 && (
                  <ul className="absolute left-1/2 -translate-x-1/2 top-full mt-4 w-56 bg-white/95 backdrop-blur-md border border-gray-100 shadow-2xl rounded-xl py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 transform group-hover:translate-y-0 translate-y-2 z-50">

                    {subMenus.map((sub) => {
                      const displaySubLabel = getMenuLabel(
                        sub,
                        lang
                      );

                      const subRoute = getMenuRoute(sub);

                      return (
                        <li key={sub.id}>
                          <NavLink
                            to={subRoute}
                            className={({ isActive }) => {
                              const active = isSpecialActive(
                                subRoute,
                                isActive
                              );

                              return `block px-6 py-2.5 text-sm font-medium transition-all duration-200 ${
                                active
                                  ? 'text-blue-600 bg-blue-50'
                                  : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50'
                              }`;
                            }}
                          >
                            {displaySubLabel}
                          </NavLink>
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
