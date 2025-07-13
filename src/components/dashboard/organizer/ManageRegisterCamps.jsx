import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import LoadingSpinner from '../../common/LoadingSpinner';
import Button from '../../common/Button';
import Modal from '../../common/Modal';
import { registrationAPI } from '../../../services/api';
import toast from 'react-hot-toast';
import Swal from 'sweetalert2';

const ManageRegisterCamps = () => {
    const [registrations, setRegistrations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedRegistration, setSelectedRegistration] = useState(null);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [filterStatus, setFilterStatus] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [sortBy, setSortBy] = useState('newest');

    // Fetch registrations on component mount
    useEffect(() => {
        fetchRegistrations();
    }, []);

    const fetchRegistrations = async () => {
        try {
            setLoading(true);
            const response = await registrationAPI.getOrganizerRegistrations();
            if (response.data) {
                setRegistrations(response.data);
            }
        } catch (error) {
            console.error('Error fetching registrations:', error);
            toast.error('Failed to load registrations. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleApproveRegistration = async (registrationId) => {
        const result = await Swal.fire({
            title: 'Approve Registration',
            text: 'Are you sure you want to approve this registration?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#10b981',
            cancelButtonColor: '#ef4444',
            confirmButtonText: 'Yes, Approve',
            cancelButtonText: 'Cancel'
        });

        if (result.isConfirmed) {
            try {
                await registrationAPI.confirmRegistration(registrationId);
                await Swal.fire({
                    title: 'Registration Approved!',
                    text: 'The registration has been successfully approved.',
                    icon: 'success',
                    confirmButtonColor: '#10b981',
                    timer: 2000,
                    timerProgressBar: true
                });
                fetchRegistrations(); // Refresh the list
            } catch (error) {
                console.error('Error approving registration:', error);
                Swal.fire({
                    title: 'Error',
                    text: 'Failed to approve registration. Please try again.',
                    icon: 'error',
                    confirmButtonColor: '#ef4444'
                });
            }
        }
    };

    const handleRejectRegistration = async (registrationId) => {
        const result = await Swal.fire({
            title: 'Reject Registration',
            text: 'Are you sure you want to reject this registration? This action cannot be undone.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Yes, Reject',
            cancelButtonText: 'Cancel'
        });

        if (result.isConfirmed) {
            try {
                await registrationAPI.cancelRegistration(registrationId);
                await Swal.fire({
                    title: 'Registration Rejected',
                    text: 'The registration has been rejected.',
                    icon: 'success',
                    confirmButtonColor: '#10b981',
                    timer: 2000,
                    timerProgressBar: true
                });
                fetchRegistrations(); // Refresh the list
            } catch (error) {
                console.error('Error rejecting registration:', error);
                Swal.fire({
                    title: 'Error',
                    text: 'Failed to reject registration. Please try again.',
                    icon: 'error',
                    confirmButtonColor: '#ef4444'
                });
            }
        }
    };

    const handleViewDetails = (registration) => {
        setSelectedRegistration(registration);
        setShowDetailsModal(true);
    };

    const getStatusBadge = (status) => {
        const statusClasses = {
            pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
            confirmed: 'bg-green-100 text-green-800 border-green-200',
            cancelled: 'bg-red-100 text-red-800 border-red-200',
            rejected: 'bg-gray-100 text-gray-800 border-gray-200'
        };

        return (
            <span className={`px-2 py-1 text-xs font-medium rounded-full border ${statusClasses[status] || statusClasses.pending}`}>
                {status?.charAt(0).toUpperCase() + status?.slice(1) || 'Pending'}
            </span>
        );
    };

    const getPaymentStatusBadge = (paymentStatus) => {
        const statusClasses = {
            paid: 'bg-green-100 text-green-800 border-green-200',
            pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
            failed: 'bg-red-100 text-red-800 border-red-200'
        };

        return (
            <span className={`px-2 py-1 text-xs font-medium rounded-full border ${statusClasses[paymentStatus] || statusClasses.pending}`}>
                {paymentStatus?.charAt(0).toUpperCase() + paymentStatus?.slice(1) || 'Pending'}
            </span>
        );
    };

    // Filter and sort registrations
    const filteredRegistrations = registrations
        .filter(registration => {
            const matchesStatus = filterStatus === 'all' || registration.status === filterStatus;
            const matchesSearch = searchTerm === '' || 
                registration.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                registration.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                registration.campName.toLowerCase().includes(searchTerm.toLowerCase());
            return matchesStatus && matchesSearch;
        })
        .sort((a, b) => {
            switch (sortBy) {
                case 'newest':
                    return new Date(b.registrationDate) - new Date(a.registrationDate);
                case 'oldest':
                    return new Date(a.registrationDate) - new Date(b.registrationDate);
                case 'name':
                    return a.name.localeCompare(b.name);
                case 'camp':
                    return a.campName.localeCompare(b.campName);
                default:
                    return 0;
            }
        });

    const formatDate = (dateString) => {
        try {
            return format(new Date(dateString), 'MMM dd, yyyy');
        } catch {
            return 'Invalid Date';
        }
    };

    const formatDateTime = (dateString) => {
        try {
            return format(new Date(dateString), 'MMM dd, yyyy h:mm a');
        } catch {
            return 'Invalid Date';
        }
    };

    if (loading) {
        return <LoadingSpinner fullScreen text="Loading registrations..." />;
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">Manage Registrations</h2>
                        <p className="text-gray-600 mt-1">
                            View and manage all camp registrations
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="bg-blue-50 px-3 py-2 rounded-lg">
                            <span className="text-sm font-medium text-blue-700">
                                Total: {registrations.length} registrations
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters and Search */}
            <div className="bg-white rounded-lg shadow-md p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Search */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Search
                        </label>
                        <input
                            type="text"
                            placeholder="Search by name, email, or camp..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                    </div>

                    {/* Status Filter */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Filter by Status
                        </label>
                        <select
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                            <option value="all">All Status</option>
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="cancelled">Cancelled</option>
                            <option value="rejected">Rejected</option>
                        </select>
                    </div>

                    {/* Sort */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Sort by
                        </label>
                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                            <option value="newest">Newest First</option>
                            <option value="oldest">Oldest First</option>
                            <option value="name">Name (A-Z)</option>
                            <option value="camp">Camp Name</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Registrations Table */}
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
                {filteredRegistrations.length === 0 ? (
                    <div className="p-8 text-center">
                        <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No registrations found</h3>
                        <p className="text-gray-500">
                            {searchTerm || filterStatus !== 'all' 
                                ? 'No registrations match your current filters.' 
                                : 'No registrations have been submitted yet.'}
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Participant
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Camp
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Registration Date
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Status
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Payment
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {filteredRegistrations.map((registration) => (
                                    <tr key={registration._id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div>
                                                <div className="text-sm font-medium text-gray-900">
                                                    {registration.name}
                                                </div>
                                                <div className="text-sm text-gray-500">
                                                    {registration.email}
                                                </div>
                                                <div className="text-xs text-gray-400">
                                                    Age: {registration.age} • {registration.gender}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">
                                                {registration.campName}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {formatDate(registration.registrationDate)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {getStatusBadge(registration.status)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {getPaymentStatusBadge(registration.paymentStatus)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                                            <Button
                                                onClick={() => handleViewDetails(registration)}
                                                variant="ghost"
                                                size="sm"
                                                className="text-blue-600 hover:text-blue-700"
                                            >
                                                View
                                            </Button>
                                            
                                            {registration.status === 'pending' && (
                                                <>
                                                    <Button
                                                        onClick={() => handleApproveRegistration(registration._id)}
                                                        variant="ghost"
                                                        size="sm"
                                                        className="text-green-600 hover:text-green-700"
                                                    >
                                                        Approve
                                                    </Button>
                                                    <Button
                                                        onClick={() => handleRejectRegistration(registration._id)}
                                                        variant="ghost"
                                                        size="sm"
                                                        className="text-red-600 hover:text-red-700"
                                                    >
                                                        Reject
                                                    </Button>
                                                </>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Registration Details Modal */}
            <Modal
                isOpen={showDetailsModal}
                onClose={() => setShowDetailsModal(false)}
                title="Registration Details"
                size="lg"
            >
                {selectedRegistration && (
                    <div className="space-y-6">
                        {/* Camp Information */}
                        <div className="bg-blue-50 p-4 rounded-lg">
                            <h4 className="font-medium text-blue-900 mb-2">Camp Information</h4>
                            <p className="text-blue-800">{selectedRegistration.campName}</p>
                        </div>

                        {/* Participant Details */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Full Name
                                </label>
                                <p className="text-gray-900">{selectedRegistration.name}</p>
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Email
                                </label>
                                <p className="text-gray-900">{selectedRegistration.email}</p>
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Phone
                                </label>
                                <p className="text-gray-900">{selectedRegistration.phone}</p>
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Age
                                </label>
                                <p className="text-gray-900">{selectedRegistration.age} years old</p>
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Gender
                                </label>
                                <p className="text-gray-900 capitalize">{selectedRegistration.gender}</p>
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Emergency Contact
                                </label>
                                <p className="text-gray-900">{selectedRegistration.emergencyContact}</p>
                            </div>
                        </div>

                        {/* Medical History */}
                        {selectedRegistration.medicalHistory && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Medical History
                                </label>
                                <p className="text-gray-900 bg-gray-50 p-3 rounded-md">
                                    {selectedRegistration.medicalHistory}
                                </p>
                            </div>
                        )}

                        {/* Registration Status */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Registration Date
                                </label>
                                <p className="text-gray-900">{formatDateTime(selectedRegistration.registrationDate)}</p>
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Status
                                </label>
                                <div className="mt-1">
                                    {getStatusBadge(selectedRegistration.status)}
                                </div>
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Payment Status
                                </label>
                                <div className="mt-1">
                                    {getPaymentStatusBadge(selectedRegistration.paymentStatus)}
                                </div>
                            </div>
                        </div>

                        {/* Payment Method */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Payment Method
                            </label>
                            <p className="text-gray-900 capitalize">{selectedRegistration.paymentMethod}</p>
                        </div>

                        {/* Action Buttons */}
                        {selectedRegistration.status === 'pending' && (
                            <div className="flex gap-3 pt-4 border-t">
                                <Button
                                    onClick={() => {
                                        handleApproveRegistration(selectedRegistration._id);
                                        setShowDetailsModal(false);
                                    }}
                                    variant="primary"
                                    className="bg-green-600 hover:bg-green-700"
                                >
                                    Approve Registration
                                </Button>
                                <Button
                                    onClick={() => {
                                        handleRejectRegistration(selectedRegistration._id);
                                        setShowDetailsModal(false);
                                    }}
                                    variant="outline"
                                    className="border-red-300 text-red-700 hover:bg-red-50"
                                >
                                    Reject Registration
                                </Button>
                            </div>
                        )}
                    </div>
                )}
            </Modal>
        </div>
    );
};

export default ManageRegisterCamps;