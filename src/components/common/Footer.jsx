import React from "react";
import Logo from "../Logo";
import img from "../../assets/logo/logo.jpg";

const Footer = () => {
  return (
    <footer className="footer footer-horizontal footer-center bg-neutral text-neutral-content p-10 ">
  <aside className="p-5">
    <img className="w-12 h-12 inline-block mr-2 rounded-full" src={img} alt="MCMS Logo" />
   
    <p className="font-bold space-y-2">
      <span className="text-lg">Medical Camp Management System</span>

      <br />
      Helping people since 1992
    </p>
    <p>Copyright © {new Date().getFullYear()} - All right reserved</p>
  </aside>
 
</footer>
  );
};

export default Footer;
