
import React from "react";
import { Carousel } from "react-responsive-carousel";
import "react-responsive-carousel/lib/styles/carousel.min.css";
import img1 from '../../assets/banner/Banner1.jpg'
import img2 from '../../assets/banner/banner2.jpg'
import img3 from '../../assets/banner/banner3.jpg'
const Banner = () => {
  return (
    <Carousel infiniteLoop={true} autoPlay={true} showThumbs={false}>
      <div>
        <img className="h-60 lg:h-116 object-cover" src={img1} />
        
      </div>
      <div>
        <img className="h-60 lg:h-116 object-cover" src={img2} />

      </div>
      <div>
        <img className="h-60 lg:h-116 object-cover" src={img3} />

      </div>
    </Carousel>
  );
};

export default Banner;
