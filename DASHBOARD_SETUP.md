# Dashboard Setup Guide

## Overview
The dashboard system for the Medical Camp Management System has been successfully configured with role-based access control and comprehensive functionality.

## Dashboard Structure

### 1. **DashboardLayout** (`/components/dashboard/DashboardLayout.jsx`)
- Main layout wrapper for all dashboard pages
- Includes Sidebar and TopBar components
- Uses React Router's `<Outlet>` for nested routing

### 2. **DashboardPage** (`/pages/DashboardPage.jsx`)
- Main dashboard landing page
- Role-based content (Organizer vs Participant)
- Statistics cards and quick actions
- Recent activity/camps display

### 3. **Sidebar** (`/components/common/SideBar.jsx`)
- Navigation menu for dashboard
- Role-based navigation links
- Responsive design (hidden on mobile)

### 4. **TopBar** (`/components/common/TopBar.jsx`)
- User information and logout functionality
- User avatar display
- Welcome message

## Role-Based Features

### **Organizer Dashboard**
- **Statistics Cards:**
  - Total Camps
  - Active Camps
  - Total Participants
  - Revenue
- **Recent Camps Table:**
  - Camp name, date, participants, status
- **Quick Actions:**
  - Add New Camp
  - Manage Camps
  - View Registrations

### **Participant Dashboard**
- **Statistics Cards:**
  - Registered Camps
  - Completed Camps
  - Upcoming Camps
  - Total Spent
- **Recent Activity:**
  - Registration history
  - Payment records
  - Camp completions
- **Quick Actions:**
  - Browse Camps
  - My Profile
  - Payment History

## Navigation Structure

```
/dashboard
├── / (Main Dashboard - Role-based content)
├── /organizer/
│   ├── /profile
│   ├── /add-camp
│   ├── /manage-camps
│   └── /manage-registered-camps
└── /participant/
    ├── /profile
    ├── /analytics
    ├── /registered-camps
    └── /payment-history
```

## Protected Routes
All dashboard routes are protected with:
1. **PrivateRoute** - Requires authentication
2. **RoleRoute** - Requires specific role (organizer/participant)

## Data Integration
Currently using mock data. To integrate with real API:

1. Replace mock data in `fetchDashboardData()` function
2. Update API endpoints in the useEffect
3. Add error handling for API calls
4. Implement real-time data updates

## Styling
- Uses Tailwind CSS for styling
- Responsive design principles
- Consistent color scheme
- Hover effects and transitions

## Icons
Using React Icons (Font Awesome):
- Dashboard navigation icons
- Statistics card icons
- Action button icons

## Future Enhancements
1. Real-time notifications
2. Charts and graphs for analytics
3. Mobile sidebar toggle
4. Dark mode support
5. Export functionality for reports
