import React from "react";
import PrivateRoute from "./PrivateRoute";
import RoleRoute from "./RoleRoute";


const ProtectedRoute = ({ 
  children, 
  requireAuth = true, 
  requiredRole = null 
}) => {

  if (!requireAuth) {
    return children;
  }


  if (requiredRole) {
    return (
      <PrivateRoute>
        <RoleRoute allowedRole={requiredRole}>
          {children}
        </RoleRoute>
      </PrivateRoute>
    );
  }

  return (
    <PrivateRoute>
      {children}
    </PrivateRoute>
  );
};

export default ProtectedRoute;
