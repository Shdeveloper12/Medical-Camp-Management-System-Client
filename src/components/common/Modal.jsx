import React, { useEffect } from 'react';

const Modal = ({ 
    isOpen, 
    onClose, 
    title, 
    children, 
    size = 'md',
    showCloseButton = true,
    closeOnBackdropClick = true,
    className = ''
}) => {
    // Close on escape key
    useEffect(() => {
        const handleEscape = (e) => {
            if (e.key === 'Escape' && isOpen) {
                onClose();
            }
        };

        if (isOpen) {
            document.addEventListener('keydown', handleEscape);
            document.body.style.overflow = 'hidden';
        }

        return () => {
            document.removeEventListener('keydown', handleEscape);
            document.body.style.overflow = 'unset';
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const sizeClasses = {
        sm: 'max-w-md',
        md: 'max-w-lg',
        lg: 'max-w-2xl',
        xl: 'max-w-4xl',
        full: 'max-w-full mx-4'
    };

    const handleBackdropClick = (e) => {
        if (closeOnBackdropClick && e.target === e.currentTarget) {
            onClose();
        }
    };

    return (
        <div 
            className="fixed inset-0 z-50 overflow-y-auto"
            aria-labelledby="modal-title"
            role="dialog"
            aria-modal="true"
        >
            {/* Backdrop */}
            <div 
                className="flex items-center justify-center min-h-screen px-4 pt-4  pb-20 text-center sm:block sm:p-0"
                onClick={handleBackdropClick}
            >
                {/* Background overlay */}
                <div 
                    className="fixed inset-0 bg-black bg-opacity-150 transition-opacity"
                    aria-hidden="true"
                />

                {/* This element is to trick the browser into centering the modal contents */}
                <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

                {/* Modal */}
                <div
                    className={`
                        relative inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl 
                        transform transition-all sm:my-8 sm:align-middle w-full
                        ${sizeClasses[size]}
                        ${className}
                    `}
                >
                    {/* Header */}
                    {(title || showCloseButton) && (
                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
                            {title && (
                                <h3 
                                    className="text-lg font-medium text-gray-900"
                                    id="modal-title"
                                >
                                    {title}
                                </h3>
                            )}
                            
                            {showCloseButton && (
                                <button
                                    onClick={onClose}
                                    className="rounded-md text-gray-400 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    aria-label="Close modal"
                                >
                                    <svg 
                                        className="w-6 h-6" 
                                        fill="none" 
                                        stroke="currentColor" 
                                        viewBox="0 0 24 24"
                                    >
                                        <path 
                                            strokeLinecap="round" 
                                            strokeLinejoin="round" 
                                            strokeWidth="2" 
                                            d="M6 18L18 6M6 6l12 12" 
                                        />
                                    </svg>
                                </button>
                            )}
                        </div>
                    )}

                    {/* Content */}
                    {children}
                </div>
            </div>
        </div>
    );
};

export default Modal;