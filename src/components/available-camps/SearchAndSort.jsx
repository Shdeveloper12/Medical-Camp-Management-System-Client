import React, { useState } from 'react';

const SearchAndSort = ({
    onSearch,
    onSort,
    onFilter,
    searchTerm,
    sortBy,
    sortOrder,
    filterLocation,
    filterSpecialty
}) => {
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    const handleSearchChange = (e) => {
        onSearch(e.target.value);
    };

    const handleSortChange = (field) => {
        const newOrder = sortBy === field && sortOrder === 'asc' ? 'desc' : 'asc';
        onSort(field, newOrder);
    };

    const handleLocationFilter = (e) => {
        onFilter(e.target.value, filterSpecialty);
    };

    const handleSpecialtyFilter = (e) => {
        onFilter(filterLocation, e.target.value);
    };

    const clearFilters = () => {
        onSearch('');
        onFilter('', '');
        onSort('name', 'asc');
    };

    const specialties = [
        'Blood Pressure Check',
        'Diabetes Screening',
        'BMI Assessment',
        'Vaccination',
        'Growth Monitoring',
        'Nutritional Assessment',
        'Bone Density Test',
        'Cognitive Screening',
        'Heart Health Check',
        'Eye Examination',
        'Dental Checkup',
        'Cancer Screening'
    ];

    const locations = [
        'Downtown Community Center',
        'Children\'s Hospital',
        'Senior Center',
        'City Health Department',
        'Community College',
        'Local Clinic',
        'Recreation Center',
        'School Auditorium'
    ];

    return (
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            {/* Search Bar */}
            <div className="mb-4">
                <div className="relative">
                    <input
                        type="text"
                        placeholder="Search camps by name, doctor, or location..."
                        value={searchTerm}
                        onChange={handleSearchChange}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 text-gray-400 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <svg 
                        className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" 
                        fill="none" 
                        stroke="currentColor" 
                        viewBox="0 0 24 24"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                </div>
            </div>

            {/* Filter and Sort Controls */}
            <div className="flex flex-wrap gap-4 items-center justify-between">
                {/* Sort Buttons */}
                <div className="flex flex-wrap gap-2">
                    <span className="text-sm font-medium text-gray-700 self-center">Sort by:</span>
                    
                    <button
                        onClick={() => handleSortChange('name')}
                        className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                            sortBy === 'name' 
                                ? 'bg-blue-600 text-white' 
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                    >
                        Name {sortBy === 'name' && (sortOrder === 'asc' ? '↑' : '↓')}
                    </button>
                    
                    <button
                        onClick={() => handleSortChange('fees')}
                        className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                            sortBy === 'fees' 
                                ? 'bg-blue-600 text-white' 
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                    >
                        Fees {sortBy === 'fees' && (sortOrder === 'asc' ? '↑' : '↓')}
                    </button>
                    
                    <button
                        onClick={() => handleSortChange('date')}
                        className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                            sortBy === 'date' 
                                ? 'bg-blue-600 text-white' 
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                    >
                        Date {sortBy === 'date' && (sortOrder === 'asc' ? '↑' : '↓')}
                    </button>
                    
                    <button
                        onClick={() => handleSortChange('participants')}
                        className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                            sortBy === 'participants' 
                                ? 'bg-blue-600 text-white' 
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                    >
                        Popularity {sortBy === 'participants' && (sortOrder === 'asc' ? '↑' : '↓')}
                    </button>
                </div>

                {/* Filter Toggle and Clear */}
                <div className="flex gap-2">
                    <button
                        onClick={() => setIsFilterOpen(!isFilterOpen)}
                        className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors flex items-center gap-2"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.707A1 1 0 013 7V4z" />
                        </svg>
                        Filters
                    </button>
                    
                    {(searchTerm || filterLocation || filterSpecialty) && (
                        <button
                            onClick={clearFilters}
                            className="px-4 py-2 bg-red-100 text-red-700 rounded-md hover:bg-red-200 transition-colors"
                        >
                            Clear All
                        </button>
                    )}
                </div>
            </div>

            {/* Advanced Filters */}
            {isFilterOpen && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Location Filter */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Filter by Location
                            </label>
                            <select
                                value={filterLocation}
                                onChange={handleLocationFilter}
                                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            >
                                <option value="">All Locations</option>
                                {locations.map((location) => (
                                    <option key={location} value={location}>
                                        {location}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Specialty Filter */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Filter by Specialty
                            </label>
                            <select
                                value={filterSpecialty}
                                onChange={handleSpecialtyFilter}
                                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            >
                                <option value="">All Specialties</option>
                                {specialties.map((specialty) => (
                                    <option key={specialty} value={specialty}>
                                        {specialty}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>
            )}

            {/* Active Filters Display */}
            {(searchTerm || filterLocation || filterSpecialty) && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                    <div className="flex flex-wrap gap-2 items-center">
                        <span className="text-sm font-medium text-gray-700">Active filters:</span>
                        
                        {searchTerm && (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                Search: {searchTerm}
                                <button
                                    onClick={() => onSearch('')}
                                    className="ml-1 inline-flex items-center justify-center w-4 h-4 rounded-full hover:bg-blue-200"
                                >
                                    ×
                                </button>
                            </span>
                        )}
                        
                        {filterLocation && (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                Location: {filterLocation}
                                <button
                                    onClick={() => onFilter('', filterSpecialty)}
                                    className="ml-1 inline-flex items-center justify-center w-4 h-4 rounded-full hover:bg-green-200"
                                >
                                    ×
                                </button>
                            </span>
                        )}
                        
                        {filterSpecialty && (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                                Specialty: {filterSpecialty}
                                <button
                                    onClick={() => onFilter(filterLocation, '')}
                                    className="ml-1 inline-flex items-center justify-center w-4 h-4 rounded-full hover:bg-purple-200"
                                >
                                    ×
                                </button>
                            </span>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default SearchAndSort;