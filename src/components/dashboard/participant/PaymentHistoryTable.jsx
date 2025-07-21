import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { 
    FaCalendarAlt, 
    FaDollarSign,
    FaCreditCard,
    FaCheckCircle,
    FaExclamationCircle,
    FaClock,
    FaInfoCircle,
    FaDownload,
    FaEye,
    FaReceipt,
    FaFilter,
    FaSpinner
} from 'react-icons/fa';
import useAxiosSecure from '../../../hooks/useAxiosSecure';
import { toast } from 'react-hot-toast';
import LoadingSpinner from '../../common/LoadingSpinner';
import Button from '../../common/Button';
import { Helmet } from 'react-helmet';

const PaymentHistoryTable = () => {
    const axiosSecure = useAxiosSecure();
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [sortBy, setSortBy] = useState('paymentDate');
    const [sortOrder, setSortOrder] = useState('desc');
    const [lastUpdated, setLastUpdated] = useState(null);

    useEffect(() => {
        fetchPaymentHistory();
        
        // Set up auto-refresh every 30 seconds for real-time updates
        const interval = setInterval(() => {
            fetchPaymentHistory();
        }, 30000);
        
        return () => clearInterval(interval);
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    const fetchPaymentHistory = async () => {
        try {
            setLoading(true);
            // Fetch real-time payment history for the participant from registrations
            const response = await axiosSecure.get('/registrations/participant');
            
            // Transform registration data to payment format
            const paymentData = response.data?.map(registration => ({
                _id: registration._id,
                transactionId: registration.transactionId || `TXN-${registration._id?.slice(-8)}`,
                paymentDate: registration.registrationDate || registration.createdAt,
                campName: registration.campName,
                campDate: registration.campDateTime || registration.dateTime,
                amount: registration.campFees || registration.amountPaid || 0,
                paymentMethod: registration.paymentMethod || 'Credit Card',
                status: registration.paymentStatus || 'paid',
                description: `Registration for ${registration.campName}`,
                location: registration.location,
                healthcareProfessional: registration.healthcareProfessional || registration.specialistName,
                specialty: registration.specialty || registration.specialistType,
                registrationId: registration._id,
                currency: registration.currency || 'USD',
                failureReason: registration.paymentStatus === 'failed' ? registration.failureReason : null
            })) || [];
            
            setPayments(paymentData);
            setLastUpdated(new Date());
        } catch (error) {
            console.error('Error fetching payment history:', error);
            toast.error('Failed to load payment history');
        } finally {
            setLoading(false);
        }
    };

    // Filter and sort payments
    const filteredAndSortedPayments = payments
        .filter(payment => {
            const matchesSearch = payment.campName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                payment.transactionId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                payment.paymentMethod?.toLowerCase().includes(searchTerm.toLowerCase());
            
            const matchesStatus = statusFilter === 'all' || payment.status === statusFilter;
            
            return matchesSearch && matchesStatus;
        })
        .sort((a, b) => {
            let aValue = a[sortBy];
            let bValue = b[sortBy];
            
            if (sortBy === 'paymentDate' || sortBy === 'campDate') {
                aValue = new Date(aValue);
                bValue = new Date(bValue);
                
                // Handle invalid dates
                if (isNaN(aValue.getTime())) aValue = new Date(0);
                if (isNaN(bValue.getTime())) bValue = new Date(0);
            }
            
            if (sortOrder === 'asc') {
                return aValue > bValue ? 1 : -1;
            } else {
                return aValue < bValue ? 1 : -1;
            }
        });

    const getStatusColor = (status) => {
        switch (status) {
            case 'succeeded':
            case 'paid':
            case 'completed':
                return 'bg-green-100 text-green-800 border-green-200';
            case 'pending':
                return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case 'failed':
            case 'declined':
                return 'bg-red-100 text-red-800 border-red-200';
            case 'refunded':
                return 'bg-blue-100 text-blue-800 border-blue-200';
            default:
                return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'succeeded':
            case 'paid':
            case 'completed':
                return <FaCheckCircle className="text-green-600" />;
            case 'pending':
                return <FaClock className="text-yellow-600" />;
            case 'failed':
            case 'declined':
                return <FaExclamationCircle className="text-red-600" />;
            case 'refunded':
                return <FaReceipt className="text-blue-600" />;
            default:
                return <FaInfoCircle className="text-gray-600" />;
        }
    };

    const formatDate = (dateString, formatStr = 'MMM dd, yyyy') => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return 'Invalid Date';
        return format(date, formatStr);
    };

    const handleDownloadReceipt = (payment) => {
        const receipt = `
MEDICAL CAMP PAYMENT RECEIPT
============================
Transaction ID: ${payment.transactionId || 'N/A'}
Registration ID: ${payment.registrationId || 'N/A'}
Payment Date: ${formatDate(payment.paymentDate, 'PPP p')}

CAMP DETAILS
------------
Camp Name: ${payment.campName || 'N/A'}
Camp Date: ${formatDate(payment.campDate, 'PPP p')}
Location: ${payment.location || 'N/A'}
Healthcare Professional: ${payment.healthcareProfessional || 'N/A'}
Specialty: ${payment.specialty || 'N/A'}

PAYMENT DETAILS
---------------
Amount Paid: $${payment.amount || 0} ${payment.currency || 'USD'}
Payment Method: ${payment.paymentMethod || 'N/A'}
Payment Status: ${payment.status || 'N/A'}
${payment.failureReason ? `Failure Reason: ${payment.failureReason}` : ''}

DESCRIPTION
-----------
${payment.description || 'Medical camp registration payment'}

Thank you for registering with our medical camp!
For any queries, please contact our support team.

Receipt generated on: ${formatDate(new Date(), 'PPP p')}
        `;
        
        const blob = new Blob([receipt], { type: 'text/plain' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `medical-camp-receipt-${payment.transactionId || payment._id || 'unknown'}.txt`;
        link.click();
        window.URL.revokeObjectURL(url);
        
        toast.success('Payment receipt downloaded');
    };

    const getTotalPaid = () => {
        return payments
            .filter(p => p.status === 'succeeded' || p.status === 'paid' || p.status === 'completed')
            .reduce((sum, payment) => sum + (payment.amount || 0), 0);
    };

    const getPaymentMethodIcon = (method) => {
        if (!method) return <FaCreditCard />;
        
        const methodLower = method.toLowerCase();
        if (methodLower.includes('credit') || methodLower.includes('debit')) {
            return <FaCreditCard />;
        }
        return <FaCreditCard />;
    };

    if (loading) {
        return <LoadingSpinner />;
    }

    return (
        <>
        <Helmet>
            <title className='font-open-sans'>MCMS | Payment History</title>
        </Helmet>
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 mx-2 sm:mx-4 lg:mx-8">
                <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-gray-400">Payment History</h2>
                    {lastUpdated && (
                        <p className="text-xs text-gray-300 mt-1">
                            Last updated: {formatDate(lastUpdated, 'MMM dd, yyyy h:mm a')}
                        </p>
                    )}
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                    <div className="text-sm text-gray-300">
                        Total Payments: {filteredAndSortedPayments.length}
                    </div>
                    <Button
                        size="sm"
                        onClick={() => fetchPaymentHistory()}
                        disabled={loading}
                        title="Refresh Data"
                        className="w-fit"
                    >
                        {loading ? <FaSpinner className="animate-spin mr-1" /> : '🔄'} Refresh
                    </Button>
                </div>
            </div>

            {/* Filters and Search */}
            <div className="bg-white rounded-lg shadow-md mx-2 sm:mx-4 lg:mx-8 p-3 sm:p-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                    {/* Search */}
                    <div className="sm:col-span-2 lg:col-span-1">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
                        <input
                            type="text"
                            placeholder="Search camps, transaction..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 text-gray-500 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                        />
                    </div>
                    
                    {/* Status Filter */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 text-gray-500 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                        >
                            <option value="all">All Status</option>
                            <option value="succeeded">Succeeded</option>
                            <option value="paid">Paid</option>
                            <option value="pending">Pending</option>
                            <option value="failed">Failed</option>
                            <option value="refunded">Refunded</option>
                        </select>
                    </div>
                    
                    {/* Sort By */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Sort By</label>
                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 text-gray-500 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                        >
                            <option value="paymentDate">Payment Date</option>
                            <option value="amount">Amount</option>
                            <option value="campName">Camp Name</option>
                            <option value="status">Status</option>
                        </select>
                    </div>
                    
                    {/* Sort Order */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Order</label>
                        <select
                            value={sortOrder}
                            onChange={(e) => setSortOrder(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 text-gray-500 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                        >
                            <option value="desc">Newest First</option>
                            <option value="asc">Oldest First</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Table/Card Layout */}
            <div className="bg-white rounded-lg shadow-md overflow-hidden mx-2 sm:mx-4 lg:mx-8">
                {filteredAndSortedPayments.length === 0 ? (
                    <div className="p-6 sm:p-8 text-center">
                        <FaInfoCircle className="text-3xl sm:text-4xl text-gray-400 mx-auto mb-3 sm:mb-4" />
                        <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">No Payment History</h3>
                        <p className="text-sm sm:text-base text-gray-600">
                            {searchTerm || statusFilter !== 'all' 
                                ? 'No payments match your current filters.' 
                                : 'You haven\'t made any payments yet.'}
                        </p>
                    </div>
                ) : (
                    <>
                        {/* Desktop Table View - Hidden on mobile */}
                        <div className="hidden lg:block overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Transaction Details
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Camp Information
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Amount & Method
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Status
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {filteredAndSortedPayments.map((payment, index) => (
                                        <tr key={payment._id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                                            {/* Transaction Details */}
                                            <td className="px-6 py-4">
                                                <div>
                                                    <div className="text-sm font-medium text-gray-900">
                                                        {payment.transactionId || 'N/A'}
                                                    </div>
                                                    <div className="flex items-center text-sm text-gray-600 mt-1">
                                                        <FaCalendarAlt className="mr-1" />
                                                        {formatDate(payment.paymentDate, 'MMM dd, yyyy')}
                                                    </div>
                                                    <div className="text-xs text-gray-500 mt-1">
                                                        {formatDate(payment.paymentDate, 'h:mm a')}
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Camp Information */}
                                            <td className="px-6 py-4">
                                                <div>
                                                    <div className="text-sm font-medium text-gray-900">
                                                        {payment.campName || 'N/A'}
                                                    </div>
                                                    {payment.campDate && (
                                                        <div className="text-sm text-gray-600 mt-1">
                                                            <FaCalendarAlt className="inline mr-1" />
                                                            {formatDate(payment.campDate)}
                                                        </div>
                                                    )}
                                                    {payment.location && (
                                                        <div className="text-xs text-gray-500 mt-1">
                                                            📍 {payment.location}
                                                        </div>
                                                    )}
                                                    {payment.healthcareProfessional && (
                                                        <div className="text-xs text-blue-600 mt-1">
                                                            👨‍⚕️ {payment.healthcareProfessional}
                                                            {payment.specialty && ` (${payment.specialty})`}
                                                        </div>
                                                    )}
                                                </div>
                                            </td>

                                            {/* Amount & Method */}
                                            <td className="px-6 py-4">
                                                <div>
                                                    <div className="flex items-center text-sm font-bold text-gray-900">
                                                        <FaDollarSign className="mr-1 text-green-600" />
                                                        {payment.amount ? `$${payment.amount}` : 'FREE'}
                                                        {payment.currency && payment.currency !== 'USD' && (
                                                            <span className="ml-1 text-xs text-gray-500">
                                                                {payment.currency}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="flex items-center text-sm text-gray-600 mt-1">
                                                        {getPaymentMethodIcon(payment.paymentMethod)}
                                                        <span className="ml-1">
                                                            {payment.paymentMethod || 'Credit Card'}
                                                        </span>
                                                    </div>
                                                    <div className="text-xs text-gray-500 mt-1">
                                                        Registration Fee
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Status */}
                                            <td className="px-6 py-4">
                                                <div className="flex items-center">
                                                    {getStatusIcon(payment.status)}
                                                    <span className={`ml-2 inline-flex px-2 py-1 text-xs font-semibold rounded-full border ${getStatusColor(payment.status)}`}>
                                                        {payment.status?.charAt(0).toUpperCase() + payment.status?.slice(1) || 'Unknown'}
                                                    </span>
                                                </div>
                                                {payment.failureReason && (
                                                    <div className="text-xs text-red-600 mt-1">
                                                        {payment.failureReason}
                                                    </div>
                                                )}
                                            </td>

                                            {/* Actions */}
                                            <td className="px-6 py-4">
                                                <div className="flex space-x-2">
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        onClick={() => handleDownloadReceipt(payment)}
                                                        title="Download Receipt"
                                                    >
                                                        <FaDownload className="text-blue-600" />
                                                    </Button>
                                                    
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        onClick={() => {
                                                            const details = `
CAMP REGISTRATION DETAILS
========================

CAMP INFORMATION
----------------
• Camp Name: ${payment.campName || 'N/A'}
• Date & Time: ${formatDate(payment.campDate, 'PPP p')}
• Location: ${payment.location || 'N/A'}
• Healthcare Professional: ${payment.healthcareProfessional || 'N/A'}
• Specialty: ${payment.specialty || 'General Medicine'}

PAYMENT INFORMATION
------------------
• Transaction ID: ${payment.transactionId}
• Registration Date: ${formatDate(payment.paymentDate, 'PPP p')}
• Amount Paid: $${payment.amount || 0} ${payment.currency || 'USD'}
• Payment Method: ${payment.paymentMethod || 'Credit Card'}
• Payment Status: ${payment.status?.toUpperCase() || 'UNKNOWN'}

REGISTRATION DETAILS
-------------------
• Registration ID: ${payment.registrationId}
• Description: ${payment.description || 'Medical camp registration'}
${payment.failureReason ? `• Failure Reason: ${payment.failureReason}` : ''}

Status: ${payment.status === 'paid' || payment.status === 'succeeded' ? '✅ CONFIRMED' : payment.status === 'pending' ? '⏳ PENDING' : '❌ FAILED'}
                                                            `;
                                                            
                                                            // Create a modal-like experience with detailed info
                                                            const blob = new Blob([details], { type: 'text/plain' });
                                                            const url = window.URL.createObjectURL(blob);
                                                            const link = document.createElement('a');
                                                            link.href = url;
                                                            link.download = `camp-details-${payment.transactionId}.txt`;
                                                            
                                                            toast.success(`Viewing details for ${payment.campName}`, {
                                                                duration: 4000,
                                                                icon: '📋'
                                                            });
                                                            
                                                            // Optional: Auto-download details
                                                            // link.click();
                                                            window.URL.revokeObjectURL(url);
                                                        }}
                                                        title="View Camp Details"
                                                    >
                                                        <FaEye className="text-green-600" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Mobile/Tablet Card View - Visible on mobile and tablet */}
                        <div className="lg:hidden divide-y divide-gray-200">
                            {filteredAndSortedPayments.map((payment) => (
                                <div key={payment._id} className="p-4 sm:p-6 bg-white hover:bg-gray-50 transition-colors">
                                    {/* Header with Camp Name and Status */}
                                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between mb-3">
                                        <div className="flex-1 mb-2 sm:mb-0">
                                            <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-1">
                                                {payment.campName || 'N/A'}
                                            </h3>
                                            <div className="flex items-center text-sm text-gray-600">
                                                <FaCalendarAlt className="mr-1" />
                                                {formatDate(payment.paymentDate, 'MMM dd, yyyy')}
                                                <span className="mx-2">•</span>
                                                {formatDate(payment.paymentDate, 'h:mm a')}
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-between sm:justify-end gap-3">
                                            <div className="flex items-center">
                                                {getStatusIcon(payment.status)}
                                                <span className={`ml-2 inline-flex px-2 py-1 text-xs font-semibold rounded-full border ${getStatusColor(payment.status)}`}>
                                                    {payment.status?.charAt(0).toUpperCase() + payment.status?.slice(1) || 'Unknown'}
                                                </span>
                                            </div>
                                            <div className="flex items-center text-lg font-bold text-gray-900">
                                                <FaDollarSign className="mr-1 text-green-600" />
                                                {payment.amount ? `${payment.amount}` : 'FREE'}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Transaction ID */}
                                    <div className="mb-3">
                                        <div className="text-sm text-gray-600">Transaction ID</div>
                                        <div className="text-sm font-mono text-gray-900">
                                            {payment.transactionId || 'N/A'}
                                        </div>
                                    </div>

                                    {/* Camp Details */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                                        {payment.campDate && (
                                            <div>
                                                <div className="text-xs text-gray-500 uppercase tracking-wide">Camp Date</div>
                                                <div className="text-sm text-gray-900">
                                                    {formatDate(payment.campDate)}
                                                </div>
                                            </div>
                                        )}
                                        {payment.location && (
                                            <div>
                                                <div className="text-xs text-gray-500 uppercase tracking-wide">Location</div>
                                                <div className="text-sm text-gray-900">
                                                    📍 {payment.location}
                                                </div>
                                            </div>
                                        )}
                                        {payment.healthcareProfessional && (
                                            <div className="sm:col-span-2">
                                                <div className="text-xs text-gray-500 uppercase tracking-wide">Healthcare Professional</div>
                                                <div className="text-sm text-blue-600">
                                                    👨‍⚕️ {payment.healthcareProfessional}
                                                    {payment.specialty && ` (${payment.specialty})`}
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Payment Details */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                                        <div>
                                            <div className="text-xs text-gray-500 uppercase tracking-wide">Payment Method</div>
                                            <div className="flex items-center text-sm text-gray-900">
                                                {getPaymentMethodIcon(payment.paymentMethod)}
                                                <span className="ml-1">
                                                    {payment.paymentMethod || 'Credit Card'}
                                                </span>
                                            </div>
                                        </div>
                                        <div>
                                            <div className="text-xs text-gray-500 uppercase tracking-wide">Amount</div>
                                            <div className="text-sm text-gray-900">
                                                ${payment.amount || 0} {payment.currency || 'USD'}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Failure Reason */}
                                    {payment.failureReason && (
                                        <div className="mb-4 p-2 bg-red-50 border border-red-200 rounded-md">
                                            <div className="text-xs text-red-800 font-medium">Failure Reason:</div>
                                            <div className="text-sm text-red-600">{payment.failureReason}</div>
                                        </div>
                                    )}

                                    {/* Actions */}
                                    <div className="flex flex-col sm:flex-row gap-2 pt-3 border-t border-gray-100">
                                        <Button
                                            size="sm"
                                            className="flex-1 justify-center"
                                            onClick={() => handleDownloadReceipt(payment)}
                                        >
                                            <FaDownload className="mr-2" />
                                            Download Receipt
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="flex-1 justify-center"
                                            onClick={() => {
                                                toast.success(`Viewing details for ${payment.campName}`, {
                                                    duration: 4000,
                                                    icon: '📋'
                                                });
                                            }}
                                        >
                                            <FaEye className="mr-2" />
                                            View Details
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </div>

            {/* Summary Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 mx-2 sm:mx-4 lg:mx-8">
                <div className="bg-white rounded-lg shadow-md p-3 sm:p-4 text-center">
                    <div className="text-xl sm:text-2xl font-bold text-green-600">
                        {payments.filter(p => p.status === 'succeeded' || p.status === 'paid' || p.status === 'completed').length}
                    </div>
                    <div className="text-xs sm:text-sm text-gray-600">Successful Payments</div>
                </div>
                <div className="bg-white rounded-lg shadow-md p-3 sm:p-4 text-center">
                    <div className="text-xl sm:text-2xl font-bold text-yellow-600">
                        {payments.filter(p => p.status === 'pending').length}
                    </div>
                    <div className="text-xs sm:text-sm text-gray-600">Pending Payments</div>
                </div>
                <div className="bg-white rounded-lg shadow-md p-3 sm:p-4 text-center sm:col-span-1 col-span-2 sm:col-start-auto">
                    <div className="text-xl sm:text-2xl font-bold text-red-600">
                        {payments.filter(p => p.status === 'failed' || p.status === 'declined').length}
                    </div>
                    <div className="text-xs sm:text-sm text-gray-600">Failed Payments</div>
                </div>
                <div className="bg-white rounded-lg shadow-md p-3 sm:p-4 text-center">
                    <div className="text-xl sm:text-2xl font-bold text-purple-600">
                        ${getTotalPaid().toFixed(2)}
                    </div>
                    <div className="text-xs sm:text-sm text-gray-600">Total Amount Paid</div>
                </div>
                <div className="bg-white rounded-lg shadow-md p-3 sm:p-4 text-center">
                    <div className="text-xl sm:text-2xl font-bold text-blue-600">
                        ${payments.length > 0 ? (getTotalPaid() / payments.filter(p => p.amount > 0).length || 0).toFixed(2) : '0.00'}
                    </div>
                    <div className="text-xs sm:text-sm text-gray-600">Average Per Camp</div>
                </div>
            </div>
        </div>
        </>
    );
};

export default PaymentHistoryTable;