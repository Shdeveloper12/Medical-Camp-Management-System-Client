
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
        <img className="h-120 object-cover" src={img1} />
        <button className="legend font-bold text-2xl">Join Camp</button>
      </div>
      <div>
        <img className="h-120 object-cover" src={img2} />
        <button className="legend font-bold text-2xl">Available Camp</button>
      </div>
      <div>
        <img className="h-120 object-cover " src={img3} />
        <button className=" legend font-bold text-2xl">Our Succes</button>
      </div>
    </Carousel>
  );
};

export default Banner;
