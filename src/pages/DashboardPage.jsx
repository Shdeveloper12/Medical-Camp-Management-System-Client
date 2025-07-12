import React, { useState, useEffect } from 'react';
import { Link } from 'react-router';
import useAuth from '../hooks/useAuth';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { 
  FaUsers, 
  FaCampground,
  FaCalendarCheck, 
  FaDollarSign,
  FaChartLine,
  FaUserMd,
  FaMapMarkerAlt,
  FaPlus,
  FaEdit,
  FaUser,
  FaHistory
} from 'react-icons/fa';

const DashboardPage = () => {
    const { user, loading } = useAuth();
    const [dashboardData, setDashboardData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    // Get user role
    const userRole = user?.role || (user?.displayName === "Organizer" ? "organizer" : "participant");

    // Mock data - replace with actual API calls
    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                // Simulate API call
                await new Promise(resolve => setTimeout(resolve, 1000));
                
                if (userRole === 'organizer') {
                    setDashboardData({
                        totalCamps: 12,
                        activeCamps: 8,
                        totalParticipants: 245,
                        totalRevenue: 15420,
                        recentCamps: [
                            { id: 1, name: 'Health Checkup Camp', date: '2025-01-15', participants: 45 },
                            { id: 2, name: 'Vaccination Drive', date: '2025-01-10', participants: 78 },
                            { id: 3, name: 'Eye Care Camp', date: '2025-01-05', participants: 32 }
                        ]
                    });
                } else {
                    setDashboardData({
                        registeredCamps: 5,
                        completedCamps: 3,
                        upcomingCamps: 2,
                        totalSpent: 450,
                        recentActivity: [
                            { id: 1, action: 'Registered for Health Checkup Camp', date: '2025-01-12' },
                            { id: 2, action: 'Completed Vaccination Drive', date: '2025-01-08' },
                            { id: 3, action: 'Payment for Eye Care Camp', date: '2025-01-03' }
                        ]
                    });
                }
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
            } finally {
                setIsLoading(false);
            }
        };

        if (user) {
            fetchDashboardData();
        }
    }, [user, userRole]);

    if (loading || isLoading) {
        return <LoadingSpinner />;
    }

    if (userRole === 'organizer') {
        return (
            <div className="space-y-6">
                {/* Welcome Section */}
                <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6 rounded-lg">
                    <h1 className="text-3xl font-bold mb-2">Welcome back, {user?.displayName || 'Organizer'}!</h1>
                    <p className="text-blue-100">Manage your medical camps and track performance</p>
                </div>

                {/* Statistics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatCard 
                        icon={<FaCampground className="text-blue-500" />}
                        title="Total Camps"
                        value={dashboardData?.totalCamps || 0}
                        subtitle="Organized camps"
                    />
                    <StatCard 
                        icon={<FaCalendarCheck className="text-green-500" />}
                        title="Active Camps"
                        value={dashboardData?.activeCamps || 0}
                        subtitle="Currently running"
                    />
                    <StatCard 
                        icon={<FaUsers className="text-purple-500" />}
                        title="Total Participants"
                        value={dashboardData?.totalParticipants || 0}
                        subtitle="Registered users"
                    />
                    <StatCard 
                        icon={<FaDollarSign className="text-yellow-500" />}
                        title="Revenue"
                        value={`$${dashboardData?.totalRevenue || 0}`}
                        subtitle="Total earnings"
                    />
                </div>

                {/* Recent Camps Table */}
                <div className="bg-white p-6 rounded-lg shadow">
                    <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                        <FaChartLine className="text-blue-500" />
                        Recent Camps
                    </h2>
                    <div className="overflow-x-auto">
                        <table className="w-full table-auto">
                            <thead>
                                <tr className="bg-gray-50">
                                    <th className="px-4 py-2 text-left">Camp Name</th>
                                    <th className="px-4 py-2 text-left">Date</th>
                                    <th className="px-4 py-2 text-left">Participants</th>
                                    <th className="px-4 py-2 text-left">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {dashboardData?.recentCamps?.map((camp) => (
                                    <tr key={camp.id} className="border-b hover:bg-gray-50">
                                        <td className="px-4 py-2 font-medium">{camp.name}</td>
                                        <td className="px-4 py-2">{camp.date}</td>
                                        <td className="px-4 py-2">{camp.participants}</td>
                                        <td className="px-4 py-2">
                                            <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-sm">
                                                Active
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="bg-white p-6 rounded-lg shadow">
                    <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                            icon={<FaUsers />}
                            title="View Registrations"
                            description="Check camp registrations"
                            link="/dashboard/organizer/manage-registered-camps"
                        />
                    </div>
                </div>
            </div>
        );
    }

    // Participant Dashboard
    return (
        <div className="space-y-6">
            {/* Welcome Section */}
            <div className="bg-gradient-to-r from-green-500 to-blue-600 text-white p-6 rounded-lg">
                <h1 className="text-3xl font-bold mb-2">Welcome, {user?.displayName || 'Participant'}!</h1>
                <p className="text-green-100">Track your health camp journey</p>
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard 
                    icon={<FaCalendarCheck className="text-blue-500" />}
                    title="Registered Camps"
                    value={dashboardData?.registeredCamps || 0}
                    subtitle="Total registrations"
                />
                <StatCard 
                    icon={<FaUserMd className="text-green-500" />}
                    title="Completed"
                    value={dashboardData?.completedCamps || 0}
                    subtitle="Camps attended"
                />
                <StatCard 
                    icon={<FaMapMarkerAlt className="text-purple-500" />}
                    title="Upcoming"
                    value={dashboardData?.upcomingCamps || 0}
                    subtitle="Future camps"
                />
                <StatCard 
                    icon={<FaDollarSign className="text-yellow-500" />}
                    title="Total Spent"
                    value={`$${dashboardData?.totalSpent || 0}`}
                    subtitle="Camp fees paid"
                />
            </div>

            {/* Recent Activity */}
            <div className="bg-white p-6 rounded-lg shadow">
                <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                    <FaChartLine className="text-green-500" />
                    Recent Activity
                </h2>
                <div className="space-y-3">
                    {dashboardData?.recentActivity?.map((activity) => (
                        <div key={activity.id} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                            <span className="font-medium">{activity.action}</span>
                            <span className="text-gray-500 text-sm">{activity.date}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white p-6 rounded-lg shadow">
                <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                </div>
            </div>
        </div>
    );
};

// Utility Components
const StatCard = ({ icon, title, value, subtitle }) => (
    <div className="bg-white p-6 rounded-lg shadow hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between">
            <div>
                <p className="text-gray-500 text-sm font-medium">{title}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
                <p className="text-gray-400 text-xs mt-1">{subtitle}</p>
            </div>
            <div className="text-3xl">{icon}</div>
        </div>
    </div>
);

const QuickActionCard = ({ icon, title, description, link }) => (
    <Link 
        to={link}
        className="block p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
    >
        <div className="flex items-center gap-3 mb-2">
            <div className="text-blue-500 text-xl">{icon}</div>
            <h3 className="font-semibold">{title}</h3>
        </div>
        <p className="text-gray-600 text-sm">{description}</p>
    </Link>
);

export default DashboardPage;