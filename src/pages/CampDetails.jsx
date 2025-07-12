import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router';
import { format } from 'date-fns';
import useAuth from '../hooks/useAuth';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import { getCampById, registerForCamp } from '../services/api';
import toast from 'react-hot-toast';

const CampDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    
    const [camp, setCamp] = useState(null);
    const [loading, setLoading] = useState(true);
    const [registering, setRegistering] = useState(false);
    const [showRegistrationModal, setShowRegistrationModal] = useState(false);
    const [registrationData, setRegistrationData] = useState({
        name: user?.displayName || '',
        email: user?.email || '',
        phone: '',
        age: '',
        gender: '',
        emergencyContact: '',
        medicalHistory: '',
        paymentMethod: 'card'
    });

    // Fetch camp details
    useEffect(() => {
        const fetchCampDetails = async () => {
            try {
                setLoading(true);
                const response = await getCampById(id);
                setCamp(response.data);
            } catch (error) {
                console.error('Error fetching camp details:', error);
                toast.error('Failed to load camp details. Please try again.');
                
                // Fallback mock data
                const mockCamp = {
                    _id: id,
                    name: 'General Health Checkup Camp',
                    image: '/api/placeholder/800/400',
                    fees: 50,
                    location: 'Downtown Community Center',
                    address: '123 Main Street, Downtown, City 12345',
                    healthcareProfessional: 'Dr. Smith',
                    participantCount: 45,
                    maxParticipants: 100,
                    description: 'Comprehensive health screening including blood pressure, diabetes, and general wellness check. Our experienced healthcare professionals will provide thorough examinations and consultations.',
                    detailedDescription: 'This comprehensive health camp offers a wide range of medical services designed to assess and improve your overall health. Our team of qualified healthcare professionals will conduct thorough screenings and provide personalized health recommendations.',
                    dateTime: '2025-07-20T10:00:00Z',
                    endTime: '2025-07-20T16:00:00Z',
                    targetAudience: 'Adults',
                    specializedServices: ['Blood Pressure Check', 'Diabetes Screening', 'BMI Assessment', 'Cholesterol Test', 'Vision Test'],
                    requirements: ['Valid ID', 'Health insurance card (if available)', 'Comfortable clothing', 'Fasting for blood tests (12 hours)'],
                    facilities: ['Air-conditioned venue', 'Wheelchair accessible', 'Parking available', 'Refreshments provided'],
                    organizer: {
                        name: 'City Health Department',
                        email: 'health@city.gov',
                        phone: '+1-555-0123'
                    }
                };
                setCamp(mockCamp);
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            fetchCampDetails();
        }
    }, [id]);

    const handleRegistration = async () => {
        if (!user) {
            toast.error('Please login to register for this camp.');
            navigate('/login');
            return;
        }

        try {
            setRegistering(true);
            const response = await registerForCamp(id, registrationData);
            
            if (response.success) {
                toast.success('Successfully registered for the camp!');
                setShowRegistrationModal(false);
                // Refresh camp data to update participant count
                const updatedCamp = await getCampById(id);
                setCamp(updatedCamp.data);
            } else {
                toast.error(response.message || 'Registration failed. Please try again.');
            }
        } catch (error) {
            console.error('Error registering for camp:', error);
            toast.error('Registration failed. Please try again.');
        } finally {
            setRegistering(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setRegistrationData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const formatDate = (dateString) => {
        try {
            return format(new Date(dateString), 'EEEE, MMMM dd, yyyy');
        } catch {
            return 'Date TBA';
        }
    };

    const formatTime = (dateString) => {
        try {
            return format(new Date(dateString), 'h:mm a');
        } catch {
            return 'Time TBA';
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    };

    if (loading) {
        return <LoadingSpinner fullScreen text="Loading camp details..." />;
    }

    if (!camp) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Camp not found</h2>
                    <p className="text-gray-600 mb-4">The camp you're looking for doesn't exist.</p>
                    <Button onClick={() => navigate('/availablecamp')} variant="primary">
                        Browse Available Camps
                    </Button>
                </div>
            </div>
        );
    }

    const isRegistrationFull = camp.participantCount >= camp.maxParticipants;

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header Image */}
                <div className="relative h-64 md:h-80 rounded-lg overflow-hidden mb-8">
                    <img
                        src={camp.image || '/api/placeholder/800/400'}
                        alt={camp.name}
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black bg-opacity-40 flex items-end">
                        <div className="p-6 text-white">
                            <h1 className="text-3xl md:text-4xl font-bold mb-2">{camp.name}</h1>
                            <p className="text-lg opacity-90">{camp.location}</p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Overview */}
                        <div className="bg-white rounded-lg shadow-md p-6">
                            <h2 className="text-2xl font-bold text-gray-900 mb-4">Overview</h2>
                            <p className="text-gray-700 mb-4">{camp.description}</p>
                            {camp.detailedDescription && (
                                <p className="text-gray-700">{camp.detailedDescription}</p>
                            )}
                        </div>

                        {/* Specialized Services */}
                        <div className="bg-white rounded-lg shadow-md p-6">
                            <h2 className="text-2xl font-bold text-gray-900 mb-4">Services Offered</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                {camp.specializedServices?.map((service, index) => (
                                    <div key={index} className="flex items-center p-3 bg-blue-50 rounded-lg">
                                        <svg className="w-5 h-5 text-blue-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                        </svg>
                                        <span className="text-gray-800">{service}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Requirements & Facilities */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Requirements */}
                            {camp.requirements && (
                                <div className="bg-white rounded-lg shadow-md p-6">
                                    <h3 className="text-xl font-bold text-gray-900 mb-4">What to Bring</h3>
                                    <ul className="space-y-2">
                                        {camp.requirements.map((requirement, index) => (
                                            <li key={index} className="flex items-start">
                                                <svg className="w-4 h-4 text-orange-500 mr-2 mt-1 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                                                </svg>
                                                <span className="text-gray-700">{requirement}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {/* Facilities */}
                            {camp.facilities && (
                                <div className="bg-white rounded-lg shadow-md p-6">
                                    <h3 className="text-xl font-bold text-gray-900 mb-4">Facilities</h3>
                                    <ul className="space-y-2">
                                        {camp.facilities.map((facility, index) => (
                                            <li key={index} className="flex items-start">
                                                <svg className="w-4 h-4 text-green-500 mr-2 mt-1 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                                </svg>
                                                <span className="text-gray-700">{facility}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Registration Card */}
                        <div className="bg-white rounded-lg shadow-md p-6 sticky top-4">
                            <div className="text-center mb-6">
                                <div className="text-3xl font-bold text-blue-600 mb-2">
                                    {formatCurrency(camp.fees)}
                                </div>
                                <p className="text-gray-600">Registration Fee</p>
                            </div>

                            <div className="space-y-4 mb-6">
                                {/* Date & Time */}
                                <div className="flex items-center text-gray-700">
                                    <svg className="w-5 h-5 mr-3 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                    <div>
                                        <div className="font-medium">{formatDate(camp.dateTime)}</div>
                                        <div className="text-sm text-gray-500">
                                            {formatTime(camp.dateTime)} - {formatTime(camp.endTime)}
                                        </div>
                                    </div>
                                </div>

                                {/* Location */}
                                <div className="flex items-start text-gray-700">
                                    <svg className="w-5 h-5 mr-3 mt-1 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                    <div>
                                        <div className="font-medium">{camp.location}</div>
                                        {camp.address && (
                                            <div className="text-sm text-gray-500">{camp.address}</div>
                                        )}
                                    </div>
                                </div>

                                {/* Healthcare Professional */}
                                <div className="flex items-center text-gray-700">
                                    <svg className="w-5 h-5 mr-3 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                    </svg>
                                    <div>
                                        <div className="font-medium">{camp.healthcareProfessional}</div>
                                        <div className="text-sm text-gray-500">Healthcare Professional</div>
                                    </div>
                                </div>

                                {/* Participants */}
                                <div className="flex items-center text-gray-700">
                                    <svg className="w-5 h-5 mr-3 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.196-2.121M17 20v-2a3 3 0 00-3-3h-4a3 3 0 00-3 3v2m17 0H3m14-8a2 2 0 11-4 0 2 2 0 014 0zM9 12a4 4 0 11-8 0 4 4 0 018 0z" />
                                    </svg>
                                    <div>
                                        <div className="font-medium">
                                            {camp.participantCount} / {camp.maxParticipants} participants
                                        </div>
                                        <div className="text-sm text-gray-500">
                                            {camp.maxParticipants - camp.participantCount} spots remaining
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Registration Button */}
                            <Button
                                onClick={() => setShowRegistrationModal(true)}
                                disabled={isRegistrationFull}
                                variant={isRegistrationFull ? "secondary" : "primary"}
                                fullWidth
                                size="lg"
                            >
                                {isRegistrationFull ? 'Registration Full' : 'Register Now'}
                            </Button>

                            {!user && (
                                <p className="text-sm text-gray-500 text-center mt-2">
                                    <Button
                                        variant="ghost"
                                        onClick={() => navigate('/login')}
                                        className="text-blue-600 hover:text-blue-700"
                                    >
                                        Login
                                    </Button>{' '}
                                    required to register
                                </p>
                            )}
                        </div>

                        {/* Organizer Info */}
                        {camp.organizer && (
                            <div className="bg-white rounded-lg shadow-md p-6">
                                <h3 className="text-xl font-bold text-gray-900 mb-4">Organizer</h3>
                                <div className="space-y-2">
                                    <div className="font-medium text-gray-900">{camp.organizer.name}</div>
                                    <div className="text-gray-600">{camp.organizer.email}</div>
                                    <div className="text-gray-600">{camp.organizer.phone}</div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Registration Modal */}
            <Modal
                isOpen={showRegistrationModal}
                onClose={() => setShowRegistrationModal(false)}
                title="Register for Camp"
            >
                <div className="space-y-4">
                    <div className="bg-blue-50 p-4 rounded-lg">
                        <h4 className="font-medium text-blue-900">Camp: {camp.name}</h4>
                        <p className="text-blue-700">Fee: {formatCurrency(camp.fees)}</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Full Name *
                            </label>
                            <input
                                type="text"
                                name="name"
                                value={registrationData.name}
                                onChange={handleInputChange}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Email *
                            </label>
                            <input
                                type="email"
                                name="email"
                                value={registrationData.email}
                                onChange={handleInputChange}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Phone Number *
                            </label>
                            <input
                                type="tel"
                                name="phone"
                                value={registrationData.phone}
                                onChange={handleInputChange}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Age *
                            </label>
                            <input
                                type="number"
                                name="age"
                                value={registrationData.age}
                                onChange={handleInputChange}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                required
                                min="1"
                                max="120"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Gender *
                            </label>
                            <select
                                name="gender"
                                value={registrationData.gender}
                                onChange={handleInputChange}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                required
                            >
                                <option value="">Select Gender</option>
                                <option value="male">Male</option>
                                <option value="female">Female</option>
                                <option value="other">Other</option>
                                <option value="prefer-not-to-say">Prefer not to say</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Emergency Contact *
                            </label>
                            <input
                                type="tel"
                                name="emergencyContact"
                                value={registrationData.emergencyContact}
                                onChange={handleInputChange}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Medical History (Optional)
                        </label>
                        <textarea
                            name="medicalHistory"
                            value={registrationData.medicalHistory}
                            onChange={handleInputChange}
                            rows="3"
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="Any medical conditions, allergies, or medications..."
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Payment Method *
                        </label>
                        <select
                            name="paymentMethod"
                            value={registrationData.paymentMethod}
                            onChange={handleInputChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            required
                        >
                            <option value="card">Credit/Debit Card</option>
                            <option value="cash">Cash at Venue</option>
                            <option value="bank">Bank Transfer</option>
                        </select>
                    </div>

                    <div className="flex gap-3 pt-4">
                        <Button
                            onClick={() => setShowRegistrationModal(false)}
                            variant="outline"
                            fullWidth
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleRegistration}
                            loading={registering}
                            variant="primary"
                            fullWidth
                        >
                            Complete Registration
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default CampDetails;