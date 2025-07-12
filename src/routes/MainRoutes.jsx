import React from 'react';
import Navber from '../components/common/Navber';
import { Outlet } from 'react-router';
import Footer from '../components/common/Footer';

const MainRoutes = () => {
    return (
       <>
       <div className='min-h-screen bg-gray-50'>
        <Navber></Navber>
        <main>
             <Outlet></Outlet>
        </main>
        <Footer></Footer>
       </div>
       </>
    );
};

export default MainRoutes;