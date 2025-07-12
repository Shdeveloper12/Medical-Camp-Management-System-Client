
import React from "react";
import { Navigate, useLocation } from "react-router";
import useAuth from "../hooks/useAuth";
;
import LoadingSpinner from "../components/common/LoadingSpinner"

const RoleRoute = ({ allowedRole, children, redirectTo = "/" }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <LoadingSpinner />;

 
  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }


  const userRole = user?.role || (user?.displayName === "Organizer" ? "organizer" : "participant");

  
  const hasRequiredRole = Array.isArray(allowedRole) 
    ? allowedRole.includes(userRole)
    : userRole === allowedRole;

  if (hasRequiredRole) {
    return children;
  }


  return <Navigate to={redirectTo} state={{ from: location.pathname }} replace />;
};

export default RoleRoute;
