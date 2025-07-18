import React, { useState, useEffect } from 'react';
import { Link } from 'react-router';
import SearchAndSort from '../components/available-camps/SearchAndSort';

import LoadingSpinner from '../components/common/LoadingSpinner';
import useAuth from '../hooks/useAuth';
import { getAllCamps } from '../services/api';
import toast from 'react-hot-toast';
import CampCard from '../components/available-camps/CampCard';
import { Helmet } from 'react-helmet';


const AvailableCampsPage = () => {
    const [camps, setCamps] = useState([]);
    const [filteredCamps, setFilteredCamps] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortBy, setSortBy] = useState('name');
    const [sortOrder, setSortOrder] = useState('asc');
    const [filterLocation, setFilterLocation] = useState('');
    const [filterSpecialty, setFilterSpecialty] = useState('');
    const { user } = useAuth();

    // Fetch camps data
    useEffect(() => {
        const fetchCamps = async () => {
            try {
                setLoading(true);
                console.log('Fetching camps from API...');
                const response = await getAllCamps();
                console.log('API Response:', response);
                console.log('Response data:', response.data);
                
                // Handle the backend response structure
                const campsData = response.data?.camps || response.data || [];
                console.log('Processed camps data:', campsData);
                
                setCamps(campsData);
                setFilteredCamps(campsData);
                
                if (campsData.length === 0) {
                    console.log('No camps found in response');
                    toast.info('No camps available at the moment.');
                } else {
                    console.log(`Found ${campsData.length} camps`);
                    toast.success(`Loaded ${campsData.length} camps successfully!`);
                }
            } catch (error) {
                console.error('Error fetching camps:', error);
                console.error('Error details:', error.response);
                const errorMessage = error.response?.data?.error || 'Failed to load camps. Please check your connection.';
                toast.error(errorMessage);
                setCamps([]);
                setFilteredCamps([]);
            } finally {
                setLoading(false);
            }
        };

        fetchCamps();
    }, []);

    // Filter and sort camps
    useEffect(() => {
        let result = camps;

        // Search filter
        if (searchTerm) {
            result = result.filter(camp =>
                (camp.campName || camp.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                camp.healthcareProfessional.toLowerCase().includes(searchTerm.toLowerCase()) ||
                camp.location.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        // Location filter
        if (filterLocation) {
            result = result.filter(camp =>
                camp.location.toLowerCase().includes(filterLocation.toLowerCase())
            );
        }

        // Specialty filter
        if (filterSpecialty) {
            result = result.filter(camp =>
                camp.specializedServices.some(service =>
                    service.toLowerCase().includes(filterSpecialty.toLowerCase())
                )
            );
        }

        // Sorting
        result.sort((a, b) => {
            let valueA, valueB;
            
            switch (sortBy) {
                case 'name':
                    valueA = (a.campName || a.name || '').toLowerCase();
                    valueB = (b.campName || b.name || '').toLowerCase();
                    break;
                case 'fees':
                    valueA = a.campFees || a.fees || 0;
                    valueB = b.campFees || b.fees || 0;
                    break;
                case 'date':
                    valueA = new Date(a.dateTime);
                    valueB = new Date(b.dateTime);
                    break;
                case 'participants':
                    valueA = a.participantCount;
                    valueB = b.participantCount;
                    break;
                default:
                    valueA = (a.campName || a.name || '').toLowerCase();
                    valueB = (b.campName || b.name || '').toLowerCase();
            }

            if (valueA < valueB) return sortOrder === 'asc' ? -1 : 1;
            if (valueA > valueB) return sortOrder === 'asc' ? 1 : -1;
            return 0;
        });

        setFilteredCamps(result);
    }, [camps, searchTerm, sortBy, sortOrder, filterLocation, filterSpecialty]);

    const handleSearch = (term) => {
        setSearchTerm(term);
    };

    const handleSort = (field, order) => {
        setSortBy(field);
        setSortOrder(order);
    };

    const handleFilter = (location, specialty) => {
        setFilterLocation(location);
        setFilterSpecialty(specialty);
    };

    if (loading) {
        return <LoadingSpinner fullScreen text="Loading available camps..." />;
    }

    return (
        <>
        <Helmet>
            <title className='font-open-sans'>MCMS | Available Camps</title>
        </Helmet>
            {/* Header Section */}
            <div className="bg-white py-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h1 className="text-4xl font-bold text-gray-900 mb-4">
                        Available Medical Camps
                    </h1>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                        Discover and join health camps in your area. Take a step towards better health with professional medical care.
                    </p>
                </div>
            </div>

            {/* Main Content */}
            <div className="bg-gray-50 py-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Search and Filter Section */}
                    <SearchAndSort
                        onSearch={handleSearch}
                        onSort={handleSort}
                        onFilter={handleFilter}
                        searchTerm={searchTerm}
                        sortBy={sortBy}
                        sortOrder={sortOrder}
                        filterLocation={filterLocation}
                        filterSpecialty={filterSpecialty}
                    />

                    {/* Results Summary */}
                    <div className="mb-6 text-center">
                        <p className="text-gray-600">
                            Showing <span className="font-semibold">{filteredCamps.length}</span> of{' '}
                            <span className="font-semibold">{camps.length}</span> available camps
                        </p>
                    </div>

                    {/* Camps Grid */}
                    {filteredCamps.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                            {filteredCamps.map((camp) => (
                                <CampCard key={camp._id} camp={camp} />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12">
                            <div className="text-gray-400 mb-4">
                                <svg className="w-24 h-24 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.34 0-4.47-.881-6.08-2.334C7.369 10.976 9.6 10 12 10s4.631.976 6.08 2.666zM12 7a4 4 0 11-8 0 4 4 0 018 0z" />
                                </svg>
                            </div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">No camps found</h3>
                            <p className="text-gray-600 mb-4">
                                Try adjusting your search criteria or check back later for new camps.
                            </p>
                            <button
                                onClick={() => {
                                    setSearchTerm('');
                                    setFilterLocation('');
                                    setFilterSpecialty('');
                                }}
                                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                            >
                                Clear Filters
                            </button>
                        </div>
                    )}

                    {/* Call to Action */}
                    {!user && (
                        <div className="bg-blue-50 rounded-lg p-6 text-center">
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">
                                Ready to Join a Health Camp?
                            </h3>
                            <p className="text-gray-600 mb-4">
                                Create an account to register for camps and track your health journey.
                            </p>
                            <Link
                                to="/register"
                                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                            >
                                Get Started
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
};

export default AvailableCampsPage;