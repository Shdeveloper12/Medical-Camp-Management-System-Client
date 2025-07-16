import React, { useState, useEffect } from 'react';
import { FaStar, FaQuoteLeft, FaUser } from 'react-icons/fa';
import LoadingSpinner from '../common/LoadingSpinner';
import { feedbackAPI } from '../../services/api';

const FeedbackRatings = () => {
    const [feedbacks, setFeedbacks] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchFeedbacks();
    }, []);

    const fetchFeedbacks = async () => {
        try {
            // Try to fetch from API first
            const response = await feedbackAPI.getAllFeedbacks();
            setFeedbacks(response.data);
        } catch (error) {
            console.error('Error fetching feedbacks:', error);
            
            // Fallback to mock data if API fails
            const mockFeedbacks = [
                {
                    _id: '1',
                    participantName: 'Sarah Johnson',
                    participantImage: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ0zy_z4ttQBv8FbBFJbbFtaVbg8T-cBTM9Xw&s',
                    campName: 'Heart Health Checkup Camp',
                    rating: 5,
                    feedback: 'Excellent service! The doctors were very professional and thorough. The heart screening was comprehensive and I received detailed reports. Highly recommend this camp.',
                    date: '2025-01-10'
                },
                {
                    _id: '2',
                    participantName: 'Michael Chen',
                    participantImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100',
                    campName: 'Free Eye Examination Camp',
                    rating: 5,
                    feedback: 'Amazing free service! Got my eyes checked thoroughly and received new prescription glasses. The staff was friendly and the process was very smooth.',
                    date: '2025-01-08'
                },
                {
                    _id: '3',
                    participantName: 'Emily Rodriguez',
                    participantImage: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100',
                    campName: 'Diabetes Awareness Camp',
                    rating: 4,
                    feedback: 'Very informative camp about diabetes management. The nutritionist provided excellent diet plans and the blood sugar testing was quick and accurate.',
                    date: '2025-01-05'
                },
                {
                    _id: '4',
                    participantName: 'David Wilson',
                    participantImage: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100',
                    campName: 'Mental Health Awareness',
                    rating: 5,
                    feedback: 'Life-changing experience! The counselors were empathetic and provided great coping strategies. This camp helped me understand my mental health better.',
                    date: '2025-01-03'
                },
                {
                    _id: '5',
                    participantName: 'Lisa Thompson',
                    participantImage: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100',
                    campName: 'Women\'s Health Screening',
                    rating: 4,
                    feedback: 'Comprehensive women\'s health checkup with professional staff. All tests were conducted smoothly and results were explained clearly.',
                    date: '2025-01-01'
                },
                {
                    _id: '6',
                    participantName: 'Robert Kim',
                    participantImage: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100',
                    campName: 'Child Vaccination Drive',
                    rating: 5,
                    feedback: 'Excellent vaccination program for kids. My children were comfortable throughout the process and the medical staff was great with them.',
                    date: '2024-12-28'
                }
            ];

            setFeedbacks(mockFeedbacks);
        } finally {
            setLoading(false);
        }
    };

    const renderStars = (rating) => {
        return [...Array(5)].map((_, index) => (
            <FaStar 
                key={index} 
                className={index < rating ? 'text-yellow-400' : 'text-gray-300'} 
            />
        ));
    };

    if (loading) {
        return (
            <section className="py-16 bg-white">
                <div className="container mx-auto px-4">
                    <div className="text-center mb-12">
                        <h2 className="text-4xl font-bold text-gray-800 mb-4">Participant Feedback & Ratings</h2>
                        <p className="text-gray-600 max-w-2xl mx-auto">
                            See what our participants have to say about their medical camp experiences
                        </p>
                    </div>
                    <LoadingSpinner />
                </div>
            </section>
        );
    }

    return (
        <section className="py-16 bg-white">
            <div className="container mx-auto px-4">
                <div className="text-center mb-12">
                    <h2 className="text-4xl font-bold text-gray-800 mb-4">Participant Feedback & Ratings</h2>
                    <p className="text-gray-600 max-w-2xl mx-auto">
                        See what our participants have to say about their medical camp experiences
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {feedbacks.map((feedback) => (
                        <div key={feedback._id} className="bg-gray-50 rounded-lg p-6 shadow-lg hover:shadow-xl transition-shadow duration-300">
                            <div className="flex items-center mb-4">
                                <div className="relative">
                                    {feedback.participantImage ? (
                                        <img 
                                            src={feedback.participantImage} 
                                            alt={feedback.participantName}
                                            className="w-12 h-12 rounded-full object-cover"
                                        />
                                    ) : (
                                        <div className="w-12 h-12 rounded-full bg-blue-500 flex items-center justify-center">
                                            <FaUser className="text-white" />
                                        </div>
                                    )}
                                </div>
                                <div className="ml-4">
                                    <h4 className="font-semibold text-gray-800">{feedback.participantName}</h4>
                                    <p className="text-sm text-gray-600">{feedback.campName}</p>
                                    <div className="flex items-center mt-1">
                                        {renderStars(feedback.rating)}
                                        <span className="ml-2 text-sm text-gray-600">
                                            ({feedback.rating}/5)
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="relative">
                                <FaQuoteLeft className="absolute -top-2 -left-2 text-blue-500 text-2xl opacity-50" />
                                <p className="text-gray-700 italic pl-6 leading-relaxed">
                                    "{feedback.feedback}"
                                </p>
                            </div>

                            <div className="mt-4 text-right">
                                <span className="text-sm text-gray-500">
                                    {new Date(feedback.date).toLocaleDateString('en-US', {
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric'
                                    })}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Statistics Section */}
                <div className="mt-16 bg-blue-50 rounded-lg p-8">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-center">
                        <div className="bg-white rounded-lg p-6 shadow">
                            <div className="text-3xl font-bold text-blue-600 mb-2">
                                {feedbacks.length}+
                            </div>
                            <div className="text-gray-600">Total Reviews</div>
                        </div>
                        <div className="bg-white rounded-lg p-6 shadow">
                            <div className="text-3xl font-bold text-green-600 mb-2">
                                {(feedbacks.reduce((acc, f) => acc + f.rating, 0) / feedbacks.length).toFixed(1)}
                            </div>
                            <div className="text-gray-600">Average Rating</div>
                        </div>
                        <div className="bg-white rounded-lg p-6 shadow">
                            <div className="text-3xl font-bold text-purple-600 mb-2">
                                {feedbacks.filter(f => f.rating === 5).length}
                            </div>
                            <div className="text-gray-600">5-Star Reviews</div>
                        </div>
                        <div className="bg-white rounded-lg p-6 shadow">
                            <div className="text-3xl font-bold text-orange-600 mb-2">
                                98%
                            </div>
                            <div className="text-gray-600">Satisfaction Rate</div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default FeedbackRatings;