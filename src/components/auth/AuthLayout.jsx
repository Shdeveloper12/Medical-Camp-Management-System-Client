import Lottie from "lottie-react";
import React from "react";
import { Outlet } from "react-router";
import animation1 from "../../assets/lottie/animation2.json";
import Logo from "../Logo";

const AuthLayout = () => {
  return (
    <>
      <div className=" bg-base-200 min-h-screen p-10">
        <div className="flex justify-start">
          <Logo></Logo>
        </div>
        <div className="flex hero justify-center gap-9">
          <div>
            <Outlet></Outlet>
          </div>
          <Lottie
            style={{ width: "400px", height: "400px" }}
            animationData={animation1}
            loop={true}
          ></Lottie>
        </div>
      </div>
    </>
  );
};

export default AuthLayout;
