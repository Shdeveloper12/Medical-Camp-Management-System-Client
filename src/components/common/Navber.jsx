import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router";
import Logo from "../Logo";
import useAuth from "../../hooks/useAuth";
import toast from "react-hot-toast";

const Navber = () => {
  const { user, logOut } = useAuth();
  const navigate = useNavigate();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const handleSignOut = async () => {
    try {
      await logOut();
      toast.success("Logged out successfully!");
      setIsDropdownOpen(false);
      navigate("/");
    } catch (error) {
      console.error("Error logging out:", error);
      toast.error("Error logging out. Please try again.");
    }
  };

  const handleProfileClick = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  const closeDropdown = () => {
    setIsDropdownOpen(false);
  };

  const links = (
    <>
      <li>
        <NavLink 
          to="/" 
          className={({ isActive }) =>
            `font-medium transition-colors hover:text-blue-600 ${
              isActive ? "text-blue-600 border-b-2 border-blue-600" : ""
            }`
          }
        >
          Home
        </NavLink>
      </li>
      <li>
        <NavLink 
          to="/availablecamp" 
          className={({ isActive }) =>
            `font-medium transition-colors hover:text-blue-600 ${
              isActive ? "text-blue-600 border-b-2 border-blue-600" : ""
            }`
          }
        >
          Available Camps
        </NavLink>
      </li>
    </>
  );
  
  return (
    <div className="navbar bg-white shadow-lg sticky top-0 z-50 border-b border-gray-200">
      <div className="navbar-start">
        {/* Mobile menu */}
        <div className="dropdown">
          <div tabIndex={0} role="button" className="btn btn-ghost lg:hidden">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M4 6h16M4 12h8m-8 6h16"
              />
            </svg>
          </div>
          <ul
            tabIndex={0}
            className="menu menu-sm dropdown-content bg-base-100 rounded-box z-[1] mt-3 w-52 p-2 shadow-lg"
          >
            {links}
            {!user && (
              <li>
                <NavLink 
                  to="/login" 
                  className="font-medium text-blue-600 hover:text-blue-800"
                >
                  Join Us
                </NavLink>
              </li>
            )}
          </ul>
        </div>
        
        {/* Logo */}
        <div className="ml-2">
          <Logo />
        </div>
      </div>

      {/* Desktop menu */}
      <div className="navbar-center hidden lg:flex">
        <ul className="menu menu-horizontal px-1 space-x-4">
          {links}
        </ul>
      </div>

      {/* Right side - User section */}
      <div className="navbar-end">
        {user ? (
          <div className="dropdown dropdown-end">
            <div 
              tabIndex={0} 
              role="button" 
              className="btn btn-ghost btn-circle avatar hover:bg-blue-50 transition-colors"
              onClick={handleProfileClick}
            >
              <div className="w-10 rounded-full ring-2 ring-blue-200 hover:ring-blue-400 transition-all">
                <img
                  alt="User Profile"
                  src={user.photoURL || "https://img.daisyui.com/images/stock/photo-1534528741775-53994a69daeb.webp"}
                  className="rounded-full"
                />
              </div>
            </div>
            <ul
              tabIndex={0}
              className={`menu menu-sm dropdown-content bg-white rounded-lg z-[1] mt-3 w-64 p-3 shadow-xl border ${
                isDropdownOpen ? "block" : ""
              }`}
            >
              {/* User Info */}
              <div className="px-3 py-2 border-b border-gray-200 mb-2">
                <p className="font-semibold text-gray-800 truncate">
                  {user.displayName || user.name || "User"}
                </p>
                <p className="text-sm text-gray-500 truncate">{user.email}</p>
                <span className="inline-block mt-1 px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                  {user.role || "Participant"}
                </span>
              </div>

              {/* Menu Items */}
              <li>
                <NavLink 
                  to="/dashboard" 
                  className="flex items-center justify-between hover:bg-blue-50 rounded-lg transition-colors"
                  onClick={closeDropdown}
                >
                  <span className="flex items-center">
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                    Dashboard
                  </span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                  </svg>
                </NavLink>
              </li>

              <li>
                <NavLink 
                  to="/profile" 
                  className="flex items-center hover:bg-blue-50 rounded-lg transition-colors"
                  onClick={closeDropdown}
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  My Profile
                </NavLink>
              </li>

              <div className="divider my-1"></div>

              <li>
                <button 
                  onClick={handleSignOut}
                  className="flex items-center text-red-600 hover:bg-red-50 rounded-lg transition-colors w-full"
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  Logout
                </button>
              </li>
            </ul>
          </div>
        ) : (
          <div className="hidden lg:flex">
            <NavLink 
              to="/login" 
              className="btn btn-primary px-6 hover:btn-primary-focus transition-all"
            >
              Join Us
            </NavLink>
          </div>
        )}
      </div>
    </div>
  );
};

export default Navber;
