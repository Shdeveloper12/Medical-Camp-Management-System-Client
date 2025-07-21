import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import LoadingSpinner from '../../common/LoadingSpinner';
import Button from '../../common/Button';
import Modal from '../../common/Modal';
import { registrationAPI } from '../../../services/api';
import toast from 'react-hot-toast';
import Swal from 'sweetalert2';
import { Helmet } from 'react-helmet';

const ManageRegisterCamps = () => {
    const [registrations, setRegistrations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedRegistration, setSelectedRegistration] = useState(null);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [filterStatus, setFilterStatus] = useState('all');
    const [filterPaymentStatus, setFilterPaymentStatus] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [sortBy, setSortBy] = useState('newest');
    const [refreshInterval, setRefreshInterval] = useState(null);

    // Auto-refresh for real-time updates
    useEffect(() => {
        // Initial fetch
        fetchRegistrations();
        
        // Set up auto-refresh every 30 seconds for real-time updates
        const interval = setInterval(() => {
            fetchRegistrations();
        }, 30000);
        
        setRefreshInterval(interval);
        
        // Cleanup on unmount
        return () => {
            if (interval) {
                clearInterval(interval);
            }
        };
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

    // Manual refresh function
    const handleRefresh = () => {
        fetchRegistrations();
        toast.success('Data refreshed successfully!');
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

    // Calculate analytics
    const analytics = {
        total: registrations.length,
        pending: registrations.filter(r => r.status === 'pending').length,
        confirmed: registrations.filter(r => r.status === 'confirmed').length,
        cancelled: registrations.filter(r => r.status === 'cancelled').length,
        rejected: registrations.filter(r => r.status === 'rejected').length,
        paidPayments: registrations.filter(r => r.paymentStatus === 'paid').length,
        pendingPayments: registrations.filter(r => r.paymentStatus === 'pending').length,
        failedPayments: registrations.filter(r => r.paymentStatus === 'failed').length,
        totalRevenue: registrations
            .filter(r => r.paymentStatus === 'paid')
            .reduce((sum, r) => sum + (r.amountPaid || 0), 0),
        pendingRevenue: registrations
            .filter(r => r.paymentStatus === 'pending')
            .reduce((sum, r) => sum + (r.amountPaid || 0), 0)
    };

    // Filter and sort registrations
    const filteredRegistrations = registrations
        .filter(registration => {
            const matchesStatus = filterStatus === 'all' || registration.status === filterStatus;
            const matchesPaymentStatus = filterPaymentStatus === 'all' || registration.paymentStatus === filterPaymentStatus;
            const matchesSearch = searchTerm === '' || 
                registration.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                registration.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                registration.campName.toLowerCase().includes(searchTerm.toLowerCase());
            return matchesStatus && matchesPaymentStatus && matchesSearch;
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
                case 'payment':
                    return (b.campFees || 0) - (a.campFees || 0);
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
        <>
        <Helmet>
            <title className='font-open-sans'>MCMS | Manage Registrations</title>
        </Helmet>
        <div className="space-y-6">
            {/* Real-time Analytics Dashboard */}
            <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 mx-2 sm:mx-4 lg:mx-8">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 mb-4 sm:mb-6">
                    <div>
                        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 flex items-center gap-2">
                            <span className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></span>
                            Manage Registrations
                        </h2>
                        <p className="text-sm sm:text-base text-gray-600 mt-1">
                            Real-time registration and payment management
                        </p>
                    </div>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                        <Button
                            onClick={handleRefresh}
                            variant="outline"
                            size="sm"
                            className="flex items-center gap-2 w-fit"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                            </svg>
                            Refresh
                        </Button>
                        <div className="text-xs text-gray-500">
                            Auto-refresh: 30s
                        </div>
                    </div>
                </div>

                {/* Analytics Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 sm:p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs sm:text-sm font-medium text-blue-600">Total Registrations</p>
                                <p className="text-xl sm:text-2xl font-bold text-blue-900">{analytics.total}</p>
                            </div>
                            <div className="w-6 h-6 sm:w-8 sm:h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                <svg className="w-3 h-3 sm:w-4 sm:h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    <div className="bg-green-50 border border-green-200 rounded-lg p-3 sm:p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs sm:text-sm font-medium text-green-600">Total Revenue</p>
                                <p className="text-xl sm:text-2xl font-bold text-green-900">${analytics.totalRevenue}</p>
                            </div>
                            <div className="w-6 h-6 sm:w-8 sm:h-8 bg-green-100 rounded-full flex items-center justify-center">
                                <svg className="w-3 h-3 sm:w-4 sm:h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 sm:p-4 sm:col-span-1 col-span-2 sm:col-start-auto">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs sm:text-sm font-medium text-yellow-600">Pending Payments</p>
                                <p className="text-xl sm:text-2xl font-bold text-yellow-900">{analytics.pendingPayments}</p>
                                <p className="text-xs text-yellow-600">${analytics.pendingRevenue} pending</p>
                            </div>
                            <div className="w-6 h-6 sm:w-8 sm:h-8 bg-yellow-100 rounded-full flex items-center justify-center">
                                <svg className="w-3 h-3 sm:w-4 sm:h-4 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 sm:p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs sm:text-sm font-medium text-emerald-600">Confirmed</p>
                                <p className="text-xl sm:text-2xl font-bold text-emerald-900">{analytics.confirmed}</p>
                            </div>
                            <div className="w-6 h-6 sm:w-8 sm:h-8 bg-emerald-100 rounded-full flex items-center justify-center">
                                <svg className="w-3 h-3 sm:w-4 sm:h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 sm:p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs sm:text-sm font-medium text-orange-600">Pending Approval</p>
                                <p className="text-xl sm:text-2xl font-bold text-orange-900">{analytics.pending}</p>
                            </div>
                            <div className="w-6 h-6 sm:w-8 sm:h-8 bg-orange-100 rounded-full flex items-center justify-center">
                                <svg className="w-3 h-3 sm:w-4 sm:h-4 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                </svg>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Enhanced Filters and Search */}
            <div className="bg-white rounded-lg shadow-md p-3 sm:p-6 mx-2 sm:mx-4 lg:mx-8">
                <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-3 sm:mb-4">Filters & Search</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                    {/* Search */}
                    <div className="sm:col-span-2 lg:col-span-1">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Search
                        </label>
                        <input
                            type="text"
                            placeholder="Search by name, email, or camp..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 text-gray-900 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        />
                    </div>

                    {/* Status Filter */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Registration Status
                        </label>
                        <select
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 text-gray-900 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        >
                            <option value="all">All Status</option>
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="cancelled">Cancelled</option>
                            <option value="rejected">Rejected</option>
                        </select>
                    </div>

                    {/* Payment Status Filter */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Payment Status
                        </label>
                        <select
                            value={filterPaymentStatus}
                            onChange={(e) => setFilterPaymentStatus(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 text-gray-900 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        >
                            <option value="all">All Payments</option>
                            <option value="paid">Paid</option>
                            <option value="pending">Pending</option>
                            <option value="failed">Failed</option>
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
                            className="w-full px-3 py-2 border border-gray-300 text-gray-900 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        >
                            <option value="newest">Newest First</option>
                            <option value="oldest">Oldest First</option>
                            <option value="name">Name (A-Z)</option>
                            <option value="camp">Camp Name</option>
                            <option value="payment">Payment Amount</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Registrations Table */}
            <div className="bg-white rounded-lg shadow-md overflow-hidden mx-2 sm:mx-4 lg:mx-8">
                {filteredRegistrations.length === 0 ? (
                    <div className="p-6 sm:p-8 text-center">
                        <div className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                            <svg className="w-6 h-6 sm:w-8 sm:h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                        </div>
                        <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">No registrations found</h3>
                        <p className="text-sm sm:text-base text-gray-500">
                            {searchTerm || filterStatus !== 'all' 
                                ? 'No registrations match your current filters.' 
                                : 'No registrations have been submitted yet.'}
                        </p>
                    </div>
                ) : (
                    <>
                        {/* Desktop Table View */}
                        <div className="hidden lg:block overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Participant
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Camp & Fees
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Registration Date
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Status
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Payment Details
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
                                                <div>
                                                    <div className="text-sm font-medium text-gray-900">
                                                        {registration.campName}
                                                    </div>
                                                    <div className="text-sm font-semibold text-green-600">
                                                        ${registration.amountPaid || 0}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {formatDate(registration.registrationDate)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {getStatusBadge(registration.status)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="space-y-1">
                                                    {getPaymentStatusBadge(registration.paymentStatus)}
                                                    <div className="text-xs text-gray-500 capitalize">
                                                        via {registration.paymentMethod || 'card'}
                                                    </div>
                                                    {registration.paymentIntentId && (
                                                        <div className="text-xs text-gray-400 font-mono">
                                                            ID: {registration.paymentIntentId.slice(-8)}
                                                        </div>
                                                    )}
                                                </div>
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

                        {/* Mobile/Tablet Card View */}
                        <div className="lg:hidden p-3 sm:p-4 space-y-4">
                            {filteredRegistrations.map((registration) => (
                                <div key={registration._id} className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
                                    {/* Header with Name and Status */}
                                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4">
                                        <div className="flex-1">
                                            <h3 className="text-base sm:text-lg font-semibold text-gray-900">
                                                {registration.name}
                                            </h3>
                                            <p className="text-sm text-gray-500 mt-1">
                                                {registration.email}
                                            </p>
                                            <div className="flex items-center space-x-2 mt-2">
                                                <span className="text-xs text-gray-400">
                                                    Age: {registration.age}
                                                </span>
                                                <span className="text-xs text-gray-400">•</span>
                                                <span className="text-xs text-gray-400 capitalize">
                                                    {registration.gender}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="flex flex-col sm:items-end space-y-2">
                                            {getStatusBadge(registration.status)}
                                            {getPaymentStatusBadge(registration.paymentStatus)}
                                        </div>
                                    </div>

                                    {/* Camp and Payment Info */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                                        <div className="space-y-2">
                                            <div className="flex items-start space-x-2">
                                                <svg className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                                </svg>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-xs text-gray-500 uppercase tracking-wide">Camp</p>
                                                    <p className="text-sm font-medium text-gray-900 break-words">
                                                        {registration.campName}
                                                    </p>
                                                </div>
                                            </div>
                                            
                                            <div className="flex items-start space-x-2">
                                                <svg className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3a2 2 0 012-2h4a2 2 0 012 2v4m-6 4v10m4-10v10M5 9h14l-1 12H6L5 9z" />
                                                </svg>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-xs text-gray-500 uppercase tracking-wide">Registration Date</p>
                                                    <p className="text-sm text-gray-900">
                                                        {formatDate(registration.registrationDate)}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                        
                                        <div className="space-y-2">
                                            <div className="flex items-start space-x-2">
                                                <svg className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                                                </svg>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-xs text-gray-500 uppercase tracking-wide">Amount</p>
                                                    <p className="text-lg font-bold text-green-600">
                                                        ${registration.amountPaid || 0}
                                                    </p>
                                                </div>
                                            </div>
                                            
                                            <div className="flex items-start space-x-2">
                                                <svg className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                                                </svg>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-xs text-gray-500 uppercase tracking-wide">Payment Method</p>
                                                    <p className="text-sm text-gray-900 capitalize">
                                                        {registration.paymentMethod || 'card'}
                                                    </p>
                                                    {registration.paymentIntentId && (
                                                        <p className="text-xs text-gray-400 font-mono mt-1">
                                                            ID: {registration.paymentIntentId.slice(-8)}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex flex-col sm:flex-row gap-2 pt-3 border-t border-gray-100">
                                        <Button
                                            onClick={() => handleViewDetails(registration)}
                                            variant="outline"
                                            size="sm"
                                            className="flex-1 text-blue-600 border-blue-200 hover:bg-blue-50"
                                        >
                                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                            </svg>
                                            View Details
                                        </Button>
                                        
                                        {registration.status === 'pending' && (
                                            <>
                                                <Button
                                                    onClick={() => handleApproveRegistration(registration._id)}
                                                    variant="outline"
                                                    size="sm"
                                                    className="flex-1 text-green-600 border-green-200 hover:bg-green-50"
                                                >
                                                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                    </svg>
                                                    Approve
                                                </Button>
                                                <Button
                                                    onClick={() => handleRejectRegistration(registration._id)}
                                                    variant="outline"
                                                    size="sm"
                                                    className="flex-1 text-red-600 border-red-200 hover:bg-red-50"
                                                >
                                                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                    </svg>
                                                    Reject
                                                </Button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </div>

            {/* Enhanced Registration Details Modal */}
            <Modal
                isOpen={showDetailsModal}
                onClose={() => setShowDetailsModal(false)}
                title="Registration & Payment Details"
                size="lg"
            >
                {selectedRegistration && (
                    <div className="space-y-4 sm:space-y-6">
                        {/* Camp Information */}
                        <div className="bg-blue-50 p-3 sm:p-4 rounded-lg">
                            <h4 className="font-medium text-blue-900 mb-2">Camp Information</h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                                <div>
                                    <p className="text-blue-800 font-medium text-sm sm:text-base">{selectedRegistration.campName}</p>
                                </div>
                                <div>
                                    <p className="text-blue-800 text-sm sm:text-base">
                                        <span className="font-medium">Fee:</span> ${selectedRegistration.amountPaid || 0}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Payment Information */}
                        <div className="bg-green-50 p-3 sm:p-4 rounded-lg">
                            <h4 className="font-medium text-green-900 mb-3">Payment Information</h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-green-700 mb-1">
                                        Payment Status
                                    </label>
                                    <div className="mt-1">
                                        {getPaymentStatusBadge(selectedRegistration.paymentStatus)}
                                    </div>
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-green-700 mb-1">
                                        Payment Method
                                    </label>
                                    <p className="text-green-900 capitalize text-sm sm:text-base">{selectedRegistration.paymentMethod || 'card'}</p>
                                </div>
                                
                                <div className="sm:col-span-2 lg:col-span-1">
                                    <label className="block text-sm font-medium text-green-700 mb-1">
                                        Amount
                                    </label>
                                    <p className="text-green-900 font-semibold text-sm sm:text-base">${selectedRegistration.amountPaid || 0}</p>
                                </div>
                            </div>
                            
                            {selectedRegistration.paymentIntentId && (
                                <div className="mt-3 pt-3 border-t border-green-200">
                                    <label className="block text-sm font-medium text-green-700 mb-1">
                                        Payment Transaction ID
                                    </label>
                                    <p className="text-green-900 font-mono text-xs sm:text-sm bg-green-100 p-2 rounded break-all">
                                        {selectedRegistration.paymentIntentId}
                                    </p>
                                </div>
                            )}
                            
                            {selectedRegistration.paymentDate && (
                                <div className="mt-3">
                                    <label className="block text-sm font-medium text-green-700 mb-1">
                                        Payment Date
                                    </label>
                                    <p className="text-green-900 text-sm sm:text-base">{formatDateTime(selectedRegistration.paymentDate)}</p>
                                </div>
                            )}
                        </div>

                        {/* Participant Details */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 p-3 sm:p-4 bg-gray-50 rounded-lg">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Full Name
                                </label>
                                <p className="text-gray-900 text-sm sm:text-base">{selectedRegistration.name}</p>
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Email
                                </label>
                                <p className="text-gray-900 text-sm sm:text-base break-all">{selectedRegistration.email}</p>
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Phone
                                </label>
                                <p className="text-gray-900 text-sm sm:text-base">{selectedRegistration.phone}</p>
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Age
                                </label>
                                <p className="text-gray-900 text-sm sm:text-base">{selectedRegistration.age} years old</p>
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Gender
                                </label>
                                <p className="text-gray-900 capitalize text-sm sm:text-base">{selectedRegistration.gender}</p>
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Emergency Contact
                                </label>
                                <p className="text-gray-900 text-sm sm:text-base">{selectedRegistration.emergencyContact}</p>
                            </div>
                        </div>

                        {/* Medical History */}
                        {selectedRegistration.medicalHistory && (
                            <div className="mt-4 p-3 sm:p-4 bg-gray-50 rounded-lg">
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Medical History
                                </label>
                                <p className="text-gray-900 bg-gray-50 p-3 rounded-md text-sm sm:text-base">
                                    {selectedRegistration.medicalHistory}
                                </p>
                            </div>
                        )}

                        {/* Registration Status */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 p-3 sm:p-4 bg-gray-50 rounded-lg">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Registration Date
                                </label>
                                <p className="text-gray-900 text-sm sm:text-base">{formatDateTime(selectedRegistration.registrationDate)}</p>
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Registration Status
                                </label>
                                <div className="mt-1">
                                    {getStatusBadge(selectedRegistration.status)}
                                </div>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        {selectedRegistration.status === 'pending' && (
                            <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t">
                                <Button
                                    onClick={() => {
                                        handleApproveRegistration(selectedRegistration._id);
                                        setShowDetailsModal(false);
                                    }}
                                    variant="primary"
                                    className="flex-1 bg-green-600 hover:bg-green-700"
                                >
                                    Approve Registration
                                </Button>
                                <Button
                                    onClick={() => {
                                        handleRejectRegistration(selectedRegistration._id);
                                        setShowDetailsModal(false);
                                    }}
                                    variant="outline"
                                    className="flex-1 border-red-300 text-red-700 hover:bg-red-50"
                                >
                                    Reject Registration
                                </Button>
                            </div>
                        )}
                    </div>
                )}
            </Modal>
        </div>
        </>
    );
};

export default ManageRegisterCamps;