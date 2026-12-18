
import React from 'react';
import {
  Plus,
  LayoutDashboard,
  BriefcaseBusiness,
  Image,
  Package,
  Users,
  Settings,
  Layers,
  Warehouse,
  FileText,
  FolderOpen,
  ChevronRight
} from 'lucide-react';

const Header = ({
  title,
  onAddNew,
  addLabel = '+ Add New',
  showAddButton = true,
}) => {

  // Icon តាមឈ្មោះ Menu
  const getPageIcon = () => {
    const icons = {
      Dashboard: LayoutDashboard,
      'Career Opps': BriefcaseBusiness,
      'Career List': BriefcaseBusiness,
      Banners: Image,
      Categories: Layers,
      Products: Package,
      Stock: Warehouse,
      PageContent: FileText,
      'Page Content': FileText,
      MasterList: FolderOpen,
      StaffManagement: Users,
      Users: Users,
      Settings: Settings,
    };

    return icons[title] || LayoutDashboard;
  };

  const getSubtitle = () => {
    const subtitles = {
      Dashboard: 'Overview of your business activities',
      'Career Opps': 'Create and manage career opportunities',
      'Career List': 'View and manage job opportunities',
      Banners: 'Manage your website banners',
      Categories: 'Organize your product categories',
      Products: 'Manage your products and inventory',
      Stock: 'Monitor and manage stock information',
      'Page Content': 'Manage website page content',
      MasterList: 'Manage your master data',
      StaffManagement: 'Manage your staff information',
      Users: 'Manage system users and permissions',
      Settings: 'Configure your system preferences',
    };

    return subtitles[title] || 'Manage your CAMPURE dashboard';
  };

  const PageIcon = getPageIcon();

  return (
    <header className="
      w-full bg-white
      rounded-2xl
      border border-gray-200
      shadow-sm
      px-5 py-5 md:px-7 md:py-6
      mb-6
    ">

      <div className="
        flex flex-col sm:flex-row
        sm:items-center
        justify-between
        gap-5
      ">

        {/* LEFT: PAGE TITLE */}
        <div className="flex items-center gap-4 min-w-0">

          <div className="
            w-12 h-12 md:w-14 md:h-14
            rounded-xl
            bg-blue-50
            border border-blue-100
            flex items-center justify-center
            shrink-0
          ">
            <PageIcon
              size={25}
              strokeWidth={2.2}
              className="text-[#005191]"
            />
          </div>

          <div className="min-w-0">

            <div className="flex items-center gap-2 mb-1">

              <span className="
                text-[11px]
                font-semibold
                uppercase
                tracking-wider
                text-[#005191]
              ">
                CAMPURE ADMIN
              </span>

              <ChevronRight
                size={13}
                className="text-gray-400"
              />

              <span className="
                text-xs text-gray-400
                truncate
              ">
                {title}
              </span>

            </div>

            <h1 className="
              text-xl md:text-2xl
              font-bold
              text-gray-800
              tracking-tight
              truncate
            ">
              {title}
            </h1>

            <p className="
              text-xs md:text-sm
              text-gray-500
              mt-1
            ">
              {getSubtitle()}
            </p>

          </div>

        </div>

        {/* RIGHT: ACTION BUTTON */}
        {showAddButton && (

          <button
            type="button"
            onClick={onAddNew}
            className="
              group
              w-full sm:w-auto
              flex items-center justify-center
              gap-2
              px-6 py-3
              rounded-xl
              bg-[#005191]
              hover:bg-[#003D70]
              active:scale-[0.98]
              text-white
              text-sm font-semibold
              shadow-md shadow-blue-900/10
              hover:shadow-lg
              transition-all duration-200
              cursor-pointer
            "
          >

            <Plus
              size={19}
              strokeWidth={2.5}
              className="
                transition-transform
                group-hover:rotate-90
              "
            />

            <span>
              {addLabel.replace(/^\+\s*/, '')}
            </span>

          </button>

        )}

      </div>

    </header>
  );
};

export default Header;
