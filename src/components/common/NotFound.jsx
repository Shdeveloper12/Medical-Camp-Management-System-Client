import React from 'react';
import { useNavigate, useLocation } from 'react-router';
import { 
    FaHome, 
    FaArrowLeft, 
    FaSearch, 
    FaExclamationTriangle,
    FaHeartbeat,
    FaUserMd,
    FaCalendarAlt,
    
} from 'react-icons/fa';

const NotFound = ({ 
    title = "Page Not Found", 
    message = "The page you're looking for doesn't exist or has been moved.",
    showBackButton = true,
    showHomeButton = true,
    showSuggestions = true,
    type = "page" // page, camp, user, data, server
}) => {
    const navigate = useNavigate();
    const location = useLocation();

    const getErrorContent = () => {
        switch (type) {
            case 'camp':
                return {
                    icon: <FaHeartbeat className="text-6xl text-red-400 mb-4" />,
                    title: "Medical Camp Not Found",
                    message: "The medical camp you're looking for doesn't exist or has been removed.",
                    suggestions: [
                        { label: "Browse Available Camps", path: "/availablecamp", icon: FaHeartbeat },
                        { label: "View Popular Camps", path: "/#popular-camps", icon: FaCalendarAlt },
                        { label: "Search Camps", path: "/availablecamp", icon: FaSearch }
                    ]
                };
            case 'user':
                return {
                    icon: <FaUserMd className="text-6xl text-blue-400 mb-4" />,
                    title: "User Profile Not Found",
                    message: "The user profile you're looking for doesn't exist or is not accessible.",
                    suggestions: [
                        { label: "Go to Dashboard", path: "/dashboard", icon: FaUserMd },
                        { label: "Browse Camps", path: "/availablecamp", icon: FaHeartbeat },
                        { label: "Home Page", path: "/", icon: FaHome }
                    ]
                };
            case 'data':
                return {
                   
                    title: "No Data Found",
                    message: "The requested data is not available or you don't have permission to access it.",
                    suggestions: [
                        { label: "Refresh Page", action: () => window.location.reload(), icon: FaSearch },
                        { label: "Go Back", action: () => navigate(-1), icon: FaArrowLeft },
                        { label: "Home Page", path: "/", icon: FaHome }
                    ]
                };
            case 'server':
                return {
                    icon: <FaExclamationTriangle className="text-6xl text-yellow-400 mb-4" />,
                    title: "Server Error",
                    message: "We're experiencing technical difficulties. Please try again later.",
                    suggestions: [
                        { label: "Refresh Page", action: () => window.location.reload(), icon: FaSearch },
                        { label: "Go Back", action: () => navigate(-1), icon: FaArrowLeft },
                        { label: "Home Page", path: "/", icon: FaHome }
                    ]
                };
            default:
                return {
                    
                    title: title,
                    message: message,
                    suggestions: [
                        { label: "Browse Medical Camps", path: "/availablecamp", icon: FaHeartbeat },
                        { label: "Go to Dashboard", path: "/dashboard", icon: FaUserMd },
                        { label: "Home Page", path: "/", icon: FaHome }
                    ]
                };
        }
    };

    const errorContent = getErrorContent();

    const handleNavigation = (item) => {
        if (item.path) {
            navigate(item.path);
        } else if (item.action) {
            item.action();
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 flex items-center justify-center px-4">
            <div className="max-w-2xl w-full text-center">
                {/* Error Icon and Code */}
                <div className="mb-8">
                    {errorContent.icon}
                    <div className="text-8xl font-bold text-gray-300 mb-4">
                        {type === 'server' ? '500' : '404'}
                    </div>
                </div>

                {/* Error Message */}
                <div className="mb-8">
                    <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
                        {errorContent.title}
                    </h1>
                    <p className="text-lg text-gray-600 mb-2">
                        {errorContent.message}
                    </p>
                    {location.pathname !== '/' && (
                        <p className="text-sm text-gray-500">
                            Requested URL: <code className="bg-gray-200 px-2 py-1 rounded">{location.pathname}</code>
                        </p>
                    )}
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
                    {showBackButton && (
                        <button
                            onClick={() => navigate(-1)}
                            className="flex items-center justify-center gap-2 bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-lg transition-colors duration-200 font-medium"
                        >
                            <FaArrowLeft />
                            Go Back
                        </button>
                    )}
                    
                    {showHomeButton && (
                        <button
                            onClick={() => navigate('/')}
                            className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-colors duration-200 font-medium"
                        >
                            <FaHome />
                            Home Page
                        </button>
                    )}
                </div>

                {/* Suggestions */}
                {showSuggestions && errorContent.suggestions && (
                    <div className="bg-white rounded-lg shadow-md p-6 mb-8">
                        <h3 className="text-xl font-semibold text-gray-800 mb-4">
                            What would you like to do?
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            {errorContent.suggestions.map((item, index) => (
                                <button
                                    key={index}
                                    onClick={() => handleNavigation(item)}
                                    className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all duration-200 group"
                                >
                                    <item.icon className="text-2xl text-gray-400 group-hover:text-blue-500 mb-2" />
                                    <span className="text-sm font-medium text-gray-700 group-hover:text-blue-700">
                                        {item.label}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* Help Section */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                    <h4 className="text-lg font-semibold text-blue-800 mb-2">
                        Need Help?
                    </h4>
                    <p className="text-blue-700 text-sm mb-4">
                        If you believe this is an error or need assistance, please contact our support team.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <a 
                            href="mailto:support@medicalcamp.com"
                            className="text-blue-600 hover:text-blue-800 underline text-sm font-medium"
                        >
                            📧 Email Support
                        </a>
                        <a 
                            href="tel:+1234567890"
                            className="text-blue-600 hover:text-blue-800 underline text-sm font-medium"
                        >
                            📞 Call Support
                        </a>
                        <button
                            onClick={() => window.location.href = 'https://help.medicalcamp.com'}
                            className="text-blue-600 hover:text-blue-800 underline text-sm font-medium"
                        >
                            📚 Help Center
                        </button>
                    </div>
                </div>

                {/* Footer Info */}
                <div className="mt-8 text-center">
                    <p className="text-xs text-gray-500">
                        Medical Camp Management System • Error ID: {Date.now()}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default NotFound;