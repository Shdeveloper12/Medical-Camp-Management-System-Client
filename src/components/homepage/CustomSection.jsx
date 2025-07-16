import React from 'react';
import { FaHeartbeat, FaUserMd, FaUsers, FaAward, FaCalendarCheck, FaHandsHelping } from 'react-icons/fa';
import { Link } from 'react-router';

const CustomSection = () => {
    const achievements = [
        {
            icon: <FaUsers className="text-4xl text-blue-500" />,
            number: "10,000+",
            label: "Lives Touched",
            description: "Participants served across all our medical camps"
        },
        {
            icon: <FaUserMd className="text-4xl text-green-500" />,
            number: "200+",
            label: "Healthcare Professionals",
            description: "Certified doctors and specialists in our network"
        },
        {
            icon: <FaCalendarCheck className="text-4xl text-purple-500" />,
            number: "500+",
            label: "Camps Organized",
            description: "Successful medical camps conducted nationwide"
        },
        {
            icon: <FaAward className="text-4xl text-orange-500" />,
            number: "95%",
            label: "Success Rate",
            description: "Participant satisfaction and positive outcomes"
        }
    ];

    const impactStories = [
        {
            title: "Early Detection Saves Lives",
            description: "Our eye examination camps have helped detect over 500 cases of glaucoma early, preventing vision loss in hundreds of participants.",
            image: "https://media.istockphoto.com/id/1445531404/photo/world-blood-donation-donor-day-and-save-life.jpg?s=612x612&w=0&k=20&c=BWWNmtNDQgd4kYClYJAEf9sH3W5gxeC46zUz0c9vfpg="
        },
        {
            title: "Community Health Transformation",
            description: "Through our diabetes awareness camps, we've helped 2,000+ participants manage their condition better, reducing complications by 40%.",
            image: "https://images.unsplash.com/photo-1576671081837-49000212a370?w=300"
        },
        {
            title: "Mental Wellness Initiative",
            description: "Our mental health camps have provided support to 1,500+ individuals, creating a positive impact on community mental wellness.",
            image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300"
        }
    ];

    return (
        <section className="py-16 bg-gradient-to-br from-blue-50 to-purple-50">
            <div className="container mx-auto px-4">
                {/* Why Choose Us Section */}
                <div className="text-center mb-16">
                    <h2 className="text-4xl font-bold text-gray-800 mb-4">Why Choose Our Medical Camps?</h2>
                    <p className="text-gray-600 max-w-3xl mx-auto text-lg">
                        We're committed to making healthcare accessible, affordable, and comprehensive for everyone in our community
                    </p>
                </div>

                {/* Features Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
                    <div className="bg-white rounded-lg p-6 shadow-lg hover:shadow-xl transition-shadow duration-300">
                        <FaHeartbeat className="text-4xl text-red-500 mb-4" />
                        <h3 className="text-xl font-semibold text-gray-700 mb-3">Expert Healthcare</h3>
                        <p className="text-gray-600">
                            Certified medical professionals providing top-quality healthcare services with years of experience
                        </p>
                    </div>

                    <div className="bg-white rounded-lg p-6 shadow-lg hover:shadow-xl transition-shadow duration-300">
                        <FaHandsHelping className="text-4xl text-blue-500 mb-4" />
                        <h3 className="text-xl font-semibold text-gray-700 mb-3">Affordable Care</h3>
                        <p className="text-gray-600">
                            Quality healthcare at affordable prices, with many free camps to ensure everyone has access to medical care
                        </p>
                    </div>

                    <div className="bg-white rounded-lg p-6 shadow-lg hover:shadow-xl transition-shadow duration-300">
                        <FaCalendarCheck className="text-4xl text-green-500 mb-4" />
                        <h3 className="text-xl font-semibold text-gray-700 mb-3">Regular Screenings</h3>
                        <p className="text-gray-600">
                            Regular health camps for preventive care and early detection of health issues in your community
                        </p>
                    </div>
                </div>

                {/* Achievements Section */}
                <div className="bg-white rounded-lg p-8 shadow-lg mb-16">
                    <h3 className="text-3xl font-bold text-center text-gray-800 mb-12">Our Impact in Numbers</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {achievements.map((achievement, index) => (
                            <div key={index} className="text-center">
                                <div className="mb-4">{achievement.icon}</div>
                                <div className="text-3xl font-bold text-gray-800 mb-2">{achievement.number}</div>
                                <div className="text-lg font-semibold text-gray-700 mb-2">{achievement.label}</div>
                                <div className="text-sm text-gray-600">{achievement.description}</div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Success Stories */}
                <div className="mb-16">
                    <h3 className="text-3xl font-bold text-center text-gray-800 mb-12">Success Stories</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {impactStories.map((story, index) => (
                            <div key={index} className="bg-white rounded-lg overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300">
                                <img 
                                    src={story.image} 
                                    alt={story.title}
                                    className="w-full h-48 object-cover"
                                />
                                <div className="p-6">
                                    <h4 className="text-xl font-semibold mb-3 text-gray-800">{story.title}</h4>
                                    <p className="text-gray-600 leading-relaxed">{story.description}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Call to Action */}
                <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-8 text-center text-white">
                    <h3 className="text-3xl font-bold mb-4">Ready to Join Our Health Community?</h3>
                    <p className="text-xl mb-6 text-blue-100">
                        Take the first step towards better health. Browse our available camps and register today!
                    </p>
                    <div className="space-y-4 md:space-y-0 md:space-x-4 md:flex md:justify-center">
                        <Link 
                            to="/availablecamp"
                            className="bg-white text-blue-600 hover:bg-gray-100 py-3 px-8 rounded-lg text-lg font-semibold transition-colors duration-200 inline-block"
                        >
                            Browse Camps
                        </Link>
                        <Link 
                            to="/register"
                            className="bg-transparent border-2 border-white text-white hover:bg-white hover:text-blue-600 py-3 px-8 rounded-lg text-lg font-semibold transition-colors duration-200 inline-block"
                        >
                            Register Now
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default CustomSection;