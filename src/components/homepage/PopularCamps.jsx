import React, { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { FaUsers, FaMapMarkerAlt, FaCalendarAlt, FaDollarSign, FaUserMd } from 'react-icons/fa';
import LoadingSpinner from '../common/LoadingSpinner';
import { campAPI, apiUtils } from '../../services/api';
import toast from 'react-hot-toast';

const PopularCamps = () => {
    const [camps, setCamps] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchPopularCamps();
    }, []);

    const fetchPopularCamps = async () => {
        try {
            // Try to fetch from API first
            const response = await campAPI.getPopularCamps();
            setCamps(response.data);
        } catch (error) {
            console.error('Error fetching popular camps:', error);
            
            // Fallback to mock data if API fails
            const mockCamps = [
                {
                    _id: '1',
                    campName: 'Heart Health Checkup Camp',
                    image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=400',
                    campFees: 50,
                    dateTime: '2025-02-15T09:00:00Z',
                    location: 'City Medical Center, Downtown',
                    healthcareProfessional: 'Dr. Sarah Johnson',
                    participantCount: 156,
                    description: 'Comprehensive heart health screening including ECG, blood pressure monitoring, and consultation with cardiologists.'
                },
                {
                    _id: '2',
                    campName: 'Free Eye Examination Camp',
                    image: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=400',
                    campFees: 0,
                    dateTime: '2025-02-20T10:00:00Z',
                    location: 'Community Center, Westside',
                    healthcareProfessional: 'Dr. Michael Chen',
                    participantCount: 134,
                    description: 'Free comprehensive eye examination including vision testing, glaucoma screening, and prescription updates.'
                },
                {
                    _id: '3',
                    campName: 'Diabetes Awareness Camp',
                    image: 'https://images.unsplash.com/photo-1576671081837-49000212a370?w=400',
                    campFees: 30,
                    dateTime: '2025-02-25T08:30:00Z',
                    location: 'Metro Hospital, Central Plaza',
                    healthcareProfessional: 'Dr. Emily Rodriguez',
                    participantCount: 128,
                    description: 'Blood sugar testing, diabetes education, nutrition counseling, and consultation with endocrinologists.'
                },
                {
                    _id: '4',
                    campName: 'Women\'s Health Screening',
                    image: 'https://images.unsplash.com/photo-1559757175-0eb30cd8c063?w=400',
                    campFees: 75,
                    dateTime: '2025-03-01T09:00:00Z',
                    location: 'Women\'s Wellness Center',
                    healthcareProfessional: 'Dr. Lisa Thompson',
                    participantCount: 98,
                    description: 'Comprehensive women\'s health screening including mammography, cervical cancer screening, and consultations.'
                },
                {
                    _id: '5',
                    campName: 'Mental Health Awareness',
                    image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400',
                    campFees: 40,
                    dateTime: '2025-03-05T11:00:00Z',
                    location: 'Harmony Counseling Center',
                    healthcareProfessional: 'Dr. Robert Kim',
                    participantCount: 87,
                    description: 'Mental health screening, stress management workshops, and one-on-one counseling sessions.'
                },
                {
                    _id: '6',
                    campName: 'Child Vaccination Drive',
                    image: 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400',
                    campFees: 25,
                    dateTime: '2025-03-10T10:00:00Z',
                    location: 'Pediatric Care Center',
                    healthcareProfessional: 'Dr. Amanda Foster',
                    participantCount: 76,
                    description: 'Complete vaccination program for children including MMR, DPT, and seasonal flu vaccines.'
                }
            ];

            // Sort by participant count (highest first) and take first 6
            const popularCamps = mockCamps.sort((a, b) => b.participantCount - a.participantCount).slice(0, 6);
            setCamps(popularCamps);
            
            // Show user-friendly error message
            toast.error('Using sample data. Please check server connection.');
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
                            Join our most popular medical camps with the highest participation rates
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
                    <p className="text-gray-600 max-w-2xl mx-auto">
                        Join our most popular medical camps with the highest participation rates
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
                    {camps.map((camp) => (
                        <div key={camp._id} className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300">
                            <div className="relative">
                                <img 
                                    src={camp.image} 
                                    alt={camp.campName}
                                    className="w-full h-48 object-cover"
                                />
                                <div className="absolute top-4 right-4 bg-blue-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
                                    <FaUsers className="inline mr-1" />
                                    {camp.participantCount}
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

                                <Link 
                                    to={`/camp-details/${camp._id}`}
                                    className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded-lg transition-colors duration-200 inline-block text-center font-semibold"
                                >
                                    View Details
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="text-center">
                    <Link 
                        to="/availablecamp"
                        className="bg-green-500 hover:bg-green-600 text-white py-3 px-8 rounded-lg text-lg font-semibold transition-colors duration-200 inline-flex items-center gap-2"
                    >
                        <FaUsers />
                        See All Camps
                    </Link>
                </div>
            </div>
        </section>
    );
};

export default PopularCamps;