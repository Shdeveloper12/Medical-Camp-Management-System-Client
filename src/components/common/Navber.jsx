import React from "react";
import { NavLink } from "react-router";
import Logo from "../Logo";
import useAuth from "../../hooks/useAuth";


const Navber = () => {
  const {user, logOut} = useAuth();
  const handleSignOut = () => {
    logOut()
      .then(() => {
        console.log("User logged out successfully");
      })
      .catch((error) => {
        console.error("Error logging out:", error);
      });
  };
    const links = <>
      <li><NavLink to='/'>Home</NavLink></li>
      <li><NavLink to='/availablecamp'>Available Camp</NavLink></li>
      
    
    </>
  
  return (
    <div className="navbar bg-base-100 shadow-sm">
      <div className="navbar-start">
        <div className="dropdown">
          <div tabIndex={0} role="button" className="btn btn-ghost lg:hidden">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              {" "}
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M4 6h16M4 12h8m-8 6h16"
              />{" "}
            </svg>
          </div>
          <ul
            tabIndex={0}
            className="menu menu-sm dropdown-content bg-base-100 rounded-box z-1 mt-3 w-52 p-2 shadow"
          >
            {links}
          </ul>
        </div>
        <a className="btn btn-ghost text-xl">
          <Logo></Logo>
        </a>
      </div>
      <div className="navbar-center hidden lg:flex">
        <ul className="menu menu-horizontal px-1">
          {links}
        </ul>
      </div>
      <div className="navbar-end">
        {user ? (
          <div className="dropdown navbar-end dropdown-end">
            <div tabIndex={0} role="button" className="btn btn-ghost btn-circle avatar">
              <div className="w-10 rounded-full">
                <img
                  alt="Tailwind CSS Navbar component"
                  src={user.photoURL || "https://img.daisyui.com/images/stock/photo-1534528741775-53994a69daeb.webp"}
                />
              </div>
            </div>
            <ul
              tabIndex={0}
              className="menu menu-sm dropdown-content bg-base-100 rounded-box z-1 mt-35 w-52 p-2 shadow"
            >
              <p className="text-center text-green-500">{user.displayName}</p>
              <li>
                <NavLink to="/dashboard" className="justify-between">
                  Dashboard
                </NavLink>
              </li>
              
              <li><a onClick={handleSignOut}>Logout</a></li>
            </ul>
          </div>
        ) : (
          <ul className="menu menu-horizontal px-1">
            <li><NavLink to='/login'>Join US</NavLink></li>
          </ul>
        )}
      </div>
    </div>
  );
};

export default Navber;
