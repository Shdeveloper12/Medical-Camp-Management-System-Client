import React from 'react';
import logo from '../assets/logo/logo.jpg';
import { NavLink } from 'react-router';

const Logo = () => {
    return (
        <NavLink to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <img className='w-10 h-10 rounded-full object-cover shadow-md' src={logo} alt="MCMS Logo" />
            <div className="hidden md:block">
                <p className='text-2xl font-bold text-blue-600'>MCMS</p>
                <p className='text-xs text-gray-500 -mt-1'>Medical Camp Management</p>
            </div>
        </NavLink>
    );
};

export default Logo;