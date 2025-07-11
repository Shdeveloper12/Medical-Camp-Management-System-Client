import React from 'react';
import Navber from '../components/common/Navber';
import { Outlet } from 'react-router';
import Footer from '../components/common/Footer';

const MainRoutes = () => {
    return (
       <>
        <Navber></Navber>
        <Outlet></Outlet>
        <Footer></Footer>
       </>
    );
};

export default MainRoutes;