import React, { useState, useEffect } from 'react';
import { Link } from 'react-router';
import useAuth from '../hooks/useAuth';
import useAxiosSecure from '../hooks/useAxiosSecure';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { toast } from 'react-hot-toast';
import { format } from 'date-fns';
import { 
  FaUsers, 
  FaCampground,
  FaCalendarCheck, 
  FaDollarSign,
  FaChartLine,
  FaTable,
  FaUserMd,
  FaMapMarkerAlt,
  FaPlus,
  FaEdit,
  FaUser,
  FaHistory,
  FaSync
} from 'react-icons/fa';
import { Helmet } from 'react-helmet';

const DashboardPage = () => {
    const { user, loading } = useAuth();
    const axiosSecure = useAxiosSecure();
    const [dashboardData, setDashboardData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [lastUpdated, setLastUpdated] = useState(new Date());

    // Get user role
    const userRole = user?.role || (user?.displayName === "Organizer" ? "organizer" : "participant");

    // Fetch real-time dashboard data
    const fetchDashboardData = async () => {
        try {
            setIsLoading(true);
            
            if (userRole === 'organizer') {
                // Fetch organizer data
                const [campsResponse, registrationsResponse] = await Promise.all([
                    axiosSecure.get('/camps'),
                    axiosSecure.get('/registrations/organizer')
                ]);

                const camps = campsResponse.data || [];
                const registrations = registrationsResponse.data || [];

                // Calculate analytics for organizer
                const totalCamps = camps.length || 0;
                const activeCamps = camps.filter(camp => new Date(camp.dateTime) > new Date()).length || 0;
                const totalParticipants = registrations.length || 0;
                const totalRevenue = registrations
                    .filter(reg => reg.paymentStatus === 'paid')
                    .reduce((sum, reg) => sum + (reg.amountPaid || 0), 0);

                // Get recent camps (sorted by creation date)
                const recentCamps = camps
                    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                    .slice(0, 5)
                    .map(camp => ({
                        id: camp._id,
                        name: camp.campName,
                        date: format(new Date(camp.dateTime), 'MMM dd, yyyy'),
                        participants: camp.participantCount || 0,
                        status: new Date(camp.dateTime) > new Date() ? 'Upcoming' : 'Completed',
                        fees: camp.campFees || 0
                    }));

                setDashboardData({
                    totalCamps,
                    activeCamps,
                    totalParticipants,
                    totalRevenue,
                    recentCamps
                });

            } else {
                // Fetch participant data
                const registrationsResponse = await axiosSecure.get('/registrations/participant');

                const registrations = registrationsResponse.data || [];

                const registeredCamps = registrations.length || 0;
                const completedCamps = registrations.filter(reg => 
                    new Date(reg.campDateTime) < new Date() && reg.status === 'confirmed'
                ).length || 0;
                const upcomingCamps = registrations.filter(reg => 
                    new Date(reg.campDateTime) > new Date() && reg.status === 'confirmed'
                ).length || 0;
                const totalSpent = registrations
                    .filter(reg => reg.paymentStatus === 'paid')
                    .reduce((sum, reg) => sum + (reg.
amountPaid || 0), 0);

                // Get recent activity
                const recentActivity = registrations
                    .sort((a, b) => new Date(b.registrationDate) - new Date(a.registrationDate))
                    .slice(0, 5)
                    .map(reg => ({
                        id: reg._id,
                        action: `Registered for ${reg.campName}`,
                        date: format(new Date(reg.registrationDate), 'MMM dd, yyyy'),
                        status: reg.status
                    }));

                setDashboardData({
                    registeredCamps,
                    completedCamps,
                    upcomingCamps,
                    totalSpent,
                    recentActivity
                });
            }

            setLastUpdated(new Date());
            
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
            toast.error('Failed to load dashboard data');
        } finally {
            setIsLoading(false);
        }
    };

    // Set up real-time updates
    useEffect(() => {
        if (user) {
            // Initial fetch
            fetchDashboardData();
            
            // Set up auto-refresh every 30 seconds
            const interval = setInterval(() => {
                fetchDashboardData();
            }, 30000);
            
            // Cleanup on unmount
            return () => {
                if (interval) {
                    clearInterval(interval);
                }
            };
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user, userRole]);

    // Manual refresh function
    const handleRefresh = () => {
        fetchDashboardData();
        toast.success('Dashboard data refreshed!');
    };

    if (loading || isLoading) {
        return <LoadingSpinner />;
    }

    if (userRole === 'organizer') {
        return (
            <>
            <Helmet>
                <title className='font-open-sans'>MCMS | Dashboard</title>
            </Helmet>
            <div className="space-y-4 sm:space-y-6">
                {/* Welcome Section with Real-time Indicator */}
                <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-4 sm:p-6 rounded-lg mx-2 sm:mx-4 lg:mx-0">
                    <div className="flex flex-col lg:flex-row lg:justify-between lg:items-start gap-4">
                        <div className="flex-1">
                            <h1 className="text-2xl sm:text-3xl font-bold mb-2">Welcome back, {user?.displayName || 'Organizer'}!</h1>
                            <p className="text-blue-100 text-sm sm:text-base">Manage your medical camps and track performance</p>
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-center lg:text-right gap-3 sm:gap-4">
                            <button
                                onClick={handleRefresh}
                                className="bg-white/20 hover:bg-white/30 text-white px-3 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors text-sm sm:text-base"
                                disabled={isLoading}
                            >
                                <FaSync className={`w-3 h-3 sm:w-4 sm:h-4 ${isLoading ? 'animate-spin' : ''}`} />
                                Refresh
                            </button>
                            <div className="text-center sm:text-right">
                                <p className="text-blue-200 text-xs sm:text-sm">
                                    Last updated: {format(lastUpdated, 'HH:mm:ss')}
                                </p>
                                <div className="flex items-center justify-center sm:justify-end gap-2 text-blue-200 text-xs mt-1">
                                    <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                                    Auto-refresh: 30s
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Real-time Statistics Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 px-2 sm:px-4 lg:px-0">
                    <StatCard 
                        icon={<FaCampground className="text-blue-500" />}
                        title="Total Camps"
                        value={dashboardData?.totalCamps || 0}
                        subtitle="Organized camps"
                        isLoading={isLoading}
                    />
                    <StatCard 
                        icon={<FaCalendarCheck className="text-green-500" />}
                        title="Active Camps"
                        value={dashboardData?.activeCamps || 0}
                        subtitle="Currently running"
                        isLoading={isLoading}
                    />
                    <StatCard 
                        icon={<FaUsers className="text-purple-500" />}
                        title="Total Participants"
                        value={dashboardData?.totalParticipants || 0}
                        subtitle="Registered users"
                        isLoading={isLoading}
                    />
                    <StatCard 
                        icon={<FaDollarSign className="text-yellow-500" />}
                        title="Revenue"
                        value={`$${dashboardData?.totalRevenue || 0}`}
                        subtitle="Total earnings"
                        isLoading={isLoading}
                    />
                </div>

                {/* Real-time Recent Camps Table */}
                <div className="bg-white p-3 sm:p-4 lg:p-6 rounded-lg shadow mx-2 sm:mx-4 lg:mx-0">
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 gap-3">
                        <h2 className="text-lg sm:text-xl font-semibold flex items-center gap-2">
                            <FaChartLine className="text-blue-500" />
                            <span className='text-gray-700'>Recent Camps</span>
                            <span className="text-sm text-gray-500">({dashboardData?.recentCamps?.length || 0})</span>
                        </h2>
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                            Live Data
                        </div>
                    </div>
                    
                    {isLoading ? (
                        <div className="flex justify-center py-8">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                        </div>
                    ) : (
                        <>
                            {/* Desktop Table View */}
                            <div className="hidden lg:block overflow-x-auto">
                                <table className="w-full table-auto">
                                    <thead>
                                        <tr className="bg-gray-50">
                                            <th className="px-4 py-2 text-left text-gray-600">Camp Name</th>
                                            <th className="px-4 py-2 text-left text-gray-600">Date</th>
                                            <th className="px-4 py-2 text-left text-gray-600">Participants</th>
                                            <th className="px-4 py-2 text-left text-gray-600">Fees</th>
                                            <th className="px-4 py-2 text-left text-gray-600">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {dashboardData?.recentCamps?.length > 0 ? (
                                            dashboardData.recentCamps.map((camp) => (
                                                <tr key={camp.id} className="border-b hover:bg-gray-50">
                                                    <td className="px-4 py-2 text-gray-600 font-medium">{camp.name}</td>
                                                    <td className="px-4 text-gray-400 py-2">{camp.date}</td>
                                                    <td className="px-4 py-2">
                                                        <div className="flex items-center gap-2">
                                                            <FaUsers className="w-3 h-3 text-gray-400" />
                                                            {camp.participants}
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-2 font-semibold text-green-600">
                                                        ${camp.fees}
                                                    </td>
                                                    <td className="px-4 py-2">
                                                        <span className={`px-2 py-1 rounded-full text-sm ${
                                                            camp.status === 'Upcoming' 
                                                                ? 'bg-blue-100 text-blue-800' 
                                                                : 'bg-green-100 text-green-800'
                                                        }`}>
                                                            {camp.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="5" className="px-4 py-8 text-center text-gray-500">
                                                    No camps found. <Link to="/dashboard/organizer/add-camp" className="text-blue-500 hover:underline">Create your first camp</Link>
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {/* Mobile/Tablet Card View */}
                            <div className="lg:hidden space-y-3 sm:space-y-4">
                                {dashboardData?.recentCamps?.length > 0 ? (
                                    dashboardData.recentCamps.map((camp) => (
                                        <div key={camp.id} className="bg-gray-50 border border-gray-200 rounded-lg p-3 sm:p-4 hover:bg-gray-100 transition-colors">
                                            {/* Header */}
                                            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 sm:gap-3 mb-3">
                                                <div className="flex-1">
                                                    <h3 className="font-medium text-gray-900 text-sm sm:text-base">{camp.name}</h3>
                                                    <p className="text-gray-500 text-xs sm:text-sm mt-1">{camp.date}</p>
                                                </div>
                                                <span className={`px-2 py-1 rounded-full text-xs sm:text-sm self-start ${
                                                    camp.status === 'Upcoming' 
                                                        ? 'bg-blue-100 text-blue-800' 
                                                        : 'bg-green-100 text-green-800'
                                                }`}>
                                                    {camp.status}
                                                </span>
                                            </div>
                                            
                                            {/* Details Grid */}
                                            <div className="grid grid-cols-2 gap-3 sm:gap-4">
                                                <div className="flex items-center gap-2">
                                                    <FaUsers className="w-3 h-3 text-gray-400 flex-shrink-0" />
                                                    <div>
                                                        <p className="text-xs text-gray-500">Participants</p>
                                                        <p className="text-sm font-medium text-gray-900">{camp.participants}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <FaDollarSign className="w-3 h-3 text-gray-400 flex-shrink-0" />
                                                    <div>
                                                        <p className="text-xs text-gray-500">Fees</p>
                                                        <p className="text-sm font-semibold text-green-600">${camp.fees}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center py-6 sm:py-8 text-gray-500">
                                        <p className="text-sm sm:text-base">No camps found.</p>
                                        <Link to="/dashboard/organizer/add-camp" className="text-blue-500 hover:underline text-sm sm:text-base">
                                            Create your first camp
                                        </Link>
                                    </div>
                                )}
                            </div>
                        </>
                    )}
                </div>

                {/* Quick Actions */}
                <div className="bg-white p-3 sm:p-4 lg:p-6 rounded-lg shadow mx-2 sm:mx-4 lg:mx-0">
                    <h2 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4">Quick Actions</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
                        <QuickActionCard 
                            icon={<FaUser />}
                            title="Profile"
                            description="Check camp registrations"
                            link="/dashboard/organizer/profile"
                        />
                        <QuickActionCard 
                            icon={<FaPlus />}
                            title="Add New Camp"
                            description="Create a new medical camp"
                            link="/dashboard/organizer/add-camp"
                        />
                        <QuickActionCard 
                            icon={<FaEdit />}
                            title="Manage Camps"
                            description="Edit existing camps"
                            link="/dashboard/organizer/manage-camps"
                        />
                        <QuickActionCard 
                            icon={<FaTable />}
                            title="Manage Registrations"
                            description="Check camp registrations"
                            link="/dashboard/organizer/manage-registered-camps"
                        />
                        
                    </div>

                </div>
            </div>
            </>
        );
    }

    // Participant Dashboard
    return (
       
       
        <div className="space-y-6">
            {/* Welcome Section with Real-time Indicator */}
            <div className="bg-gradient-to-r from-green-500 to-blue-600 text-white p-6 rounded-lg">
                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-3xl font-bold mb-2">Welcome, {user?.displayName || 'Participant'}!</h1>
                        <p className="text-green-100">Track your health camp journey</p>
                    </div>
                    <div className="text-right">
                        <button
                            onClick={handleRefresh}
                            className="bg-white/20 hover:bg-white/30 text-white px-3 py-2 rounded-lg flex items-center gap-2 transition-colors"
                            disabled={isLoading}
                        >
                            <FaSync className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                            Refresh
                        </button>
                        <p className="text-green-200 text-sm mt-1">
                            Last updated: {format(lastUpdated, 'HH:mm:ss')}
                        </p>
                        <div className="flex items-center gap-2 text-green-200 text-xs mt-1">
                            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                            Auto-refresh: 30s
                        </div>
                    </div>
                </div>
            </div>

            {/* Real-time Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard 
                    icon={<FaCalendarCheck className="text-blue-500" />}
                    title="Registered Camps"
                    value={dashboardData?.registeredCamps || 0}
                    subtitle="Total registrations"
                    isLoading={isLoading}
                />
                <StatCard 
                    icon={<FaUserMd className="text-green-500" />}
                    title="Completed"
                    value={dashboardData?.completedCamps || 0}
                    subtitle="Camps attended"
                    isLoading={isLoading}
                />
                <StatCard 
                    icon={<FaMapMarkerAlt className="text-purple-500" />}
                    title="Upcoming"
                    value={dashboardData?.upcomingCamps || 0}
                    subtitle="Future camps"
                    isLoading={isLoading}
                />
                <StatCard 
                    icon={<FaDollarSign className="text-yellow-500" />}
                    title="Total Spent"
                    value={`$${dashboardData?.totalSpent || 0}`}
                    subtitle="Camp fees paid"
                    isLoading={isLoading}
                />
            </div>

            {/* Real-time Recent Activity */}
            <div className="bg-white p-6 rounded-lg shadow">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold flex items-center gap-2">
                        <FaChartLine className="text-green-500" />
                        <span className="text-gray-600">Recent Activity</span>
                        <span className="text-sm text-gray-500">({dashboardData?.recentActivity?.length || 0})</span>
                    </h2>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                        <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                        Live Data
                    </div>
                </div>
                
                {isLoading ? (
                    <div className="flex justify-center py-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500"></div>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {dashboardData?.recentActivity?.length > 0 ? (
                            dashboardData.recentActivity.map((activity) => (
                                <div key={activity.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-md border hover:bg-gray-100 transition-colors">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-2 h-2 rounded-full ${
                                            activity.status === 'confirmed' ? 'bg-green-500' : 
                                            activity.status === 'pending' ? 'bg-yellow-500' : 'bg-gray-500'
                                        }`}></div>
                                        <span className="font-medium text-gray-600">{activity.action}</span>
                                    </div>
                                    <span className="text-gray-500 text-sm">{activity.date}</span>
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-8 text-gray-500">
                                No recent activity. <Link to="/availablecamp" className="text-green-500 hover:underline">Browse available camps</Link>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Quick Actions */}
            <div className=" p-6 rounded-lg shadow ">
                <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    <QuickActionCard 
                        icon={<FaCampground />}
                        title="Browse Camps"
                        description="Find new medical camps"
                        link="/availablecamp"
                    />
                    <QuickActionCard 
                        icon={<FaUser />}
                        title="My Profile"
                        description="Update your information"
                        link="/dashboard/participant/profile"
                    />
                    <QuickActionCard 
                        icon={<FaHistory />}
                        title="Payment History"
                        description="View payment records"
                        link="/dashboard/participant/payment-history"
                    />
                    <QuickActionCard 
                        icon={<FaTable />}
                        title="Registered Camps"
                        description="View your registered camps"
                        link="/dashboard/participant/registered-camps"
                    />
                </div>
            </div>
        </div>
        
    );
};

// Utility Components
const StatCard = ({ icon, title, value, subtitle, isLoading }) => (
    <div className="bg-white p-3 sm:p-4 lg:p-6 rounded-lg shadow hover:shadow-md transition-shadow border-l-4 border-blue-500">
        <div className="flex items-center justify-between">
            <div className="flex-1 min-w-0">
                <p className="text-gray-500 text-xs sm:text-sm font-medium truncate">{title}</p>
                {isLoading ? (
                    <div className="mt-1 bg-gray-200 h-6 sm:h-8 w-16 sm:w-20 rounded animate-pulse"></div>
                ) : (
                    <p className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900 mt-1 truncate">{value}</p>
                )}
                <p className="text-gray-400 text-xs mt-1 truncate">{subtitle}</p>
            </div>
            <div className="text-xl sm:text-2xl lg:text-3xl opacity-80 flex-shrink-0 ml-2">{icon}</div>
        </div>
        {!isLoading && (
            <div className="mt-2 sm:mt-3 flex items-center gap-2 text-xs text-gray-500">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
                Real-time data
            </div>
        )}
    </div>
);

const QuickActionCard = ({ icon, title, description, link }) => (
    <Link 
        to={link}
        className="block p-3 sm:p-4 rounded-lg bg-green-200 hover:bg-green-300 transition-colors group"
    >
        <div className="flex items-center gap-2 sm:gap-3 mb-2">
            <div className="text-blue-500 text-lg sm:text-xl group-hover:scale-110 transition-transform">{icon}</div>
            <h3 className="font-semibold text-black text-sm sm:text-base truncate">{title}</h3>
        </div>
        <p className="text-gray-600 text-xs sm:text-sm leading-relaxed">{description}</p>
    </Link>
);

export default DashboardPage;