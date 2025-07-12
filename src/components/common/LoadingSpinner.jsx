import React from 'react';

const LoadingSpinner = ({ 
  size = "lg", 
  className = "", 
  fullScreen = false,
  color = "primary",
  text = ""
}) => {
  const sizeClasses = {
    xs: "loading-xs",
    sm: "loading-sm", 
    md: "loading-md",
    lg: "loading-lg"
  };

  const colorClasses = {
    primary: "text-blue-600",
    secondary: "text-gray-600", 
    success: "text-green-600",
    danger: "text-red-600",
    warning: "text-yellow-600"
  };

  const spinnerClasses = `
    loading loading-spinner 
    ${sizeClasses[size]} 
    ${colorClasses[color]} 
    ${className}
  `.trim();

  if (fullScreen) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-white">
        <span className={spinnerClasses}></span>
        {text && (
          <p className="mt-4 text-sm text-gray-600 animate-pulse">{text}</p>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center">
      <span className={spinnerClasses}></span>
      {text && (
        <p className="mt-2 text-xs text-gray-600">{text}</p>
      )}
    </div>
  );
};

export default LoadingSpinner;
