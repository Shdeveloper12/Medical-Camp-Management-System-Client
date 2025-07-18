import React from 'react';
import Banner from '../components/homepage/Banner';
import PopularCamps from '../components/homepage/PopularCamps';
import FeedbackRatings from '../components/homepage/FeedbackRatings';
import CustomSection from '../components/homepage/CustomSection';

const HomePage = () => {
    return (
        
        
        <div>
            <Banner />
            <PopularCamps />
            <FeedbackRatings />
            <CustomSection />
        </div>
      
    );
};

export default HomePage;