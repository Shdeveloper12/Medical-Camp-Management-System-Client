import React from 'react';
import { Link } from 'react-router';
import { format } from 'date-fns';

const CampCard = ({ camp }) => {
    // Handle both backend (campName, campFees) and frontend (name, fees) field names
    const {
        _id,
        name,
        campName,
        image,
        fees,
        campFees,
        location,
        healthcareProfessional,
        participantCount,
        description,
        dateTime,
        targetAudience,
        specializedServices
    } = camp;

    // Use backend fields first, fallback to frontend fields
    const displayName = campName || name;
    const displayFees = campFees || fees;

    const formatDate = (dateString) => {
        try {
            return format(new Date(dateString), 'MMM dd, yyyy • h:mm a');
        } catch {
            return 'Date TBA';
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    };

    return (
        <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 overflow-hidden group">
            {/* Image */}
            <div className="relative h-48 overflow-hidden">
                <img
                    src={image || '/api/placeholder/400/300'}
                    alt={displayName}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-3 right-3">
                    <span className="bg-blue-600 text-white px-2 py-1 rounded-full text-sm font-medium">
                        {formatCurrency(displayFees)}
                    </span>
                </div>
                <div className="absolute top-3 left-3">
                    <span className="bg-white bg-opacity-90 text-gray-800 px-2 py-1 rounded-full text-xs font-medium">
                        {targetAudience}
                    </span>
                </div>
            </div>

            {/* Content */}
            <div className="p-6">
                {/* Header */}
                <div className="mb-3">
                    <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
                        {displayName}
                    </h3>
                    <p className="text-gray-600 text-sm line-clamp-3">
                        {description}
                    </p>
                </div>

                {/* Details */}
                <div className="space-y-2 mb-4">
                    {/* Doctor */}
                    <div className="flex items-center text-sm text-gray-600">
                        <svg className="w-4 h-4 mr-2 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        <span className="font-medium">{healthcareProfessional}</span>
                    </div>

                    {/* Location */}
                    <div className="flex items-center text-sm text-gray-600">
                        <svg className="w-4 h-4 mr-2 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        <span>{location}</span>
                    </div>

                    {/* Date & Time */}
                    <div className="flex items-center text-sm text-gray-600">
                        <svg className="w-4 h-4 mr-2 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span>{formatDate(dateTime)}</span>
                    </div>

                    {/* Participants */}
                    <div className="flex items-center text-sm text-gray-600">
                        <svg className="w-4 h-4 mr-2 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                        </svg>
                        <span>{participantCount} participants</span>
                    </div>
                </div>

                {/* Specialized Services */}
                {specializedServices && specializedServices.length > 0 && (
                    <div className="mb-4">
                        <p className="text-xs font-medium text-gray-700 mb-2">Services Offered:</p>
                        <div className="flex flex-wrap gap-1">
                            {specializedServices.slice(0, 3).map((service, index) => (
                                <span
                                    key={index}
                                    className="inline-block bg-blue-50 text-blue-700 text-xs px-2 py-1 rounded-full"
                                >
                                    {service}
                                </span>
                            ))}
                            {specializedServices.length > 3 && (
                                <span className="inline-block bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full">
                                    +{specializedServices.length - 3} more
                                </span>
                            )}
                        </div>
                    </div>
                )}

                {/* Action Button */}
                <div className="pt-4 border-t border-gray-100">
                    <Link
                        to={`/camp/${_id}`}
                        className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium text-center block"
                    >
                        View Details & Join
                    </Link>
                </div>
            </div>

            {/* Hover Effect Overlay */}
            <div className="absolute inset-0 bg-blue-600 bg-opacity-0 group-hover:bg-opacity-5 transition-all duration-300 pointer-events-none"></div>
        </div>
    );
};

export default CampCard;