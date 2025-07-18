import React, { useState, useEffect } from 'react';
import { 
    FaChartBar, 
    FaCalendarCheck, 
    FaDollarSign, 
    FaUserMd,
    FaHeartbeat,
    FaUserAlt,
    FaClipboardList,
    FaAward,
    FaClock,
    FaMapMarkerAlt
} from 'react-icons/fa';
import { format, subMonths, isAfter, isBefore } from 'date-fns';
import useAxiosSecure from '../../../hooks/useAxiosSecure';
import { toast } from 'react-hot-toast';
import LoadingSpinner from '../../common/LoadingSpinner';
import { Helmet } from 'react-helmet';

const ParticipantAnalytics = () => {
    const axiosSecure = useAxiosSecure();
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAnalytics();
        
        // Set up auto-refresh every 30 seconds for real-time updates
        const interval = setInterval(() => {
            fetchAnalytics();
        }, 30000);
        
        return () => clearInterval(interval);
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    const fetchAnalytics = async () => {
        try {
            setLoading(true);
            
            // Fetch participant registrations (we know this endpoint works)
            const registrationsResponse = await axiosSecure.get('/registrations/participant');
            const registrations = registrationsResponse.data || [];
            
            console.log('Fetched registrations:', registrations); // Debug log
            
            // Since payments endpoint might not exist, create payment data from registrations
            const payments = registrations.map(reg => ({
                campName: reg.campName,
                amount: reg.campFees || reg.amountPaid || 0,
                status: reg.paymentStatus || 'succeeded',
                createdAt: reg.registrationDate,
                _id: reg._id
            }));

            console.log('Generated payments:', payments); // Debug log

            // Filter by timeframe (show all data)
            const filteredRegistrations = registrations;
            const filteredPayments = payments;

            // Calculate analytics
            const totalRegistrations = filteredRegistrations.length;
            const now = new Date();
            
            const completedCamps = filteredRegistrations.filter(reg => {
                const campDate = new Date(reg.campDateTime || reg.dateTime);
                return campDate < now && (reg.paymentStatus === 'succeeded' || reg.paymentStatus === 'paid');
            }).length;
            
            const upcomingCamps = filteredRegistrations.filter(reg => {
                const campDate = new Date(reg.campDateTime || reg.dateTime);
                return campDate > now && (reg.paymentStatus === 'succeeded' || reg.paymentStatus === 'paid');
            }).length;

            const cancelledCamps = filteredRegistrations.filter(reg => 
                reg.paymentStatus === 'cancelled' || reg.paymentStatus === 'failed'
            ).length;

            const totalSpent = filteredPayments
                .filter(payment => payment.status === 'succeeded' || payment.status === 'paid')
                .reduce((sum, payment) => sum + (payment.amount || 0), 0);

            // Camp-wise data for bar charts
            const campWiseData = getCampWiseData(filteredRegistrations, filteredPayments);
            
            console.log('Camp wise data:', campWiseData); // Debug log
            
            // Registration status data
            const registrationStatusData = [
                { name: 'Completed', value: completedCamps, color: '#10B981' },
                { name: 'Upcoming', value: upcomingCamps, color: '#3B82F6' },
                { name: 'Cancelled', value: cancelledCamps, color: '#EF4444' }
            ];

            // Spending overview data
            const spendingOverviewData = [
                { name: 'Total Spent', value: totalSpent, color: '#8B5CF6' },
                { name: 'Average/Camp', value: totalRegistrations > 0 ? (totalSpent / totalRegistrations) : 0, color: '#F59E0B' },
                { name: 'Total Camps', value: totalRegistrations, color: '#06B6D4' }
            ];

            // Monthly trends (last 6 months)
            const monthlyData = getMonthlyTrends(registrations, payments);

            const analyticsData = {
                totalRegistrations,
                completedCamps,
                upcomingCamps,
                cancelledCamps,
                totalSpent,
                campWiseData,
                registrationStatusData,
                spendingOverviewData,
                monthlyData,
                averageSpentPerCamp: totalRegistrations > 0 ? totalSpent / totalRegistrations : 0
            };

            console.log('Final analytics data:', analyticsData); // Debug log
            setAnalytics(analyticsData);

        } catch (error) {
            console.error('Error fetching analytics:', error);
            toast.error('Failed to load analytics data');
            
            // Set empty data to prevent crashes
            setAnalytics({
                totalRegistrations: 0,
                completedCamps: 0,
                upcomingCamps: 0,
                cancelledCamps: 0,
                totalSpent: 0,
                campWiseData: [],
                registrationStatusData: [],
                spendingOverviewData: [],
                monthlyData: [],
                averageSpentPerCamp: 0
            });
        } finally {
            setLoading(false);
        }
    };

    const getCampWiseData = (registrations, payments) => {
        // Group registrations by camp
        const campGroups = {};
        
        registrations.forEach(reg => {
            const campName = reg.campName || 'Unknown Camp';
            if (!campGroups[campName]) {
                campGroups[campName] = {
                    name: campName,
                    registrations: 0,
                    totalSpent: 0
                };
            }
            campGroups[campName].registrations += 1;
            
            // Add the registration fee directly
            const fee = reg.campFees || reg.amountPaid || 0;
            if (reg.paymentStatus === 'succeeded' || reg.paymentStatus === 'paid') {
                campGroups[campName].totalSpent += fee;
            }
        });

        // Also add payment data if available
        payments.forEach(payment => {
            const campName = payment.campName || 'Unknown Camp';
            if (campGroups[campName] && (payment.status === 'succeeded' || payment.status === 'paid')) {
                // Only add if not already added from registration
                if (!(payment.amount === (campGroups[campName].totalSpent / campGroups[campName].registrations))) {
                    campGroups[campName].totalSpent += payment.amount || 0;
                }
            }
        });

        // Convert to array and sort by registrations
        const result = Object.values(campGroups)
            .filter(camp => camp.registrations > 0) // Only show camps with registrations
            .sort((a, b) => b.registrations - a.registrations)
            .slice(0, 10); // Show top 10 camps
            
        console.log('Processed camp wise data:', result); // Debug log
        return result;
    };

    const getMonthlyTrends = (registrations, payments) => {
        const last6Months = [];
        const now = new Date();
        
        for (let i = 5; i >= 0; i--) {
            const monthDate = subMonths(now, i);
            const monthStart = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1);
            const monthEnd = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0);
            
            const monthRegistrations = registrations.filter(reg => {
                const regDate = new Date(reg.registrationDate);
                return isAfter(regDate, monthStart) && isBefore(regDate, monthEnd);
            });

            const monthPayments = payments.filter(payment => {
                const payDate = new Date(payment.createdAt);
                return isAfter(payDate, monthStart) && isBefore(payDate, monthEnd);
            });

            last6Months.push({
                month: format(monthDate, 'MMM yyyy'),
                registrations: monthRegistrations.length,
                spending: monthPayments.reduce((sum, p) => sum + (p.amount || 0), 0)
            });
        }
        
        return last6Months;
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <LoadingSpinner />
            </div>
        );
    }

    // Show message if no data available
    if (!analytics || analytics.totalRegistrations === 0) {
        return (
            <div className="space-y-8 p-6">
                <div className="bg-white rounded-lg shadow-md p-8 text-center">
                    <FaChartBar className="text-6xl text-gray-300 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-700 mb-2">No Analytics Data Available</h3>
                    <p className="text-gray-500 mb-4">
                        You haven't registered for any medical camps yet. Register for camps to see your analytics.
                    </p>
                    <button 
                        onClick={() => window.location.href = '/availablecamp'}
                        className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg transition-colors"
                    >
                        Browse Available Camps
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8 p-6">
            {/* Header with refresh button */}
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-400">Medical Camp Analytics</h2>
                <div className="flex items-center gap-4">
                    <span className="text-sm text-gray-500">
                        Total Registrations: {analytics.totalRegistrations}
                    </span>
                    <button
                        onClick={fetchAnalytics}
                        disabled={loading}
                        className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm transition-colors flex items-center gap-2"
                    >
                        <FaChartBar />
                        {loading ? 'Refreshing...' : 'Refresh Data'}
                    </button>
                </div>
            </div>

            {/* Debug Info - Remove in production */}
            <div className="bg-gray-100 rounded-lg p-4 text-sm text-gray-600">
                <strong>Debug Info:</strong> 
                Camps: {analytics.campWiseData?.length || 0} | 
                Total Spent: ${analytics.totalSpent?.toFixed(2) || '0.00'} | 
                Completed: {analytics.completedCamps} | 
                Upcoming: {analytics.upcomingCamps}
            </div>

            {/* Camp-wise Registrations Bar Chart */}
            <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                    <FaChartBar className="mr-2 text-blue-500" />
                    Registrations by Camp ({analytics.campWiseData?.length || 0} camps)
                </h3>
                <div className="h-64">
                    <BarChart 
                        data={analytics?.campWiseData || []}
                        dataKey="registrations"
                        label="Registrations"
                        color="#3B82F6"
                        name="Camp Name"
                        xAxisKey="name"
                    />
                </div>
            </div>

            {/* Camp-wise Spending Bar Chart */}
            <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                    <FaDollarSign className="mr-2 text-green-500" />
                    Spending by Camp
                </h3>
                <div className="h-64">
                    <BarChart 
                        data={analytics?.campWiseData || []}
                        dataKey="totalSpent"
                        label="Amount Spent"
                        color="#10B981"
                        prefix="$"
                        xAxisKey="name"
                    />
                </div>
            </div>

            {/* Registration Status Overview */}
            <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                    <FaCalendarCheck className="mr-2 text-purple-500" />
                    Registration Status Overview
                </h3>
                <div className="h-64">
                    <BarChart 
                        data={analytics?.registrationStatusData || []}
                        dataKey="value"
                        label="Count"
                        color="#8B5CF6"
                        xAxisKey="name"
                    />
                </div>
            </div>

            {/* Financial Overview */}
            <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                    <FaDollarSign className="mr-2 text-orange-500" />
                    Financial Overview
                </h3>
                <div className="h-64">
                    <BarChart 
                        data={analytics?.spendingOverviewData || []}
                        dataKey="value"
                        label="Amount"
                        color="#F59E0B"
                        prefix="$"
                        xAxisKey="name"
                    />
                </div>
            </div>

            {/* Monthly Registration Trends */}
            <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                    <FaClock className="mr-2 text-indigo-500" />
                    Monthly Registration Trends
                </h3>
                <div className="h-64">
                    <BarChart 
                        data={analytics?.monthlyData || []}
                        dataKey="registrations"
                        label="Registrations"
                        color="#6366F1"
                        xAxisKey="month"
                    />
                </div>
            </div>

            {/* Monthly Spending Trends */}
            <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                    <FaDollarSign className="mr-2 text-emerald-500" />
                    Monthly Spending Trends
                </h3>
                <div className="h-64">
                    <BarChart 
                        data={analytics?.monthlyData || []}
                        dataKey="spending"
                        label="Amount Spent"
                        color="#059669"
                        prefix="$"
                        xAxisKey="month"
                    />
                </div>
            </div>
        </div>
    );
};

