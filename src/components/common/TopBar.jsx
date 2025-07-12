import React from "react";
import { Link } from "react-router";
import useAuth from "../../hooks/useAuth";


const Topbar = () => {
  const { user, logOut } = useAuth();

  return (
    <div className="flex items-center justify-between px-4 py-2  border-b shadow-sm">
      <div className="text-xl font-bold"><Link to="/">Medical Camp Management</Link></div>
      <div className="flex items-center gap-4">
        <img
          src={user?.photoURL || "/default-avatar.png"}
          alt="profile"
          className="w-10 h-10 rounded-full border"
        />
        {user ? (
          <button
            onClick={logOut}
            className="px-3 py-1 text-sm text-white bg-red-500 rounded hover:bg-red-600"
          >
            Logout
          </button>
        ) : (
          <Link to="/login" className="px-3 py-1 text-sm text-white bg-blue-500 rounded hover:bg-blue-600">
            Login
          </Link>
        )}
       
      </div>
    </div>
  );
};

export default Topbar;
