import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";

import { createBrowserRouter, RouterProvider } from "react-router";
import AuthProvider from "./contexts/AuthProvider.jsx";
import { ToastContainer } from "react-toastify";
import MainRoutes from "./routes/MainRoutes.jsx";
import NotFound from "./components/common/NotFound.jsx";
import HomePage from "./pages/HomePage.jsx";
import AvailableCampsPage from "./pages/AvailableCampsPage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import LoginForm from "./components/auth/LoginForm.jsx";
import RegisterForm from "./components/auth/RegisterForm.jsx";
import AuthLayout from "./components/auth/AuthLayout.jsx";
import DashboardLayout from "./components/dashboard/DashboardLayout.jsx";
import OrganizerProfile from "./components/dashboard/organizer/OrganizerProfile.jsx";
import AddCampForm from "./components/dashboard/organizer/AddCampForm.jsx";
import ManageCampsTable from "./components/dashboard/organizer/ManageCampsTable.jsx";
import ManageRegisterCamps from "./components/dashboard/organizer/ManageRegisterCamps.jsx";
import ParticipantProfile from "./components/dashboard/participant/ParticipantProfile.jsx";
import ParticipantAnalytics from "./components/dashboard/participant/ParticipantAnalytics.jsx";
import RegisteredCampsTable from "./components/dashboard/participant/RegisteredCampsTable.jsx";
import PaymentHistoryTable from "./components/dashboard/participant/PaymentHistoryTable.jsx";

const router = createBrowserRouter([
  {
  
    path: "/",
    errorElement: <NotFound></NotFound>,
    element: <MainRoutes></MainRoutes>,
    children: [
      {
        path: "/",
        element: <HomePage></HomePage>,
      },
    
      {
        path: "/availablecamp",
        element: <AvailableCampsPage></AvailableCampsPage>,
      },
    ],
  },
  {
    path: '/',
    element: <AuthLayout></AuthLayout>,
    children: [
      {
        path: '/login',
        element: <LoginForm></LoginForm>
      },
      {
        path: '/register',
        element: <RegisterForm></RegisterForm>
      }
    ]
  },
  {
    path: '/dashboard',
    element: <DashboardLayout></DashboardLayout>,
    children: [
      {
        index: true,
        element: <DashboardPage></DashboardPage>
      },
      // Organizer Routes
      {
        path: 'organizer/profile',
        element: <OrganizerProfile></OrganizerProfile>
      },
      {
        path: 'organizer/add-camp',
        element: <AddCampForm></AddCampForm>
      },
      {
        path: 'organizer/manage-camps',
        element: <ManageCampsTable></ManageCampsTable>
      },
      {
        path: 'organizer/manage-registered-camps',
        element: <ManageRegisterCamps></ManageRegisterCamps>
      },
      // Participant Routes
      {
        path: 'participant/profile',
        element: <ParticipantProfile></ParticipantProfile>
      },
      {
        path: 'participant/analytics',
        element: <ParticipantAnalytics></ParticipantAnalytics>
      },
      {
        path: 'participant/registered-camps',
        element: <RegisteredCampsTable></RegisteredCampsTable>
      },
      {
        path: 'participant/payment-history',
        element: <PaymentHistoryTable></PaymentHistoryTable>
      }
    ]
  }
]);
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ToastContainer position="top-center" />
    <div className="font-open-sans max-w-7xl mx-auto">
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </div>
  </StrictMode>
);
