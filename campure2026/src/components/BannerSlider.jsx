import React, { useState, useEffect } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, EffectFade, Navigation } from 'swiper/modules';
import { getSliderBanners } from '../services/api';

import 'swiper/css';
import 'swiper/css/effect-fade';
import 'swiper/css/navigation';

const BannerSlider = () => {
  const [sliderImages, setSliderImages] = useState([]);

  useEffect(() => {
    const fetchSliderData = async () => {
      try {
        const res = await getSliderBanners();
        setSliderImages(res.data);
      } catch (err) {
        console.error("មិនអាចទាញយកទិន្នន័យ Slider បានទេ:", err);
      }
    };
    fetchSliderData();
  }, []);

  return (
    <section className="container mx-auto px-0 my-2">
      <div className="w-full h-[400px] rounded-[2rem] overflow-hidden shadow-2xl relative border-4 border-white">
        <Swiper
          effect={'fade'}
          loop={true}
          autoplay={{ delay: 5000, disableOnInteraction: false }}
          navigation={true}
          modules={[Autoplay, EffectFade, Navigation]}
          className="h-full w-full"
        >
          {sliderImages.map((item) => (
            <SwiperSlide key={item.id}>
              <div className="w-full h-full">
                <img 
                  src={`http://localhost:5000/uploads/${item.image_path}`} 
                  alt="Banner" 
                  className="w-full h-full object-cover" 
                />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  );
};

export default BannerSlider;