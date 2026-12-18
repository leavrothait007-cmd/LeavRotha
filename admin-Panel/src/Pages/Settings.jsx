import React, { useState } from 'react';
import { 
  Building2, PhoneCall, MapPin, Briefcase, Globe, Share2, 
  Palette, Search, ShieldCheck, Coins, Bell, GitBranch, 
  FileText, Database, Save, CheckCircle2 
} from 'lucide-react';

export default function Settings() {
  const [activeTab, setActiveTab] = useState('profile');
  const [successMessage, setSuccessMessage] = useState('');

  // States សម្រាប់គ្រប់គ្រងទិន្នន័យគ្រប់ Tab ទាំងអស់
  const [settings, setSettings] = useState({
    // Company Profile & Info
    companyName: 'CAMPURE CO., LTD.',
    legalName: 'CAMPURE COMPANY LIMITED',
    taxId: 'K001-90283120',
    industry: 'Water & Air Purification Equipment',
    foundedYear: '2026',
    
    // Contact Information
    phone1: '012 345 678',
    phone2: '098 765 432',
    email: 'info@campure.com',
    supportEmail: 'support@campure.com',
    
    // Company Location
    address: 'ផ្ទះលេខ ៤០ ផ្លូវ ០២ បុរីប៉េងហួតបឹងស្នោរ ភូមិបឹងឈូក សង្កាត់និរោធ ខណ្ឌច្បារអំពៅ រាជធានីភ្នំពេញ',
    province: 'Phnom Penh',
    mapLink: 'https://maps.google.com/?q=Borey+Penghuot+Boeung+Snor',
    
    // Website Settings
    siteTitle: 'CAMPURE - Water & Air Purification',
    siteUrl: 'https://campure.com',
    maintenanceMode: false,
    
    // Social Media
    facebook: 'https://facebook.com/campure',
    telegram: 'https://t.me/campure',
    tiktok: 'https://tiktok.com/@campure',
    youtube: 'https://youtube.com/@campure',
    
    // Branding & Appearance
    primaryColor: '#004a8f',
    logoUrl: '/assets/logo.png',
    faviconUrl: '/assets/favicon.ico',
    
    // SEO & Marketing
    metaKeywords: 'water filter, air purifier, campure cambodia, ម៉ាស៊ីនចម្រោះទឹក',
    metaDescription: 'Leading distributor of water and air purification equipment in Cambodia.',
    googleAnalyticsId: 'G-XXXXXXXXXX',
    
    // Security & Permissions
    sessionTimeout: '8',
    twoFactorAuth: true,
    ipRestriction: false,
    
    // Language & Currency
    defaultLanguage: 'km',
    defaultCurrency: 'USD',
    exchangeRate: '4100',
    
    // Notification Settings
    telegramBotToken: '',
    telegramChatId: '',
    emailAlerts: true,
    
    // Branch Management
    mainBranch: 'Phnom Penh Headquarters',
    activeBranches: 'Phnom Penh, Kampong Thom',
    
    // Certificate & Documents
    vatCertificate: 'vat_cert_2026.pdf',
    patentCertificate: 'patent_2026.pdf',
    
    // Backup & Restore
    autoBackupFrequency: 'daily',
    lastBackupDate: '2026-11-17 08:00:00'
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSettings(prev => ({ 
      ...prev, 
      [name]: type === 'checkbox' ? checked : value 
    }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    setSuccessMessage('បានរក្សាទុកការកំណត់ទាំងអស់ដោយជោគជ័យ!');
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const menuItems = [
    { id: 'profile', label: 'Company Profile', icon: Building2 },
    { id: 'contact', label: 'Contact Information', icon: PhoneCall },
    { id: 'location', label: 'Company Location', icon: MapPin },
    { id: 'business', label: 'Business Information', icon: Briefcase },
    { id: 'website', label: 'Website Settings', icon: Globe },
    { id: 'social', label: 'Social Media', icon: Share2 },
    { id: 'branding', label: 'Branding & Appearance', icon: Palette },
    { id: 'seo', label: 'SEO & Marketing', icon: Search },
    { id: 'security', label: 'Security & Permissions', icon: ShieldCheck },
    { id: 'language', label: 'Language & Currency', icon: Coins },
    { id: 'notification', label: 'Notification Settings', icon: Bell },
    { id: 'branch', label: 'Branch Management', icon: GitBranch },
    { id: 'certificates', label: 'Certificate & Documents', icon: FileText },
    { id: 'backup', label: 'Backup & Restore', icon: Database },
  ];

  return (
    <div className="p-6 md:p-8 bg-gray-50 min-h-screen font-sans">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">System Settings</h1>
          <p className="text-sm text-gray-500 mt-1">គ្រប់គ្រងការកំណត់ទូទៅ និងរចនាសម្ព័ន្ធប្រព័ន្ធ CAMPURE ADMIN</p>
        </div>
      </div>

      {successMessage && (
        <div className="mb-6 p-4 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-200 flex items-center gap-2 text-sm font-medium">
          <CheckCircle2 size={18} />
          {successMessage}
        </div>
      )}

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Left Sidebar Menu */}
        <div className="lg:col-span-1 space-y-1.5 bg-white p-4 rounded-2xl shadow-sm border border-gray-100 max-h-[75vh] overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                  activeTab === item.id 
                    ? 'bg-[#004a8f] text-white shadow-sm' 
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Icon size={18} />
                <span className="text-left">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right Content Form */}
        <div className="lg:col-span-3">
          <form onSubmit={handleSave} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-6">
            
            {/* 1. Company Profile */}
            {activeTab === 'profile' && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-gray-800 border-b pb-3 flex items-center gap-2">
                  <Building2 size={20} className="text-[#004a8f]" /> Company Profile
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
                    <input type="text" name="companyName" value={settings.companyName} onChange={handleChange} className="w-full px-3.5 py-2.5 border rounded-xl text-sm outline-none focus:border-blue-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Legal Name</label>
                    <input type="text" name="legalName" value={settings.legalName} onChange={handleChange} className="w-full px-3.5 py-2.5 border rounded-xl text-sm outline-none focus:border-blue-500" />
                  </div>
                </div>
              </div>
            )}

            {/* 2. Contact Information */}
            {activeTab === 'contact' && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-gray-800 border-b pb-3 flex items-center gap-2">
                  <PhoneCall size={20} className="text-[#004a8f]" /> Contact Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Primary Phone</label>
                    <input type="text" name="phone1" value={settings.phone1} onChange={handleChange} className="w-full px-3.5 py-2.5 border rounded-xl text-sm outline-none focus:border-blue-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Secondary Phone</label>
                    <input type="text" name="phone2" value={settings.phone2} onChange={handleChange} className="w-full px-3.5 py-2.5 border rounded-xl text-sm outline-none focus:border-blue-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Official Email</label>
                    <input type="email" name="email" value={settings.email} onChange={handleChange} className="w-full px-3.5 py-2.5 border rounded-xl text-sm outline-none focus:border-blue-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Support Email</label>
                    <input type="email" name="supportEmail" value={settings.supportEmail} onChange={handleChange} className="w-full px-3.5 py-2.5 border rounded-xl text-sm outline-none focus:border-blue-500" />
                  </div>
                </div>
              </div>
            )}

            {/* 3. Company Location */}
            {activeTab === 'location' && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-gray-800 border-b pb-3 flex items-center gap-2">
                  <MapPin size={20} className="text-[#004a8f]" /> Company Location
                </h3>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Full Address</label>
                  <textarea name="address" rows="3" value={settings.address} onChange={handleChange} className="w-full px-3.5 py-2.5 border rounded-xl text-sm outline-none focus:border-blue-500"></textarea>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">City / Province</label>
                    <input type="text" name="province" value={settings.province} onChange={handleChange} className="w-full px-3.5 py-2.5 border rounded-xl text-sm outline-none focus:border-blue-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Google Maps URL</label>
                    <input type="text" name="mapLink" value={settings.mapLink} onChange={handleChange} className="w-full px-3.5 py-2.5 border rounded-xl text-sm outline-none focus:border-blue-500" />
                  </div>
                </div>
              </div>
            )}

            {/* 4. Business Information */}
            {activeTab === 'business' && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-gray-800 border-b pb-3 flex items-center gap-2">
                  <Briefcase size={20} className="text-[#004a8f]" /> Business Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">VAT TIN Number</label>
                    <input type="text" name="taxId" value={settings.taxId} onChange={handleChange} className="w-full px-3.5 py-2.5 border rounded-xl text-sm outline-none focus:border-blue-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Industry Sector</label>
                    <input type="text" name="industry" value={settings.industry} onChange={handleChange} className="w-full px-3.5 py-2.5 border rounded-xl text-sm outline-none focus:border-blue-500" />
                  </div>
                </div>
              </div>
            )}

            {/* 5. Website Settings */}
            {activeTab === 'website' && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-gray-800 border-b pb-3 flex items-center gap-2">
                  <Globe size={20} className="text-[#004a8f]" /> Website Settings
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Website Title</label>
                    <input type="text" name="siteTitle" value={settings.siteTitle} onChange={handleChange} className="w-full px-3.5 py-2.5 border rounded-xl text-sm outline-none focus:border-blue-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Website URL</label>
                    <input type="text" name="siteUrl" value={settings.siteUrl} onChange={handleChange} className="w-full px-3.5 py-2.5 border rounded-xl text-sm outline-none focus:border-blue-500" />
                  </div>
                </div>
              </div>
            )}

            {/* 6. Social Media */}
            {activeTab === 'social' && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-gray-800 border-b pb-3 flex items-center gap-2">
                  <Share2 size={20} className="text-[#004a8f]" /> Social Media Links
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Facebook URL</label>
                    <input type="text" name="facebook" value={settings.facebook} onChange={handleChange} className="w-full px-3.5 py-2.5 border rounded-xl text-sm outline-none focus:border-blue-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Telegram URL</label>
                    <input type="text" name="telegram" value={settings.telegram} onChange={handleChange} className="w-full px-3.5 py-2.5 border rounded-xl text-sm outline-none focus:border-blue-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">TikTok URL</label>
                    <input type="text" name="tiktok" value={settings.tiktok} onChange={handleChange} className="w-full px-3.5 py-2.5 border rounded-xl text-sm outline-none focus:border-blue-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">YouTube URL</label>
                    <input type="text" name="youtube" value={settings.youtube} onChange={handleChange} className="w-full px-3.5 py-2.5 border rounded-xl text-sm outline-none focus:border-blue-500" />
                  </div>
                </div>
              </div>
            )}

            {/* 7. Branding & Appearance */}
            {activeTab === 'branding' && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-gray-800 border-b pb-3 flex items-center gap-2">
                  <Palette size={20} className="text-[#004a8f]" /> Branding & Appearance
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Primary Brand Color</label>
                    <div className="flex items-center gap-3">
                      <input type="color" name="primaryColor" value={settings.primaryColor} onChange={handleChange} className="w-12 h-10 border rounded-lg cursor-pointer" />
                      <input type="text" name="primaryColor" value={settings.primaryColor} onChange={handleChange} className="w-full px-3.5 py-2.5 border rounded-xl text-sm outline-none uppercase font-mono" />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 8. SEO & Marketing */}
            {activeTab === 'seo' && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-gray-800 border-b pb-3 flex items-center gap-2">
                  <Search size={20} className="text-[#004a8f]" /> SEO & Marketing
                </h3>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Meta Keywords</label>
                  <input type="text" name="metaKeywords" value={settings.metaKeywords} onChange={handleChange} className="w-full px-3.5 py-2.5 border rounded-xl text-sm outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Meta Description</label>
                  <textarea name="metaDescription" rows="2" value={settings.metaDescription} onChange={handleChange} className="w-full px-3.5 py-2.5 border rounded-xl text-sm outline-none focus:border-blue-500"></textarea>
                </div>
              </div>
            )}

            {/* 9. Security & Permissions */}
            {activeTab === 'security' && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-gray-800 border-b pb-3 flex items-center gap-2">
                  <ShieldCheck size={20} className="text-[#004a8f]" /> Security & Permissions
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Session Timeout (Hours)</label>
                    <input type="number" name="sessionTimeout" value={settings.sessionTimeout} onChange={handleChange} className="w-full px-3.5 py-2.5 border rounded-xl text-sm outline-none focus:border-blue-500" />
                  </div>
                </div>
              </div>
            )}

            {/* 10. Language & Currency */}
            {activeTab === 'language' && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-gray-800 border-b pb-3 flex items-center gap-2">
                  <Coins size={20} className="text-[#004a8f]" /> Language & Currency
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Default Currency</label>
                    <select name="defaultCurrency" value={settings.defaultCurrency} onChange={handleChange} className="w-full px-3.5 py-2.5 border rounded-xl text-sm bg-white outline-none">
                      <option value="USD">USD ($)</option>
                      <option value="KHR">KHR (៛)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Exchange Rate (1 USD to KHR)</label>
                    <input type="text" name="exchangeRate" value={settings.exchangeRate} onChange={handleChange} className="w-full px-3.5 py-2.5 border rounded-xl text-sm outline-none" />
                  </div>
                </div>
              </div>
            )}

            {/* 11. Notification Settings */}
            {activeTab === 'notification' && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-gray-800 border-b pb-3 flex items-center gap-2">
                  <Bell size={20} className="text-[#004a8f]" /> Notification Settings
                </h3>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Telegram Bot Token</label>
                  <input type="text" name="telegramBotToken" value={settings.telegramBotToken} onChange={handleChange} className="w-full px-3.5 py-2.5 border rounded-xl text-sm font-mono outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Telegram Chat ID</label>
                  <input type="text" name="telegramChatId" value={settings.telegramChatId} onChange={handleChange} className="w-full px-3.5 py-2.5 border rounded-xl text-sm font-mono outline-none" />
                </div>
              </div>
            )}

            {/* 12. Branch Management */}
            {activeTab === 'branch' && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-gray-800 border-b pb-3 flex items-center gap-2">
                  <GitBranch size={20} className="text-[#004a8f]" /> Branch Management
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Main Branch</label>
                    <input type="text" name="mainBranch" value={settings.mainBranch} onChange={handleChange} className="w-full px-3.5 py-2.5 border rounded-xl text-sm outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Active Branches</label>
                    <input type="text" name="activeBranches" value={settings.activeBranches} onChange={handleChange} className="w-full px-3.5 py-2.5 border rounded-xl text-sm outline-none" />
                  </div>
                </div>
              </div>
            )}

            {/* 13. Certificate & Documents */}
            {activeTab === 'certificates' && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-gray-800 border-b pb-3 flex items-center gap-2">
                  <FileText size={20} className="text-[#004a8f]" /> Certificate & Documents
                </h3>
                <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl text-sm text-blue-800">
                  📄 VAT Certificate: <b>{settings.vatCertificate}</b> (Uploaded)
                </div>
                <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl text-sm text-blue-800">
                  📄 Patent Tax Certificate: <b>{settings.patentCertificate}</b> (Uploaded)
                </div>
              </div>
            )}

            {/* 14. Backup & Restore */}
            {activeTab === 'backup' && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-gray-800 border-b pb-3 flex items-center gap-2">
                  <Database size={20} className="text-[#004a8f]" /> Backup & Restore
                </h3>
                <div className="flex items-center justify-between p-4 bg-gray-50 border rounded-xl">
                  <div>
                    <h4 className="text-sm font-bold text-gray-800">Database Backup</h4>
                    <p className="text-xs text-gray-500">Last backup: {settings.lastBackupDate}</p>
                  </div>
                  <button type="button" onClick={() => alert('កំពុងទាញយក Backup Database...')} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-medium transition">
                    Download Backup (.sql)
                  </button>
                </div>
              </div>
            )}

            {/* Save Button */}
            <div className="pt-4 border-t border-gray-100 flex justify-end">
              <button
                type="submit"
                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 rounded-xl font-medium shadow-sm transition cursor-pointer"
              >
                <Save size={18} />
                <span>រក្សាទុកការកំណត់</span>
              </button>
            </div>

          </form>
        </div>

      </div>
    </div>
  );
}