import React, { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { FaUsers, FaMapMarkerAlt, FaCalendarAlt, FaDollarSign, FaUserMd } from 'react-icons/fa';
import LoadingSpinner from '../common/LoadingSpinner';
import { campAPI, apiUtils } from '../../services/api';
import toast from 'react-hot-toast';
import useAxiosSecure from '../../hooks/useAxiosSecure';

const PopularCamps = () => {
    const axiosSecure = useAxiosSecure();
    const [camps, setCamps] = useState([]);
    const [loading, setLoading] = useState(true);
    const [totalCampsCount, setTotalCampsCount] = useState(0);

    useEffect(() => {
        fetchPopularCamps();
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    const fetchPopularCamps = async () => {
        try {
            setLoading(true);
            // Fetch all camps from the server
            const response = await axiosSecure.get('/camps');
            
            // Sort by participant count (highest first) and take top 6 for popular camps
            const allCamps = response.data || [];
            setTotalCampsCount(allCamps.length); // Track total number of camps
            
            const popularCamps = allCamps
                .sort((a, b) => (b.participantCount || 0) - (a.participantCount || 0))
                .slice(0, 6);
            
            setCamps(popularCamps);
        } catch (error) {
            console.error('Error fetching popular camps:', error);
            toast.error('Failed to load popular camps. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
        return apiUtils.formatCampDate(dateString);
    };

    if (loading) {
        return (
            <section className="py-16 bg-gray-50">
                <div className="container mx-auto px-4">
                    <div className="text-center mb-12">
                        <h2 className="text-4xl font-bold text-gray-800 mb-4">Popular Medical Camps</h2>
                        <p className="text-gray-600 max-w-2xl mx-auto">
                            Loading the most popular medical camps from our server...
                        </p>
                    </div>
                    <LoadingSpinner />
                </div>
            </section>
        );
    }

    return (
        <section className="py-16 bg-gray-50">
            <div className="container mx-auto px-4">
                <div className="text-center mb-12">
                    <h2 className="text-4xl font-bold text-gray-800 mb-4">Popular Medical Camps</h2>
                    <p className="text-gray-600 max-w-2xl mx-auto mb-2">
                        Join our most popular medical camps with the highest participation rates
                    </p>
                    <div className="text-sm text-blue-600 font-semibold">
                        Showing top 6 popular camps from {totalCampsCount} total available camps
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
                    {camps.length === 0 ? (
                        <div className="col-span-full text-center py-12">
                            <div className="text-4xl text-gray-400 mb-4">🏥</div>
                            <h3 className="text-xl font-semibold text-gray-700 mb-2">No Popular Camps Available</h3>
                            <p className="text-gray-500">
                                {totalCampsCount === 0 
                                    ? 'No medical camps are currently available.' 
                                    : 'Popular camps will appear here based on participation rates.'}
                            </p>
                        </div>
                    ) : (
                        camps.map((camp) => (
                            <div key={camp._id} className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300">
                                <div className="relative">
                                    <img 
                                        src={camp.image} 
                                        alt={camp.campName}
                                        className="w-full h-48 object-cover"
                                    />
                                    <div className="absolute top-4 right-4 bg-blue-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
                                        <FaUsers className="inline mr-1" />
                                        {camp.participantCount || 0}
                                    </div>
                                </div>
                                
                                <div className="p-6">
                                    <h3 className="text-xl font-bold text-gray-800 mb-3">{camp.campName}</h3>
                                    
                                    <div className="space-y-2 mb-4">
                                        <div className="flex items-center text-gray-600">
                                            <FaDollarSign className="mr-2 text-green-500" />
                                            <span className="font-semibold">
                                                {camp.campFees === 0 ? 'Free' : `$${camp.campFees}`}
                                            </span>
                                        </div>
                                        
                                        <div className="flex items-center text-gray-600">
                                            <FaCalendarAlt className="mr-2 text-blue-500" />
                                            <span className="text-sm">{formatDate(camp.dateTime)}</span>
                                        </div>
                                        
                                        <div className="flex items-center text-gray-600">
                                            <FaMapMarkerAlt className="mr-2 text-red-500" />
                                            <span className="text-sm">{camp.location}</span>
                                        </div>
                                        
                                        <div className="flex items-center text-gray-600">
                                            <FaUserMd className="mr-2 text-purple-500" />
                                            <span className="text-sm">{camp.healthcareProfessional}</span>
                                        </div>
                                    </div>

                                    <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                                        {camp.description}
                                    </p>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                <div className="text-center">
                    <Link 
                        to="/availablecamp"
                        className="bg-green-500 hover:bg-green-600 text-white py-3 px-8 rounded-lg text-lg font-semibold transition-colors duration-200 inline-flex items-center gap-2"
                    >
                        <FaUsers />
                        View All {totalCampsCount} Camps
                    </Link>
                </div>
            </div>
        </section>
    );
};

export default PopularCamps;