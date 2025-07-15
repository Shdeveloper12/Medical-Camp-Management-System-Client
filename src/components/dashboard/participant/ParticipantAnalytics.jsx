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

const ParticipantAnalytics = () => {
    const axiosSecure = useAxiosSecure();
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAnalytics();
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    const fetchAnalytics = async () => {
        try {
            setLoading(true);
            
            // Fetch participant registrations and camps
            const [registrationsResponse, paymentsResponse] = await Promise.all([
                axiosSecure.get('/registrations/participant'),
                axiosSecure.get('/payments/participant')
            ]);

            const registrations = registrationsResponse.data || [];
            const payments = paymentsResponse.data || [];

            // Filter by timeframe (show all data)
            const filteredRegistrations = registrations;
            const filteredPayments = payments;

            // Calculate analytics
            const totalRegistrations = filteredRegistrations.length;
            const completedCamps = filteredRegistrations.filter(reg => 
                new Date(reg.campDateTime) < new Date() && reg.status === 'confirmed'
            ).length;
            
            const upcomingCamps = filteredRegistrations.filter(reg => 
                new Date(reg.campDateTime) > new Date() && reg.status === 'confirmed'
            ).length;

            const cancelledCamps = filteredRegistrations.filter(reg => 
                reg.status === 'cancelled'
            ).length;

            const totalSpent = filteredPayments
                .filter(payment => payment.status === 'succeeded')
                .reduce((sum, payment) => sum + (payment.amount || 0), 0);

            // Health metrics
            const specialistsSeen = [...new Set(
                filteredRegistrations
                    .filter(reg => reg.specialistType)
                    .map(reg => reg.specialistType)
            )].length;

            const campTypes = [...new Set(
                filteredRegistrations.map(reg => reg.campType || 'General')
            )];

            // Monthly trends (last 6 months)
            const monthlyData = getMonthlyTrends(registrations, payments);

            // Recent activity
            const recentActivity = filteredRegistrations
                .sort((a, b) => new Date(b.registrationDate) - new Date(a.registrationDate))
                .slice(0, 5)
                .map(reg => ({
                    id: reg._id,
                    campName: reg.campName,
                    date: reg.registrationDate,
                    status: reg.status,
                    type: reg.campType || 'General'
                }));

            // Health journey insights
            const healthInsights = generateHealthInsights(filteredRegistrations);

            setAnalytics({
                totalRegistrations,
                completedCamps,
                upcomingCamps,
                cancelledCamps,
                totalSpent,
                specialistsSeen,
                campTypes,
                monthlyData,
                recentActivity,
                healthInsights,
                averageSpentPerCamp: totalRegistrations > 0 ? totalSpent / totalRegistrations : 0
            });

        } catch (error) {
            console.error('Error fetching analytics:', error);
            toast.error('Failed to load analytics data');
        } finally {
            setLoading(false);
        }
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

    const generateHealthInsights = (registrations) => {
        const insights = [];
        
        if (registrations.length > 0) {
            const completedCount = registrations.filter(reg => 
                new Date(reg.campDateTime) < new Date() && reg.status === 'confirmed'
            ).length;
            
            if (completedCount >= 5) {
                insights.push({
                    type: 'achievement',
                    title: 'Health Champion',
                    description: `You've attended ${completedCount} medical camps! Great commitment to your health.`,
                    icon: FaAward
                });
            }

            const recentCamps = registrations.filter(reg => 
                isAfter(new Date(reg.registrationDate), subMonths(new Date(), 3))
            );

            if (recentCamps.length >= 3) {
                insights.push({
                    type: 'trend',
                    title: 'Active Health Journey',
                    description: 'You\'ve been very active in health camps recently. Keep it up!',
                    icon: FaUserAlt
                });
            }

            const specialistTypes = [...new Set(registrations.map(reg => reg.specialistType).filter(Boolean))];
            if (specialistTypes.length >= 3) {
                insights.push({
                    type: 'diversity',
                    title: 'Comprehensive Care',
                    description: `You've consulted with ${specialistTypes.length} different specialists.`,
                    icon: FaUserMd
                });
            }
        }

        return insights;
    };

    if (loading) {
        return <LoadingSpinner />;
    }

    return (
        <div className="space-y-8 p-6">
            {/* Monthly Registration Trends Bar Chart */}
            <div className="h-64">
                <BarChart 
                    data={analytics?.monthlyData || []}
                    dataKey="registrations"
                    label="Registrations"
                    color="#3B82F6"
                />
            </div>

            {/* Monthly Spending Bar Chart */}
            <div className="h-64">
                <BarChart 
                    data={analytics?.monthlyData || []}
                    dataKey="spending"
                    label="Spending"
                    color="#10B981"
                    prefix="$"
                />
            </div>

            {/* Camp Status Bar Chart */}
            <div className="h-64">
                <BarChart 
                    data={[
                        { month: 'Completed', registrations: analytics?.completedCamps || 0 },
                        { month: 'Upcoming', registrations: analytics?.upcomingCamps || 0 },
                        { month: 'Cancelled', registrations: analytics?.cancelledCamps || 0 }
                    ]}
                    dataKey="registrations"
                    label="Camps"
                    color="#8B5CF6"
                />
            </div>

            {/* Camp Types Bar Chart */}
            <div className="h-64">
                <BarChart 
                    data={(analytics?.campTypes || []).map(type => ({
                        month: type,
                        registrations: analytics?.recentActivity?.filter(activity => activity.type === type).length || 1
                    }))}
                    dataKey="registrations"
                    label="Types"
                    color="#F59E0B"
                />
            </div>

            {/* Specialist Consultation Bar Chart */}
            <div className="h-64">
                <BarChart 
                    data={[
                        { month: 'Total Registrations', registrations: analytics?.totalRegistrations || 0 },
                        { month: 'Specialists Seen', registrations: analytics?.specialistsSeen || 0 },
                        { month: 'Average per Camp', registrations: Math.round(analytics?.averageSpentPerCamp || 0) }
                    ]}
                    dataKey="registrations"
                    label="Stats"
                    color="#EF4444"
                />
            </div>
        </div>
    );
};

// BarChart Component
const BarChart = ({ data, dataKey, label, color, prefix = '' }) => {
    if (!data || data.length === 0) {
        return (
            <div className="flex items-center justify-center h-full text-gray-500">
                <div className="text-center">
                    <FaChartBar className="text-4xl mx-auto mb-2 opacity-50" />
                    <p>No data available</p>
                </div>
            </div>
        );
    }

    const maxValue = Math.max(...data.map(item => item[dataKey]));

    return (
        <div className="h-full flex flex-col">
            {/* Chart Area */}
            <div className="flex-1 flex items-end justify-between px-4 pb-4 space-x-2">
                {data.map((item, index) => {
                    const height = maxValue === 0 ? 0 : ((item[dataKey] / maxValue) * 100);
                    const displayValue = typeof item[dataKey] === 'number' ? 
                        (prefix ? `${prefix}${item[dataKey].toFixed(2)}` : item[dataKey]) : 
                        item[dataKey];
                    
                    return (
                        <div key={index} className="flex-1 flex flex-col items-center group relative">
                            {/* Value Label */}
                            <div className="mb-2 text-xs font-medium text-gray-600 text-center min-h-[20px]">
                                {item[dataKey] > 0 && displayValue}
                            </div>
                            
                            {/* Bar */}
                            <div 
                                className="w-full rounded-t-md transition-all duration-300 hover:opacity-80 relative"
                                style={{
                                    height: `${Math.max(height, 2)}%`,
                                    backgroundColor: color,
                                    minHeight: item[dataKey] > 0 ? '8px' : '2px'
                                }}
                            >
                                {/* Tooltip */}
                                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-10">
                                    {`${label}: ${displayValue}`}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
            
            {/* X-Axis Labels */}
            <div className="flex justify-between px-4 pt-2 border-t border-gray-200">
                {data.map((item, index) => (
                    <div 
                        key={index} 
                        className="flex-1 text-xs text-gray-600 text-center truncate"
                        title={item.month}
                    >
                        {item.month}
                    </div>
                ))}
            </div>
            
            {/* Y-Axis Reference */}
            <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-xs text-gray-400 -ml-8 py-4">
                <span>{prefix}{maxValue}</span>
                <span>{prefix}{Math.round(maxValue / 2)}</span>
                <span>{prefix}0</span>
            </div>
        </div>
    );
};

export default ParticipantAnalytics;