import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import Swal from 'sweetalert2';
import useAuth from '../../../hooks/useAuth';
import Button from '../../common/Button';
import LoadingSpinner from '../../common/LoadingSpinner';
import { authAPI } from '../../../services/api';
import { Helmet } from 'react-helmet';


const OrganizerProfile = () => {
    const { user, setUser } = useAuth();
    const [loading, setLoading] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [profileData, setProfileData] = useState(null);
    const [fetchingProfile, setFetchingProfile] = useState(true);

    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
        setValue
    } = useForm();

    // Fetch complete profile data from backend
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                setFetchingProfile(true);
                const response = await authAPI.getProfile();
                const profile = response.data;
                setProfileData(profile);
                
                // Set form values with backend data
                setValue('displayName', profile.displayName || '');
                setValue('email', profile.email || '');
                setValue('phone', profile.phone || '');
                setValue('organization', profile.organization || '');
                setValue('specialization', profile.specialization || '');
                setValue('experience', profile.experience || '');
                setValue('location', profile.location || '');
                setValue('bio', profile.bio || '');
            } catch (error) {
                console.error('Error fetching profile:', error);
                // Fallback to user data from auth context
                if (user) {
                    setProfileData(user);
                    setValue('displayName', user.displayName || '');
                    setValue('email', user.email || '');
                    setValue('phone', user.phone || '');
                    setValue('organization', user.organization || '');
                    setValue('specialization', user.specialization || '');
                    setValue('experience', user.experience || '');
                    setValue('location', user.location || '');
                    setValue('bio', user.bio || '');
                }
            } finally {
                setFetchingProfile(false);
            }
        };

        if (user) {
            fetchProfile();
        }
    }, [user, setValue]);

    const onSubmit = async (data) => {
        try {
            setLoading(true);

            // Show confirmation dialog
            const result = await Swal.fire({
                title: 'Update Profile?',
                html: `
                    <div class="text-left">
                        <p class="mb-3">Are you sure you want to update your profile information?</p>
                        <div class="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm">
                            <p><strong>👤 Name:</strong> ${data.displayName}</p>
                            <p><strong>✉️ Email:</strong> ${data.email}</p>
                            <p><strong>🏢 Organization:</strong> ${data.organization}</p>
                            <p><strong>📱 Phone:</strong> ${data.phone}</p>
                        </div>
                    </div>
                `,
                icon: 'question',
                showCancelButton: true,
                confirmButtonColor: '#3085d6',
                cancelButtonColor: '#d33',
                confirmButtonText: '✅ Yes, Update Profile!',
                cancelButtonText: '❌ Cancel'
            });

            if (!result.isConfirmed) return;

            // Make API call to update profile
            const response = await authAPI.updateProfile(data);
            
            if (response.data) {
                // Update local state with new data
                setProfileData(response.data);
                
                // Update user context if setUser is available
                if (setUser) {
                    setUser(response.data);
                }

                // Show success message
                await Swal.fire({
                    title: 'Profile Updated! 🎉',
                    html: `
                        <div class="text-center">
                            <div class="bg-green-50 border border-green-200 rounded-lg p-4">
                                <p class="text-green-700">✅ Your profile has been successfully updated!</p>
                                <p class="text-green-600 text-sm mt-2">All changes have been saved to your account.</p>
                            </div>
                        </div>
                    `,
                    icon: 'success',
                    confirmButtonColor: '#10b981',
                    confirmButtonText: '🎯 Perfect!',
                    timer: 3000,
                    timerProgressBar: true
                });

                toast.success('Profile updated successfully!');
                setEditMode(false);
            }

        } catch (error) {
            console.error('Error updating profile:', error);
            
            await Swal.fire({
                title: 'Update Failed!',
                html: `
                    <div class="text-center">
                        <div class="bg-red-50 border border-red-200 rounded-lg p-4">
                            <p class="text-red-700">❌ Failed to update profile</p>
                            <p class="text-red-600 text-sm mt-2">${error.response?.data?.error || 'Please try again or contact support.'}</p>
                        </div>
                    </div>
                `,
                icon: 'error',
                confirmButtonColor: '#ef4444',
                confirmButtonText: '🔄 Try Again'
            });
            
            toast.error('Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    const handleEditToggle = () => {
        setEditMode(!editMode);
        if (editMode) {
            reset(); // Reset form if canceling edit
        }
    };

    if (fetchingProfile || !profileData) {
        return (
            <div className="flex justify-center items-center h-64">
                <LoadingSpinner text="Loading profile..." />
            </div>
        );
    }

    return (
        <>
        <Helmet>
            <title className='font-open-sans'>MCMS | Organizer Profile</title>
        </Helmet>
        <div className="space-y-6">
            {/* Profile Header */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-lg shadow-md p-6 text-white">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center">
                            {profileData.photoURL ? (
                                <img 
                                    src={profileData.photoURL} 
                                    alt={profileData.displayName} 
                                    className="w-20 h-20 rounded-full object-cover"
                                />
                            ) : (
                                <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center">
                                    <span className="text-2xl font-bold text-blue-600">
                                        {profileData.displayName?.charAt(0)?.toUpperCase() || 'O'}
                                    </span>
                                </div>
                            )}
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold">{profileData.displayName || 'Organizer'}</h1>
                            <p className="text-blue-100">{profileData.email}</p>
                            <p className="text-blue-200 text-sm">Medical Camp Organizer</p>
                        </div>
                    </div>
                    <Button
                        onClick={handleEditToggle}
                        variant="secondary"
                        className=" text-blue-600 hover:bg-blue-50"
                    >
                        {editMode ? '❌ Cancel' : '✏️ Edit Profile'}
                    </Button>
                </div>
            </div>

            {/* Profile Information */}
            <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-gray-900">Profile Information</h2>
                    {editMode && (
                        <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full">
                            ✏️ Edit Mode
                        </span>
                    )}
                </div>

                {editMode ? (
                    // Edit Form
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Display Name */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Full Name *
                                </label>
                                <input
                                    type="text"
                                    {...register('displayName', {
                                        required: 'Full name is required',
                                        minLength: { value: 2, message: 'Name must be at least 2 characters' }
                                    })}
                                    className="w-full px-3 py-2 border border-gray-300 text-gray-400 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                    placeholder="Enter your full name"
                                />
                                {errors.displayName && (
                                    <p className="mt-1 text-sm text-red-600">{errors.displayName.message}</p>
                                )}
                            </div>

                            {/* Email */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Email Address *
                                </label>
                                <input
                                    type="email"
                                    {...register('email', {
                                        disabled: true, 
                                        value: profileData.email || '',
                                        required: 'Email is required',
                                        pattern: {
                                            value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                            message: 'Invalid email address'
                                        }
                                    })}
                                    className="w-full px-3 py-2 border border-gray-300 text-gray-400 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                    placeholder="your.email@example.com"
                                />
                                {errors.email && (
                                    <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
                                )}
                            </div>

                            {/* Phone */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Phone Number
                                </label>
                                <input
                                    type="tel"
                                    {...register('phone')}
                                    className="w-full px-3 py-2 border border-gray-300 text-gray-400 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                    placeholder="+1 (555) 123-4567"
                                />
                            </div>

                            {/* Organization */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Organization *
                                </label>
                                <input
                                    type="text"
                                    {...register('organization', {
                                        required: 'Organization is required'
                                    })}
                                    className="w-full px-3 py-2 border border-gray-300 text-gray-400 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                    placeholder="Your healthcare organization"
                                />
                                {errors.organization && (
                                    <p className="mt-1 text-sm text-red-600">{errors.organization.message}</p>
                                )}
                            </div>

                            {/* Specialization */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Specialization
                                </label>
                                <select
                                    {...register('specialization')}
                                    className="w-full px-3 py-2 border border-gray-300 text-gray-400 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                >
                                    <option value="">Select specialization</option>
                                    <option value="General Healthcare">General Healthcare</option>
                                    <option value="Pediatrics">Pediatrics</option>
                                    <option value="Cardiology">Cardiology</option>
                                    <option value="Diabetes Care">Diabetes Care</option>
                                    <option value="Mental Health">Mental Health</option>
                                    <option value="Women's Health">Women's Health</option>
                                    <option value="Preventive Medicine">Preventive Medicine</option>
                                    <option value="Community Health">Community Health</option>
                                </select>
                            </div>

                            {/* Experience */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Years of Experience
                                </label>
                                <select
                                    {...register('experience')}
                                    className="w-full px-3 py-2 border border-gray-300 text-gray-400 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                >
                                    <option value="">Select experience</option>
                                    <option value="1-2 years">1-2 years</option>
                                    <option value="3-5 years">3-5 years</option>
                                    <option value="6-10 years">6-10 years</option>
                                    <option value="11-15 years">11-15 years</option>
                                    <option value="16+ years">16+ years</option>
                                </select>
                            </div>
                        </div>

                        {/* Location */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Location
                            </label>
                            <input
                                type="text"
                                {...register('location')}
                                className="w-full px-3 py-2 border border-gray-300 text-gray-400 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                placeholder="City, State, Country"
                            />
                        </div>

                        {/* Bio */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Bio
                            </label>
                            <textarea
                                rows={4}
                                {...register('bio', {
                                    maxLength: { value: 500, message: 'Bio cannot exceed 500 characters' }
                                })}
                                className="w-full px-3 py-2 border border-gray-300 text-gray-400 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                placeholder="Tell us about yourself and your experience in organizing medical camps..."
                            />
                            {errors.bio && (
                                <p className="mt-1 text-sm text-red-600">{errors.bio.message}</p>
                            )}
                        </div>

                        {/* Action Buttons */}
                        <div className="flex space-x-4 pt-6 border-t border-gray-200">
                            <Button
                                type="submit"
                                variant="primary"
                                loading={loading}
                                disabled={loading}
                            >
                                {loading ? 'Updating...' : '💾 Save Changes'}
                            </Button>
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={handleEditToggle}
                                disabled={loading}
                            >
                                ❌ Cancel
                            </Button>
                        </div>
                    </form>
                ) : (
                    // View Mode
                    <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            <div className="bg-gray-50 rounded-lg p-4">
                                <h3 className="text-sm font-medium text-gray-500 mb-2">📧 Email</h3>
                                <p className="text-gray-900">{profileData.email || 'Not provided'}</p>
                            </div>
                            <div className="bg-gray-50 rounded-lg p-4">
                                <h3 className="text-sm font-medium text-gray-500 mb-2">📱 Phone</h3>
                                <p className="text-gray-900">{profileData.phone || 'Not provided'}</p>
                            </div>
                            <div className="bg-gray-50 rounded-lg p-4">
                                <h3 className="text-sm font-medium text-gray-500 mb-2">🏢 Organization</h3>
                                <p className="text-gray-900">{profileData.organization || 'Not provided'}</p>
                            </div>
                            <div className="bg-gray-50 rounded-lg p-4">
                                <h3 className="text-sm font-medium text-gray-500 mb-2">🎯 Specialization</h3>
                                <p className="text-gray-900">{profileData.specialization || 'Not specified'}</p>
                            </div>
                            <div className="bg-gray-50 rounded-lg p-4">
                                <h3 className="text-sm font-medium text-gray-500 mb-2">⏱️ Experience</h3>
                                <p className="text-gray-900">{profileData.experience || 'Not specified'}</p>
                            </div>
                            <div className="bg-gray-50 rounded-lg p-4">
                                <h3 className="text-sm font-medium text-gray-500 mb-2">📍 Location</h3>
                                <p className="text-gray-900">{profileData.location || 'Not provided'}</p>
                            </div>
                        </div>
                        
                        {profileData.bio && (
                            <div className="bg-gray-50 rounded-lg p-4">
                                <h3 className="text-sm font-medium text-gray-500 mb-2">📝 Bio</h3>
                                <p className="text-gray-900">{profileData.bio}</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div></>
    );
};

export default OrganizerProfile;