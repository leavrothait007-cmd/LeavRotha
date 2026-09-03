import React, { useState, useEffect } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination, Navigation } from 'swiper/modules';
import { getBanners } from '../services/api';
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';


export default function Banner() {
  const [slides, setSlides] = useState([]); // State សម្រាប់ទុក URL រូបភាព
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBanners = async () => {
      try {
        const res = await getBanners();
        setSlides(res.data); // សន្មតថា API ផ្ញើមកជា Array នៃ URL រូបភាព
      } catch (err) {
        console.error("Error fetching banners:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchBanners();
  }, []);

  if (loading) return <div className="h-[600px] flex items-center justify-center">កំពុងផ្ទុក Banner...</div>;

  return (
    <div className="w-full px-0">
      <Swiper
        spaceBetween={0}
        centeredSlides={true}
        autoplay={{ delay: 3000, disableOnInteraction: false }}
        pagination={{ clickable: true }}
        navigation={true}
        modules={[Autoplay, Pagination, Navigation]}
        className="mySwiper h-[500px] w-full" // លុប rounded និង shadow ចេញដើម្បីឱ្យស្អិតពេញ
      >
        {slides.map((slide, index) => (
          <SwiperSlide key={index}>
            {/* ប្រើ URL ដែលបានមកពី Backend */}
            <img 
              src={`http://localhost:5000/uploads/${slide.image_path}`} 
              className="w-full h-full object-cover" 
              alt={`Banner ${index + 1}`} 
            />
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}