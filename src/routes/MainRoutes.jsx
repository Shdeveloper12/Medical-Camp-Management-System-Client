import React from 'react';
import Navber from '../components/common/Navber';
import { Outlet } from 'react-router';
import Footer from '../components/common/Footer';

const MainRoutes = () => {
    return (
       <>
       <div className='flex flex-col min-h-screen'>
        <Navber></Navber>
        <main className='flex-grow'>
             <Outlet></Outlet>
        </main>
       
        <Footer></Footer>
       </div>
        
       </>
    );
};

export default MainRoutes;