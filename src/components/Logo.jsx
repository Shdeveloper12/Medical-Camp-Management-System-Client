import React from 'react';
import logo from '../assets/logo/logo.jpg'

const Logo = () => {
    return (
        <div className='flex justify-end gap-1'>
            <img className='w-10 rounded-full' src={logo} alt="logo" />
            <p className='text-3xl font-bold mt-1'>MCMS</p>
        </div>
    );
};

export default Logo;