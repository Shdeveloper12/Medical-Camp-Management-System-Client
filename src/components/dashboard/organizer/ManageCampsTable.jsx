import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import Swal from 'sweetalert2';
import { campAPI } from '../../../services/api';
import LoadingSpinner from '../../common/LoadingSpinner';
import Modal from '../../common/Modal';
import Button from '../../common/Button';
import { Helmet } from 'react-helmet';

const ManageCampsTable = () => {
    const [camps, setCamps] = useState([]);
    const [loading, setLoading] = useState(true);
    const [deleteModal, setDeleteModal] = useState({ isOpen: false, camp: null });
    const [editModal, setEditModal] = useState({ isOpen: false, camp: null });
    const [updateLoading, setUpdateLoading] = useState(false);
    const [deleteLoading, setDeleteLoading] = useState(false);

    // Debug modal states
    console.log('Modal states:', { deleteModal, editModal });

    const {
        register,
        handleSubmit,
        formState: { errors },
        reset: resetForm,
        setValue
    } = useForm();

    // Helper functions for formatting
    const formatDate = (dateString) => {
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch {
            return 'Invalid Date';
        }
    };

    const formatCurrency = (amount) => {
        try {
            return new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD'
            }).format(amount);
        } catch {
            return `$${amount}`;
        }
    };

    // Fetch camps on component mount
    useEffect(() => {
        fetchCamps();
    }, []);

    const fetchCamps = async () => {
        try {
            setLoading(true);
            const response = await campAPI.getAllCamps();
            setCamps(response.data || []);
        } catch (error) {
            console.error('Error fetching camps:', error);
            toast.error('Failed to fetch camps');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (campId) => {
        try {
            setDeleteLoading(true);
            await campAPI.deleteCamp(campId);
            toast.success('Camp deleted successfully!');
            setCamps(camps.filter(camp => camp._id !== campId));
            setDeleteModal({ isOpen: false, camp: null });
        } catch (error) {
            console.error('Error deleting camp:', error);
            toast.error('Failed to delete camp. Please try again.');
        } finally {
            setDeleteLoading(false);
        }
    };

    const handleUpdate = async (data) => {
        console.log('handleUpdate called with data:', data);
        console.log('editModal.camp:', editModal.camp);
        
        // Show SweetAlert2 confirmation dialog
        const result = await Swal.fire({
            title: 'Update Medical Camp?',
            html: `
                <div class="text-left">
                    <p class="mb-3"><strong>Are you sure you want to update this camp?</strong></p>
                    <div class="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm">
                        <p><strong>📋 Camp:</strong> ${data.campName}</p>
                        <p><strong>📅 Date:</strong> ${new Date(data.dateTime).toLocaleDateString()}</p>
                        <p><strong>📍 Location:</strong> ${data.location}</p>
                        <p><strong>💰 Fees:</strong> $${data.campFees}</p>
                        <p><strong>👨‍⚕️ Professional:</strong> ${data.healthcareProfessional}</p>
                    </div>
                </div>
            `,
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: '✅ Yes, Update Camp!',
            cancelButtonText: '❌ Cancel',
            reverseButtons: true,
            focusConfirm: false,
            customClass: {
                popup: 'swal2-popup-custom',
                title: 'text-lg font-semibold',
                htmlContainer: 'text-sm'
            }
        });

        // If user cancelled, don't proceed
        if (!result.isConfirmed) {
            console.log('Update cancelled by user');
            return;
        }
        
        try {
            setUpdateLoading(true);
            
            const campData = {
                campName: data.campName,
                image: data.image || "https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=400",
                campFees: parseInt(data.campFees),
                dateTime: new Date(data.dateTime).toISOString(),
                location: data.location,
                healthcareProfessional: data.healthcareProfessional,
                description: data.description,
                targetAudience: data.targetAudience,
                specializedServices: data.specializedServices
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean),
            };

            console.log('Sending camp data to API:', campData);
            console.log('Camp ID:', editModal.camp._id);

            const response = await campAPI.updateCamp(editModal.camp._id, campData);
            console.log('API response:', response);
            
            if (response.status === 200 || response.data?.message === "Camp updated successfully") {
                // Show success SweetAlert
                await Swal.fire({
                    title: 'Success!',
                    html: `
                        <div class="text-center">
                            <p class="mb-3">🎉 <strong>${data.campName}</strong> has been updated successfully!</p>
                            <div class="bg-green-50 border border-green-200 rounded-lg p-3 text-sm">
                                <p>✅ All changes have been saved</p>
                                <p>✅ Camp data is now up to date</p>
                                <p>✅ Participants will see the latest information</p>
                            </div>
                        </div>
                    `,
                    icon: 'success',
                    confirmButtonColor: '#10b981',
                    confirmButtonText: '🎯 Perfect!',
                    timer: 3000,
                    timerProgressBar: true
                });
                
                toast.success('Camp updated successfully!');
                
                // Update the camp in the local state
                setCamps(camps.map(camp => 
                    camp._id === editModal.camp._id 
                        ? { ...camp, ...campData, _id: editModal.camp._id } 
                        : camp
                ));
                
                setEditModal({ isOpen: false, camp: null });
                resetForm();
                
                // Refresh camps to get latest data
                await fetchCamps();
            } else {
                throw new Error('Failed to update camp');
            }
        } catch (error) {
            console.error('Error updating camp:', error);
            console.error('Error response:', error.response?.data);
            const errorMessage = error.response?.data?.error || error.message || 'Failed to update camp';
            
            // Show error SweetAlert
            await Swal.fire({
                title: 'Update Failed!',
                html: `
                    <div class="text-center">
                        <p class="mb-3">❌ <strong>Could not update the camp</strong></p>
                        <div class="bg-red-50 border border-red-200 rounded-lg p-3 text-sm">
                            <p><strong>Error:</strong> ${errorMessage}</p>
                            <p>Please try again or contact support if the problem persists.</p>
                        </div>
                    </div>
                `,
                icon: 'error',
                confirmButtonColor: '#ef4444',
                confirmButtonText: '🔄 Try Again'
            });
            
            toast.error(`Update failed: ${errorMessage}`);
        } finally {
            setUpdateLoading(false);
        }
    };

    const openEditModal = (camp) => {
        console.log('Opening edit modal for camp:', camp);
        setEditModal({ isOpen: true, camp });
        
        // Pre-fill the form with existing camp data
        setValue('campName', camp.campName);
        setValue('image', camp.image || '');
        setValue('campFees', camp.campFees);
        setValue('dateTime', camp.dateTime ? new Date(camp.dateTime).toISOString().slice(0, 16) : '');
        setValue('location', camp.location);
        setValue('healthcareProfessional', camp.healthcareProfessional);
        setValue('description', camp.description);
        setValue('targetAudience', camp.targetAudience);
        setValue('specializedServices', camp.specializedServices?.join(', ') || '');
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <LoadingSpinner />
            </div>
        );
    }

    return (
        <>
        <Helmet>
            <title className='font-open-sans'>MCMS | Manage Camps</title>
        </Helmet>
        <div className="bg-white rounded-lg shadow-md p-3 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 sm:mb-6 space-y-3 sm:space-y-0">
                <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Manage Camps</h2>
                    <p className="text-sm sm:text-base text-gray-600">View and manage all your medical camps</p>
                </div>
                <Button 
                    onClick={fetchCamps}
                    variant="secondary"
                    className="flex items-center justify-center gap-2 w-full sm:w-auto"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Refresh
                </Button>
                
                
            </div>

            {camps.length === 0 ? (
                <div className="text-center py-12">
                    <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                        <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No camps found</h3>
                    <p className="text-gray-500">You haven't created any medical camps yet.</p>
                </div>
            ) : (
                <>
                    {/* Desktop Table View */}
                    <div className="hidden lg:block overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Camp Details
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Date & Time
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Location
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Fees
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Professional
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {camps.map((camp) => (
                                    <tr key={camp._id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <div className="flex-shrink-0 h-12 w-12">
                                                    <img 
                                                        className="h-12 w-12 rounded-lg object-cover" 
                                                        src={camp.image || "https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=400"} 
                                                        alt={camp.campName}
                                                    />
                                                </div>
                                                <div className="ml-4">
                                                    <div className="text-sm font-medium text-gray-900">
                                                        {camp.campName}
                                                    </div>
                                                    <div className="text-sm text-gray-500">
                                                        {camp.targetAudience}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {formatDate(camp.dateTime)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {camp.location}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {formatCurrency(camp.campFees)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {camp.healthcareProfessional}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                            <div className="flex space-x-2">
                                                <button
                                                    onClick={() => openEditModal(camp)}
                                                    className="text-indigo-600 hover:text-indigo-900 p-1 rounded"
                                                    title="Edit Camp"
                                                >
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                    </svg>
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        console.log('Opening delete modal for camp:', camp);
                                                        setDeleteModal({ isOpen: true, camp });
                                                    }}
                                                    className="text-red-600 hover:text-red-900 p-1 rounded"
                                                    title="Delete Camp"
                                                >
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                    </svg>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile/Tablet Card View */}
                    <div className="lg:hidden space-y-4">
                        {camps.map((camp) => (
                            <div key={camp._id} className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
                                {/* Camp Header */}
                                <div className="flex items-start space-x-3 mb-4">
                                    <div className="flex-shrink-0">
                                        <img 
                                            className="h-16 w-16 sm:h-20 sm:w-20 rounded-lg object-cover" 
                                            src={camp.image || "https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=400"} 
                                            alt={camp.campName}
                                        />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h3 className="text-base sm:text-lg font-semibold text-gray-900 truncate">
                                            {camp.campName}
                                        </h3>
                                        <p className="text-sm text-gray-500 mt-1">
                                            {camp.targetAudience}
                                        </p>
                                        <div className="flex items-center mt-2">
                                            <span className="text-lg sm:text-xl font-bold text-green-600">
                                                {formatCurrency(camp.campFees)}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Camp Details Grid */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                                    <div className="space-y-2">
                                        <div className="flex items-start space-x-2">
                                            <svg className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3a2 2 0 012-2h4a2 2 0 012 2v4m-6 4v10m4-10v10M5 9h14l-1 12H6L5 9z" />
                                            </svg>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-xs text-gray-500 uppercase tracking-wide">Date & Time</p>
                                                <p className="text-sm text-gray-900 break-words">
                                                    {formatDate(camp.dateTime)}
                                                </p>
                                            </div>
                                        </div>
                                        
                                        <div className="flex items-start space-x-2">
                                            <svg className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                            </svg>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-xs text-gray-500 uppercase tracking-wide">Location</p>
                                                <p className="text-sm text-gray-900 break-words">
                                                    {camp.location}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div className="space-y-2">
                                        <div className="flex items-start space-x-2">
                                            <svg className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                            </svg>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-xs text-gray-500 uppercase tracking-wide">Professional</p>
                                                <p className="text-sm text-gray-900 break-words">
                                                    {camp.healthcareProfessional}
                                                </p>
                                            </div>
                                        </div>
                                        
                                        {camp.specializedServices && camp.specializedServices.length > 0 && (
                                            <div className="flex items-start space-x-2">
                                                <svg className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                                                </svg>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-xs text-gray-500 uppercase tracking-wide">Services</p>
                                                    <p className="text-sm text-gray-900 break-words">
                                                        {camp.specializedServices.slice(0, 2).join(', ')}{camp.specializedServices.length > 2 && '...'}
                                                    </p>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="flex space-x-3 pt-3 border-t border-gray-100">
                                    <button
                                        onClick={() => openEditModal(camp)}
                                        className="flex-1 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 flex items-center justify-center space-x-2"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                        </svg>
                                        <span>Edit</span>
                                    </button>
                                    <button
                                        onClick={() => {
                                            console.log('Opening delete modal for camp:', camp);
                                            setDeleteModal({ isOpen: true, camp });
                                        }}
                                        className="flex-1 bg-red-50 text-red-700 hover:bg-red-100 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 flex items-center justify-center space-x-2"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
                                        <span>Delete</span>
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            )}

            {/* Enhanced Delete Confirmation Modal */}
            <Modal
                isOpen={deleteModal.isOpen}
                onClose={() => setDeleteModal({ isOpen: false, camp: null })}
                title="Delete Medical Camp"
            >
                <div className="flex items-center mb-6">
                    <div className="mx-auto flex-shrink-0 flex items-center justify-center h-16 w-16 rounded-full bg-red-100">
                        <svg className="h-8 w-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                        </svg>
                    </div>
                </div>
                <div className="text-center">
                    <h3 className="text-xl font-semibold text-gray-900 mb-4">
                        Delete "{deleteModal.camp?.campName}"?
                    </h3>
                    
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                        <div className="flex">
                            <div className="flex-shrink-0">
                                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                </svg>
                            </div>
                            <div className="ml-3">
                                <h4 className="text-sm font-medium text-red-800">
                                    This action cannot be undone
                                </h4>
                                <div className="mt-2 text-sm text-red-700">
                                    <ul className="list-disc list-inside space-y-1">
                                        <li>All camp information will be permanently deleted</li>
                                        <li>Participant registrations will be affected</li>
                                        <li>Associated data cannot be recovered</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="mb-4 text-sm text-gray-600">
                        <p><strong>Camp Details:</strong></p>
                        <p>📅 {deleteModal.camp?.dateTime ? formatDate(deleteModal.camp.dateTime) : 'N/A'}</p>
                        <p>📍 {deleteModal.camp?.location}</p>
                        <p>💰 {deleteModal.camp?.campFees ? formatCurrency(deleteModal.camp.campFees) : 'N/A'}</p>
                    </div>
                </div>
                
                <div className="flex space-x-3 justify-center">
                    <Button
                        variant="secondary"
                        onClick={() => setDeleteModal({ isOpen: false, camp: null })}
                        disabled={deleteLoading}
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="primary"
                        onClick={() => handleDelete(deleteModal.camp._id)}
                        loading={deleteLoading}
                        disabled={deleteLoading}
                        className="bg-red-600 hover:bg-red-700 focus:ring-red-500"
                    >
                        {deleteLoading ? 'Deleting...' : 'Delete Camp'}
                    </Button>
                </div>
            </Modal>

            {/* Complete Edit/Update Modal */}
            <Modal
                isOpen={editModal.isOpen}
                onClose={() => {
                    setEditModal({ isOpen: false, camp: null });
                    resetForm();
                }}
                title="Edit Medical Camp"
                size="lg"
            >
                <form 
                    onSubmit={handleSubmit(
                        (data) => {
                            console.log('Form submitted with valid data:', data);
                            handleUpdate(data);
                        },
                        (errors) => {
                            console.log('Form validation errors:', errors);
                            toast.error('Please fix the form errors before submitting');
                        }
                    )} 
                    className="space-y-4 sm:space-y-6 p-3 sm:p-6"
                >
                    {console.log('Form rendered, editModal.camp:', editModal.camp)}
                        {/* Camp Name */}
                        <div>
                            <label htmlFor="edit-campName" className="block text-sm text-gray-700 font-medium  mb-2">
                                Camp Name *
                            </label>
                            <input
                                type="text"
                                id="edit-campName"
                                {...register('campName', {
                                    required: 'Camp name is required',
                                    minLength: { value: 3, message: 'Camp name must be at least 3 characters' }
                                })}
                                className="w-full px-3 py-2 border text-gray-400 border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                placeholder="e.g., General Health Checkup Camp"
                            />
                            {errors.campName && (
                                <p className="mt-1 text-sm text-red-600">{errors.campName.message}</p>
                            )}
                        </div>

                        {/* Image URL */}
                        <div>
                            <label htmlFor="edit-image" className="block text-sm font-medium text-gray-700 mb-2">
                                Image URL
                            </label>
                            <input
                                type="url"
                                id="edit-image"
                                {...register('image', {
                                    pattern: {
                                        value: /^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)$/i,
                                        message: 'Please enter a valid image URL'
                                    }
                                })}
                                className="w-full px-3 py-2 border border-gray-300 text-gray-400 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                placeholder="https://example.com/image.jpg (optional)"
                            />
                            {errors.image && (
                                <p className="mt-1 text-sm text-red-600">{errors.image.message}</p>
                            )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                            {/* Camp Fees */}
                            <div>
                                <label htmlFor="edit-campFees" className="block text-sm font-medium text-gray-700 mb-2">
                                    Camp Fees (USD) *
                                </label>
                                <input
                                    type="number"
                                    id="edit-campFees"
                                    min="0"
                                    step="1"
                                    {...register('campFees', {
                                        required: 'Camp fees is required',
                                        min: { value: 0, message: 'Fees cannot be negative' },
                                        max: { value: 1000, message: 'Fees cannot exceed $1000' }
                                    })}
                                    className="w-full px-3 py-2 border border-gray-300 text-gray-400 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                    placeholder="50"
                                />
                                {errors.campFees && (
                                    <p className="mt-1 text-sm text-red-600">{errors.campFees.message}</p>
                                )}
                            </div>

                            {/* Date and Time */}
                            <div>
                                <label htmlFor="edit-dateTime" className="block text-sm font-medium text-gray-700 mb-2">
                                    Date & Time *
                                </label>
                                <input
                                    type="datetime-local"
                                    id="edit-dateTime"
                                    {...register('dateTime', {
                                        required: 'Date and time is required'
                                    })}
                                    className="w-full px-3 py-2 border border-gray-300 text-gray-400 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                />
                                {errors.dateTime && (
                                    <p className="mt-1 text-sm text-red-600">{errors.dateTime.message}</p>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                            {/* Location */}
                            <div>
                                <label htmlFor="edit-location" className="block text-sm font-medium text-gray-700 mb-2">
                                    Location *
                                </label>
                                <input
                                    type="text"
                                    id="edit-location"
                                    {...register('location', {
                                        required: 'Location is required',
                                        minLength: { value: 3, message: 'Location must be at least 3 characters' }
                                    })}
                                    className="w-full px-3 py-2 border border-gray-300 text-gray-400 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                    placeholder="e.g., Downtown Community Center"
                                />
                                {errors.location && (
                                    <p className="mt-1 text-sm text-red-600">{errors.location.message}</p>
                                )}
                            </div>

                            {/* Healthcare Professional */}
                            <div>
                                <label htmlFor="edit-healthcareProfessional" className="block text-sm font-medium text-gray-700 mb-2">
                                    Healthcare Professional *
                                </label>
                                <input
                                    type="text"
                                    id="edit-healthcareProfessional"
                                    {...register('healthcareProfessional', {
                                        required: 'Healthcare professional name is required',
                                        minLength: { value: 2, message: 'Name must be at least 2 characters' }
                                    })}
                                    className="w-full px-3 py-2 border border-gray-300 text-gray-400 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                    placeholder="e.g., Dr. Smith"
                                />
                                {errors.healthcareProfessional && (
                                    <p className="mt-1 text-sm text-red-600">{errors.healthcareProfessional.message}</p>
                                )}
                            </div>
                        </div>

                        {/* Target Audience */}
                        <div>
                            <label htmlFor="edit-targetAudience" className="block text-sm font-medium text-gray-700 mb-2">
                                Target Audience *
                            </label>
                            <select
                                id="edit-targetAudience"
                                {...register('targetAudience', {
                                    required: 'Target audience is required'
                                })}
                                className="w-full px-3 py-2 border border-gray-300 text-gray-400 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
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
                            <label htmlFor="edit-description" className="block text-sm font-medium text-gray-700 mb-2">
                                Description *
                            </label>
                            <textarea
                                id="edit-description"
                                rows={4}
                                {...register('description', {
                                    required: 'Description is required',
                                    minLength: { value: 20, message: 'Description must be at least 20 characters' },
                                    maxLength: { value: 500, message: 'Description cannot exceed 500 characters' }
                                })}
                                className="w-full px-3 py-2 border border-gray-300 text-gray-400 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                placeholder="Provide a detailed description of the camp services..."
                            />
                            {errors.description && (
                                <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
                            )}
                        </div>

                        {/* Specialized Services */}
                        <div>
                            <label htmlFor="edit-specializedServices" className="block text-sm font-medium text-gray-700 mb-2">
                                Specialized Services *
                            </label>
                            <input
                                type="text"
                                id="edit-specializedServices"
                                {...register('specializedServices', {
                                    required: 'At least one specialized service is required'
                                })}
                                className="w-full px-3 py-2 border border-gray-300 text-gray-400 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                placeholder="e.g., Blood Pressure Check, Diabetes Screening, BMI Assessment (comma-separated)"
                            />
                            {errors.specializedServices && (
                                <p className="mt-1 text-sm text-red-600">{errors.specializedServices.message}</p>
                            )}
                            <p className="mt-1 text-sm text-gray-500">
                                Enter services separated by commas
                            </p>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-3 justify-end pt-4 sm:pt-6 border-t border-gray-200">
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() => {
                                    console.log('Cancel button clicked');
                                    setEditModal({ isOpen: false, camp: null });
                                    resetForm();
                                }}
                                disabled={updateLoading}
                                className="w-full sm:w-auto"
                            >
                                Cancel
                            </Button>
                            
                            <Button
                                type="button"
                                variant="primary"
                                loading={updateLoading}
                                disabled={updateLoading}
                                onClick={handleSubmit((data) => {
                                    console.log('Update button clicked with form data:', data);
                                    handleUpdate(data);
                                }, (errors) => {
                                    console.log('Form validation errors:', errors);
                                    toast.error('Please fix the form errors before submitting');
                                })}
                                className="w-full sm:w-auto"
                            >
                                {updateLoading ? 'Updating...' : 'Update Camp'}
                            </Button>
                        </div>
                    </form>
                </Modal>
            </div></>
        );
    };

    export default ManageCampsTable;