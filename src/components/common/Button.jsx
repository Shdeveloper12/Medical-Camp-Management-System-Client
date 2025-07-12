import React from "react";
import LoadingSpinner from "./LoadingSpinner";

const Button = ({ 
  children, 
  variant = "primary", 
  size = "md", 
  disabled = false,
  loading = false,
  type = "button",
  onClick,
  className = "",
  icon,
  iconPosition = "left",
  fullWidth = false,
  ...props 
}) => {
  const baseStyles = "inline-flex items-center justify-center font-medium rounded-lg border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:cursor-not-allowed";
  
  const variants = {
    primary: "bg-blue-600 text-white border-blue-600 hover:bg-blue-700 hover:border-blue-700 focus:ring-blue-500 disabled:bg-blue-300 disabled:border-blue-300",
    secondary: "bg-gray-600 text-white border-gray-600 hover:bg-gray-700 hover:border-gray-700 focus:ring-gray-500 disabled:bg-gray-300 disabled:border-gray-300",
    outline: "bg-transparent text-blue-600 border-blue-600 hover:bg-blue-50 hover:text-blue-700 focus:ring-blue-500 disabled:text-blue-300 disabled:border-blue-300",
    ghost: "bg-transparent text-gray-600 border-transparent hover:bg-gray-100 hover:text-gray-900 focus:ring-gray-500 disabled:text-gray-300",
    danger: "bg-red-600 text-white border-red-600 hover:bg-red-700 hover:border-red-700 focus:ring-red-500 disabled:bg-red-300 disabled:border-red-300",
    success: "bg-green-600 text-white border-green-600 hover:bg-green-700 hover:border-green-700 focus:ring-green-500 disabled:bg-green-300 disabled:border-green-300",
    warning: "bg-yellow-600 text-white border-yellow-600 hover:bg-yellow-700 hover:border-yellow-700 focus:ring-yellow-500 disabled:bg-yellow-300 disabled:border-yellow-300"
  };

  const sizes = {
    xs: "px-2 py-1 text-xs",
    sm: "px-3 py-1.5 text-sm",
    md: "px-4 py-2 text-sm",
    lg: "px-6 py-3 text-base",
    xl: "px-8 py-4 text-lg"
  };

  const isDisabled = disabled || loading;

  const buttonClasses = `
    ${baseStyles}
    ${variants[variant]}
    ${sizes[size]}
    ${fullWidth ? "w-full" : ""}
    ${className}
  `.trim();

  const renderIcon = (position) => {
    if (!icon || iconPosition !== position) return null;
    
    return (
      <span className={position === "left" ? "mr-2" : "ml-2"}>
        {icon}
      </span>
    );
  };

  const renderContent = () => {
    if (loading) {
      return (
        <>
          <LoadingSpinner size="sm" className="mr-2" />
          {children}
        </>
      );
    }

    return (
      <>
        {renderIcon("left")}
        {children}
        {renderIcon("right")}
      </>
    );
  };

  return (
    <button
      type={type}
      className={buttonClasses}
      disabled={isDisabled}
      onClick={onClick}
      {...props}
    >
      {renderContent()}
    </button>
  );
};

export default Button;