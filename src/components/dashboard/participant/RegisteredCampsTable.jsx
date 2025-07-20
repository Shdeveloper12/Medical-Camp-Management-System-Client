import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { 
    FaCalendarAlt, 
    FaMapMarkerAlt, 
    FaUserMd, 
    FaDollarSign,
    FaClock,
    FaInfoCircle,
    FaDownload,
    FaEye,
    FaSpinner
} from 'react-icons/fa';
import useAxiosSecure from '../../../hooks/useAxiosSecure';
import { toast } from 'react-hot-toast';
import LoadingSpinner from '../../common/LoadingSpinner';
import Button from '../../common/Button';
import { Helmet } from 'react-helmet';

const RegisteredCampsTable = () => {
    // Custom hook to get secure axios instance
    
    const axiosSecure = useAxiosSecure();
    const [registeredCamps, setRegisteredCamps] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [sortBy, setSortBy] = useState('registrationDate');
    const [sortOrder, setSortOrder] = useState('desc');

    useEffect(() => {
        fetchRegisteredCamps();
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    const fetchRegisteredCamps = async () => {
        try {
            setLoading(true);
            // Fetch actual registration data for the participant
            const response = await axiosSecure.get('/registrations/participant');
            
            setRegisteredCamps(response.data || []);
        } catch (error) {
            console.error('Error fetching registered camps:', error);
            toast.error('Failed to load registered camps');
        } finally {
            setLoading(false);
        }
    };

    // Filter and sort camps
    const filteredAndSortedCamps = registeredCamps
        .filter(camp => {
            const matchesSearch = camp.campName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                camp.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                camp.specialistName?.toLowerCase().includes(searchTerm.toLowerCase());
            
            const matchesStatus = statusFilter === 'all' || camp.status === statusFilter;
            
            return matchesSearch && matchesStatus;
        })
        .sort((a, b) => {
            let aValue = a[sortBy];
            let bValue = b[sortBy];
            
            if (sortBy === 'registrationDate' || sortBy === 'campDateTime') {
                // Handle both possible date field names
                if (sortBy === 'campDateTime') {
                    aValue = new Date(a.campDateTime || a.dateTime);
                    bValue = new Date(b.campDateTime || b.dateTime);
                } else {
                    aValue = new Date(aValue);
                    bValue = new Date(bValue);
                }
                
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
            case 'confirmed':
                return 'bg-green-100 text-green-800 border-green-200';
            case 'pending':
                return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case 'cancelled':
                return 'bg-red-100 text-red-800 border-red-200';
            case 'completed':
                return 'bg-blue-100 text-blue-800 border-blue-200';
            default:
                return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    const getCampStatus = (campDateTime, paymentStatus) => {
        if (!campDateTime) return 'pending';
        
        const now = new Date();
        const campDate = new Date(campDateTime);
        
        // Check if date is valid
        if (isNaN(campDate.getTime())) return 'pending';
        
        // Real-time status logic
        if (campDate < now) {
            // Camp date has passed - mark as completed
            return 'completed';
        } else {
            // Camp is upcoming
            if (paymentStatus === 'succeeded' || paymentStatus === 'paid') {
                return 'confirmed';
            } else {
                return 'pending';
            }
        }
    };

    const formatDate = (dateString, formatStr = 'MMM dd, yyyy') => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return 'Invalid Date';
        return format(date, formatStr);
    };

    const handleDownloadDetails = (camp) => {
        const details = `
Camp Registration Details
------------------------
Camp Name: ${camp.campName || 'N/A'}
Registration Date: ${formatDate(camp.registrationDate, 'PPP')}
Camp Date: ${formatDate(camp.campDateTime || camp.dateTime, 'PPP p')}
Location: ${camp.location || 'N/A'}
Specialist: ${camp.healthcareProfessional || camp.specialistName || 'N/A'}
Fees: $${camp.campFees || 0}
Payment Status: ${camp.paymentStatus || 'Pending'}
Registration ID: ${camp._id || 'N/A'}
        `;
        
        const blob = new Blob([details], { type: 'text/plain' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `camp-registration-${camp._id || 'unknown'}.txt`;
        link.click();
        window.URL.revokeObjectURL(url);
        
        toast.success('Registration details downloaded');
    };

    if (loading) {
        return <LoadingSpinner />;
    }

    return (
        <>
        <Helmet>
            <title className='font-open-sans'>MCMS | Registered Camps</title>
        </Helmet>
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <h2 className="text-2xl font-bold text-gray-text-gray-500">My Registered Camps</h2>
                <div className="text-sm text-gray-text-gray-500">
                    Total: {filteredAndSortedCamps.length} camps
                </div>
            </div>

            {/* Filters and Search */}
            <div className="bg-white rounded-lg shadow-md p-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {/* Search */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
                        <input
                            type="text"
                            placeholder="Search camps, location, specialist..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 text-gray-500 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                    
                    {/* Status Filter */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 text-gray-500 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="all">All Status</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="pending">Pending</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                        </select>
                    </div>
                    
                    {/* Sort By */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Sort By</label>
                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 text-gray-500 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="registrationDate">Registration Date</option>
                            <option value="campDateTime">Camp Date</option>
                            <option value="campName">Camp Name</option>
                            <option value="campFees">Fees</option>
                        </select>
                    </div>
                    
                    {/* Sort Order */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Order</label>
                        <select
                            value={sortOrder}
                            onChange={(e) => setSortOrder(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 text-gray-500 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="desc">Newest First</option>
                            <option value="asc">Oldest First</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
                {filteredAndSortedCamps.length === 0 ? (
                    <div className="p-8 text-center">
                        <FaInfoCircle className="text-4xl text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No Registered Camps</h3>
                        <p className="text-gray-600">
                            {searchTerm || statusFilter !== 'all' 
                                ? 'No camps match your current filters.' 
                                : 'You haven\'t registered for any camps yet.'}
                        </p>
                    </div>
                ) : (
                    <div className="">
                        <table className="min-w-full horizontal divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Camp Details
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Schedule
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Specialist
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Fees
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
                                {filteredAndSortedCamps.map((camp, index) => {
                                    const actualStatus = getCampStatus(camp.campDateTime || camp.dateTime, camp.paymentStatus);
                                    return (
                                        <tr key={camp._id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                                            {/* Camp Details */}
                                            <td className="px-6 py-4">
                                                <div>
                                                    <div className="text-sm font-medium text-gray-900">
                                                        {camp.campName}
                                                    </div>
                                                    <div className="flex items-center text-sm text-gray-600 mt-1">
                                                        <FaMapMarkerAlt className="mr-1" />
                                                        {camp.location || ' Bangladesh'}
                                                    </div>
                                                    <div className="text-xs text-gray-500 mt-1">
                                                        Registered: {formatDate(camp.registrationDate)}
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Schedule */}
                                            <td className="px-6 py-4">
                                                <div className="flex items-center text-sm text-gray-900">
                                                    <FaCalendarAlt className="mr-2 text-blue-500" />
                                                    <div>
                                                        <div>{formatDate(camp.campDateTime || camp.dateTime)}</div>
                                                        <div className="text-xs text-gray-600 flex items-center mt-1">
                                                            <FaClock className="mr-1" />
                                                            {formatDate(camp.campDateTime || camp.dateTime, 'h:mm a')}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Specialist */}
                                            <td className="px-6 py-4">
                                                <div className="flex items-center text-sm">
                                                    <FaUserMd className="mr-2 text-green-500" />
                                                    <div>
                                                        <div className="font-medium text-gray-900">
                                                            {camp.healthcareProfessional || camp.specialistName || 'General Practitioner'}
                                                        </div>
                                                        <div className="text-xs text-gray-600">
                                                            {camp.specialty || camp.specialistType || 'General Medicine'}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Fees */}
                                            <td className="px-6 py-4">
                                                <div className="flex items-center text-sm">
                                                    <FaDollarSign className="mr-1 text-green-600" />
                                                    <span className="font-medium text-gray-900">
                                                        {camp.amountPaid ? `$${camp.amountPaid}` : 'Free'}
                                                    </span>
                                                </div>
                                                <div className="text-xs text-gray-600 mt-1">
                                                    Payment: {camp.paymentStatus || 'Pending'}
                                                </div>
                                            </td>

                                            {/* Status */}
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full border ${getStatusColor(actualStatus)}`}>
                                                    {actualStatus.charAt(0).toUpperCase() + actualStatus.slice(1)}
                                                </span>
                                                <div className="text-xs text-gray-600 mt-1">
                                                    {camp.paymentStatus && (
                                                        <span className={`px-1 py-0.5 rounded text-xs ${
                                                            camp.paymentStatus === 'succeeded' || camp.paymentStatus === 'paid' 
                                                                ? 'bg-green-100 text-green-700' 
                                                                : 'bg-yellow-100 text-yellow-700'
                                                        }`}>
                                                            Payment: {camp.paymentStatus}
                                                        </span>
                                                    )}
                                                </div>
                                            </td>

                                            {/* Actions */}
                                            <td className="px-6 py-4">
                                                <div className="flex space-x-2">
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        onClick={() => handleDownloadDetails(camp)}
                                                        title="Download Details"
                                                    >
                                                        <FaDownload className="text-blue-600" />
                                                    </Button>
                                                    
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        onClick={() => {
                                                            toast.info(`Viewing details for ${camp.campName}`);
                                                        }}
                                                        title="View Details"
                                                    >
                                                        <FaEye className="text-green-600" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Summary Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-lg shadow-md p-4 text-center">
                    <div className="text-2xl font-bold text-blue-600">
                        {registeredCamps.filter(c => getCampStatus(c.campDateTime || c.dateTime, c.paymentStatus) === 'confirmed').length}
                    </div>
                    <div className="text-sm text-gray-600">Confirmed</div>
                </div>
                <div className="bg-white rounded-lg shadow-md p-4 text-center">
                    <div className="text-2xl font-bold text-green-600">
                        {registeredCamps.filter(c => getCampStatus(c.campDateTime || c.dateTime, c.paymentStatus) === 'completed').length}
                    </div>
                    <div className="text-sm text-gray-600">Completed</div>
                </div>
                <div className="bg-white rounded-lg shadow-md p-4 text-center">
                    <div className="text-2xl font-bold text-yellow-600">
                        {registeredCamps.filter(c => getCampStatus(c.campDateTime || c.dateTime, c.paymentStatus) === 'pending').length}
                    </div>
                    <div className="text-sm text-gray-600">Pending</div>
                </div>
                <div className="bg-white rounded-lg shadow-md p-4 text-center">
                    <div className="text-2xl font-bold text-purple-600">
                        ${registeredCamps.reduce((sum, camp) => sum + (camp.amountPaid || 0), 0).toFixed(2)}
                    </div>
                    <div className="text-sm text-gray-600">Total Invested</div>
                </div>
            </div>
        </div>
        </>
    );
};

export default RegisteredCampsTable;