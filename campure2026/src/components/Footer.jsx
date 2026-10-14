import React from 'react';
// បន្ថែមបន្ទាត់ Import ទាំងនេះដើម្បីឱ្យ Icon ដំណើរការ
import { FaFacebookF, FaTwitter, FaGooglePlusG, FaShareAlt } from 'react-icons/fa';

const Footer = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-gray-900 text-white pt-16 pb-8">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8 mb-12">
          
          {/* ១. អំពីក្រុមហ៊ុន */}
          <div className="col-span-1 md:col-span-2">
            <h2 className="text-2xl font-black text-blue-400 mb-4">CAMPURE</h2>
            <p className="text-gray-400 max-w-sm mb-4">
              យើងប្តេជ្ញាផ្តល់ជូននូវព័ត៌មានអំពីទឹកបរិសុទ្ធដែលមានគុណភាពខ្ពស់ សុវត្ថិភាព និងអនាម័យជូនដល់អតិថិជនគ្រប់រូប។ សុខភាពរបស់អ្នកគឺជាអាទិភាពរបស់យើង។
            </p>
            {/* Social Media Icons */}
            <div className="flex gap-1.5 text-white">
              <a href="https://www.facebook.com/share/1Hjx2huUUm/" className="bg-[#4a648d] p-1.5 rounded-sm"><FaFacebookF size={12} /></a>
              <a href="#" className="bg-[#5eaee5] p-1.5 rounded-sm"><FaTwitter size={12} /></a>
              <a href="#" className="bg-[#b9443c] p-1.5 rounded-sm"><FaGooglePlusG size={12} /></a>
              <a href="#" className="bg-[#278627] p-1.5 rounded-sm"><FaShareAlt size={12} /></a>
            </div>
          </div>

          {/* ២. ទំព័រផ្សេងៗ */}
          <div>
            <h3 className="font-bold text-lg mb-4">ទំព័រផ្សេងៗ</h3>
            <ul className="space-y-2 text-gray-400">
              <li><a href="#" className="hover:text-blue-400 transition">ទំព័រដើម</a></li>
              <li><a href="#" className="hover:text-blue-400 transition">ផលិតផល</a></li>
              <li><a href="#" className="hover:text-blue-400 transition">សេវាកម្ម</a></li>
              <li><a href="#" className="hover:text-blue-400 transition">ទំនាក់ទំនង</a></li>
            </ul>
          </div>

          {/* ៣. ទំនាក់ទំនង */}
          <div>
            <h3 className="font-bold text-lg mb-4">ទំនាក់ទំនង</h3>
            <ul className="space-y-2 text-gray-400">
              <li>📞 023 210 170</li>
              <li>📱 086 600 379</li>
              <li>✉️ info@campure-company.com.kh</li>
            </ul>
          </div>

{/* ៤. Google Map */}
          <div>
            <h3 className="font-bold text-lg mb-4">ទីតាំងរបស់យើង</h3>
            <div className="rounded-lg overflow-hidden border border-gray-700 hover:border-blue-500 transition">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1700.7008511256895!2d104.95441356421568!3d11.52816741025471!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x310957005f9a6f6f%3A0x273451b8360909ff!2sCAMPURE%20CO.%2CLTD.!5e1!3m2!1sen!2skh!4v1791511733199!5m2!1sen!2skh"
                width="100%"
                height="150"
                style={{ border: 0 }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                title="Campure Map"
              ></iframe>
            </div>
          </div>
        </div>
<div className="border-t border-gray-800 pt-8 flex flex-col items-center justify-center gap-4 text-sm text-gray-500">
  <p>© 2026 Campure Co., Ltd. រក្សាសិទ្ធិគ្រប់យ៉ាង។</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;