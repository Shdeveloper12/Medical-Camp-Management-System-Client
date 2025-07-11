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
      {
        path: "/dashboard",
        element: <DashboardPage></DashboardPage>,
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
