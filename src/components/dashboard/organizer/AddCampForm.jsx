import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

import Swal from 'sweetalert2';
import { campAPI } from '../../../services/api';
import Button from '../../common/Button';
import { Helmet } from 'react-helmet';

const AddCampForm = ({ onCampAdded }) => {
    const [loading, setLoading] = useState(false);
    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
        watch
    } = useForm();

    const onSubmit = async (data) => {
        try {
            setLoading(true);
            
            // Format the data for the backend
            const campData = {
                campName: data.campName,
                image: data.image || "https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=400",
                campFees: parseInt(data.campFees),
                dateTime: new Date(data.dateTime).toISOString(),
                location: data.location,
                healthcareProfessional: data.healthcareProfessional,
                description: data.description,
                targetAudience: data.targetAudience,
                specializedServices: data.specializedServices.split(',').map(service => service.trim()).filter(Boolean)
            };

            const response = await campAPI.createCamp(campData);
            
            if (response.data.message === "Camp created successfully") {
                // Show beautiful SweetAlert2 success message
                await Swal.fire({
                    title: 'Camp Created Successfully! 🎉',
                    html: `
                        <div class="text-center">
                            <div class="mb-4">
                                <div class="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                                    <svg class="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                    </svg>
                                </div>
                            </div>
                            <div class="bg-green-50 border border-green-200 rounded-lg p-4 text-left">
                                <h4 class="font-semibold text-green-800 mb-3">📋 Camp Details:</h4>
                                <div class="space-y-2 text-sm text-green-700">
                                    <p><strong>🏥 Name:</strong> ${data.campName}</p>
                                    <p><strong>📅 Date:</strong> ${new Date(data.dateTime).toLocaleDateString('en-US', { 
                                        weekday: 'long', 
                                        year: 'numeric', 
                                        month: 'long', 
                                        day: 'numeric',
                                        hour: '2-digit',
                                        minute: '2-digit'
                                    })}</p>
                                    <p><strong>📍 Location:</strong> ${data.location}</p>
                                    <p><strong>💰 Fees:</strong> $${data.campFees}</p>
                                    <p><strong>👨‍⚕️ Professional:</strong> ${data.healthcareProfessional}</p>
                                    <p><strong>🎯 Target:</strong> ${data.targetAudience}</p>
                                </div>
                            </div>
                            <div class="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-3">
                                <div class="text-sm text-blue-700">
                                    <p>✅ <strong>Your camp is now live and ready for participants!</strong></p>
                                    <p>✅ Participants can view and register for this camp</p>
                                    <p>✅ You can manage registrations from your dashboard</p>
                                </div>
                            </div>
                        </div>
                    `,
                    icon: 'success',
                    confirmButtonColor: '#10b981',
                    confirmButtonText: '🎯 Awesome! View My Camps',
                    showConfirmButton: true,
                    timer: 8000,
                    timerProgressBar: true,
                    allowOutsideClick: false,
                    customClass: {
                        popup: 'swal2-popup-custom',
                        title: 'text-xl font-bold text-green-800',
                        htmlContainer: 'text-sm'
                    }
                });

                toast.success('Camp created successfully!');
                reset();
                navigator('/dashboard/organizer/manage-camps');
                if (onCampAdded) {
                    onCampAdded(response.data.camp);
                }
            } else {
                throw new Error(response.data.message || 'Failed to create camp');
            }
        } catch (error) {
            console.error('Error creating camp:', error);
            const errorMessage = error.response?.data?.error || error.message || 'Failed to create camp';
            
            // Show error SweetAlert
            await Swal.fire({
                title: 'Failed to Create Camp',
                html: `
                    <div class="text-center">
                        <div class="mb-4">
                            <div class="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                                <svg class="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                </svg>
                            </div>
                        </div>
                        <div class="bg-red-50 border border-red-200 rounded-lg p-4">
                            <p class="text-red-700 mb-2"><strong>❌ Error:</strong> ${errorMessage}</p>
                            <p class="text-red-600 text-sm">Please check your information and try again.</p>
                            <p class="text-red-600 text-sm">If the problem persists, contact support.</p>
                        </div>
                    </div>
                `,
                icon: 'error',
                confirmButtonColor: '#ef4444',
                confirmButtonText: '🔄 Try Again'
            });
            
            toast.error(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
        <Helmet>
            <title className='font-open-sans'>MCMS | Add Camp</title>
        </Helmet>
        <div className=" rounded-lg shadow-md p-6">
            <div className="mb-6">
                <h2 className="text-2xl font-bold  mb-2">Add New Medical Camp</h2>
                <p className="text-gray-600">Create a new health camp for your organization</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* Camp Name */}
                <div>
                    <label htmlFor="campName" className="block text-sm font-medium text-gray-700 mb-2">
                        Camp Name *
                    </label>
                    <input
                        type="text"
                        id="campName"
                        {...register('campName', {
                            required: 'Camp name is required',
                            minLength: { value: 3, message: 'Camp name must be at least 3 characters' }
                        })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        placeholder="e.g., General Health Checkup Camp"
                    />
                    {errors.campName && (
                        <p className="mt-1 text-sm text-red-600">{errors.campName.message}</p>
                    )}
                </div>

                {/* Image URL */}
                <div>
                    <label htmlFor="image" className="block text-sm font-medium text-gray-700 mb-2">
                        Image URL
                    </label>
                    <input
                        type="url"
                        id="image"
                        {...register('image', {
                            pattern: {
                                value: /^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)$/i,
                                message: 'Please enter a valid image URL'
                            }
                        })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        placeholder="https://example.com/image.jpg (optional)"
                    />
                    {errors.image && (
                        <p className="mt-1 text-sm text-red-600">{errors.image.message}</p>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Camp Fees */}
                    <div>
                        <label htmlFor="campFees" className="block text-sm font-medium text-gray-700 mb-2">
                            Camp Fees (USD) *
                        </label>
                        <input
                            type="number"
                            id="campFees"
                            min="0"
                            step="1"
                            {...register('campFees', {
                                required: 'Camp fees is required',
                                min: { value: 0, message: 'Fees cannot be negative' },
                                max: { value: 1000, message: 'Fees cannot exceed $1000' }
                            })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            placeholder="50"
                        />
                        {errors.campFees && (
                            <p className="mt-1 text-sm text-red-600">{errors.campFees.message}</p>
                        )}
                    </div>

                    {/* Date and Time */}
                    <div>
                        <label htmlFor="dateTime" className="block text-sm font-medium text-gray-700 mb-2">
                            Date & Time *
                        </label>
                        <input
                            type="datetime-local"
                            id="dateTime"
                            {...register('dateTime', {
                                required: 'Date and time is required',
                                validate: {
                                    futureDate: (value) => {
                                        const selectedDate = new Date(value);
                                        const now = new Date();
                                        return selectedDate > now || 'Date must be in the future';
                                    }
                                }
                            })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        />
                        {errors.dateTime && (
                            <p className="mt-1 text-sm text-red-600">{errors.dateTime.message}</p>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Location */}
                    <div>
                        <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-2">
                            Location *
                        </label>
                        <input
                            type="text"
                            id="location"
                            {...register('location', {
                                required: 'Location is required',
                                minLength: { value: 3, message: 'Location must be at least 3 characters' }
                            })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            placeholder="e.g., Downtown Community Center"
                        />
                        {errors.location && (
                            <p className="mt-1 text-sm text-red-600">{errors.location.message}</p>
                        )}
                    </div>

                    {/* Healthcare Professional */}
                    <div>
                        <label htmlFor="healthcareProfessional" className="block text-sm font-medium text-gray-700 mb-2">
                            Healthcare Professional *
                        </label>
                        <input
                            type="text"
                            id="healthcareProfessional"
                            {...register('healthcareProfessional', {
                                required: 'Healthcare professional name is required',
                                minLength: { value: 2, message: 'Name must be at least 2 characters' }
                            })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            placeholder="e.g., Dr. Smith"
                        />
                        {errors.healthcareProfessional && (
                            <p className="mt-1 text-sm text-red-600">{errors.healthcareProfessional.message}</p>
                        )}
                    </div>
                </div>

                {/* Target Audience */}
                <div>
                    <label htmlFor="targetAudience" className="block text-sm font-medium text-gray-400 mb-2">
                        Target Audience *
                    </label>
                    <select
                        id="targetAudience"
                        {...register('targetAudience', {
                            required: 'Target audience is required'
                        })}
                        className="w-full px-3 py-2 border border-gray-300 bg-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    >
                        <option value="">Select target audience</option>
                        <option value="General">General (All Ages)</option>
                        <option value="Children">Children (0-12 years)</option>
                        <option value="Teenagers">Teenagers (13-19 years)</option>
                        <option value="Adults">Adults (20-59 years)</option>
                        <option value="Seniors">Seniors (60+ years)</option>
                        <option value="Women">Women</option>
                        <option value="Men">Men</option>
                        <option value="Pregnant Women">Pregnant Women</option>
                    </select>
                    {errors.targetAudience && (
                        <p className="mt-1 text-sm text-red-600">{errors.targetAudience.message}</p>
                    )}
                </div>

                {/* Description */}
                <div>
                    <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                        Description *
                    </label>
                    <textarea
                        id="description"
                        rows={4}
                        {...register('description', {
                            required: 'Description is required',
                            minLength: { value: 20, message: 'Description must be at least 20 characters' },
                            maxLength: { value: 500, message: 'Description cannot exceed 500 characters' }
                        })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Provide a detailed description of the camp services and what participants can expect..."
                    />
                    {errors.description && (
                        <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
                    )}
                    <p className="mt-1 text-sm text-gray-500">
                        {watch('description')?.length || 0}/500 characters
                    </p>
                </div>

                {/* Specialized Services */}
                <div>
                    <label htmlFor="specializedServices" className="block text-sm font-medium text-gray-700 mb-2">
                        Specialized Services *
                    </label>
                    <input
                        type="text"
                        id="specializedServices"
                        {...register('specializedServices', {
                            required: 'At least one specialized service is required'
                        })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        placeholder="e.g., Blood Pressure Check, Diabetes Screening, BMI Assessment (comma-separated)"
                    />
                    {errors.specializedServices && (
                        <p className="mt-1 text-sm text-red-600">{errors.specializedServices.message}</p>
                    )}
                    <p className="mt-1 text-sm text-gray-500">
                        Enter services separated by commas
                    </p>
                </div>

                {/* Submit Button */}
                <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
                    <Button
                        type="button"
                        variant="secondary"
                        onClick={() => reset()}
                        disabled={loading}
                    >
                        Reset Form
                    </Button>
                    <Button
                        type="submit"
                        variant="primary"
                        loading={loading}
                        disabled={loading}
                    >
                        {loading ? 'Creating Camp...' : 'Create Camp'}
                    </Button>
                </div>
            </form>
        </div>
        </>
    );
};

export default AddCampForm;