// BarChart Component
const BarChart = ({ data, dataKey, label, color, prefix = '', xAxisKey = 'month' }) => {
    console.log('BarChart received data:', data); // Debug log
    
    if (!data || data.length === 0) {
        return (
            <div className="flex items-center justify-center h-full text-gray-500 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
                <div className="text-center p-8">
                    <FaChartBar className="text-4xl mx-auto mb-2 opacity-50" />
                    <p className="font-medium">No data available</p>
                    <p className="text-sm mt-1">Data will appear here when you have camp registrations</p>
                </div>
            </div>
        );
    }

    const maxValue = Math.max(...data.map(item => item[dataKey] || 0));
    const minHeight = 12; // Minimum height for visibility

    if (maxValue === 0) {
        return (
            <div className="flex items-center justify-center h-full text-gray-500 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
                <div className="text-center p-8">
                    <FaChartBar className="text-4xl mx-auto mb-2 opacity-50" />
                    <p className="font-medium">All values are zero</p>
                    <p className="text-sm mt-1">Complete some registrations to see data visualization</p>
                </div>
            </div>
        );
    }

    return (
        <>
        <Helmet>
            <title className='font-open-sans'>MCMS | Participant Analytics</title>
        </Helmet>
        <div className="h-full flex flex-col relative">
            {/* Y-Axis Labels */}
            <div className="absolute -left-16 top-0 h-full flex flex-col justify-between text-xs text-gray-400 py-8">
                <span>{prefix}{maxValue}</span>
                <span>{prefix}{Math.round(maxValue * 0.75)}</span>
                <span>{prefix}{Math.round(maxValue * 0.5)}</span>
                <span>{prefix}{Math.round(maxValue * 0.25)}</span>
                <span>{prefix}0</span>
            </div>

            {/* Chart Area */}
            <div className="flex-1 flex items-end justify-between px-4 pb-4 space-x-1 min-h-0">
                {data.map((item, index) => {
                    const value = item[dataKey] || 0;
                    const height = maxValue === 0 ? minHeight : Math.max(((value / maxValue) * 100), minHeight);
                    const displayValue = typeof value === 'number' ? 
                        (prefix ? `${prefix}${value.toFixed(prefix === '$' ? 2 : 0)}` : value) : 
                        value;
                    
                    return (
                        <div key={index} className="flex-1 flex flex-col items-center group relative max-w-[120px]">
                            {/* Value Label */}
                            <div className="mb-2 text-xs font-medium text-gray-700 text-center min-h-[20px]">
                                {value > 0 && displayValue}
                            </div>
                            
                            {/* Bar */}
                            <div 
                                className="w-full rounded-t-md transition-all duration-500 hover:opacity-80 relative cursor-pointer transform hover:scale-105"
                                style={{
                                    height: `${height}%`,
                                    backgroundColor: color,
                                    minHeight: `${minHeight}px`,
                                    boxShadow: value > 0 ? '0 2px 4px rgba(0,0,0,0.1)' : 'none'
                                }}
                            >
                                {/* Enhanced Tooltip */}
                                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-3 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-300 whitespace-nowrap z-20 shadow-lg">
                                    <div className="font-semibold">{item[xAxisKey]}</div>
                                    <div>{`${label}: ${displayValue}`}</div>
                                    {/* Tooltip Arrow */}
                                    <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
            
            {/* X-Axis Labels */}
            <div className="flex justify-between px-4 pt-3 border-t-2 border-gray-100">
                {data.map((item, index) => (
                    <div 
                        key={index} 
                        className="flex-1 text-xs text-gray-600 text-center truncate font-medium max-w-[120px]"
                        title={item[xAxisKey]}
                    >
                        <div className="transform rotate-45 origin-center whitespace-nowrap">
                            {item[xAxisKey]?.length > 10 ? 
                                `${item[xAxisKey].substring(0, 10)}...` : 
                                item[xAxisKey]
                            }
                        </div>
                    </div>
                ))}
            </div>
        </div></>
    );
};

export default ParticipantAnalytics;