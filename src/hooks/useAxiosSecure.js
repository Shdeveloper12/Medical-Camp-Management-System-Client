import axios from 'axios';
import { useEffect } from 'react';
import useAuth from './useAuth';
import { useNavigate } from 'react-router';

const axiosSecure = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000', 
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 10000, 
});

const useAxiosSecure = () => {
    const { logOut, getTokenFromLocalStorage } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        
        const requestInterceptor = axiosSecure.interceptors.request.use(
            (config) => {
                const token = getTokenFromLocalStorage();
                if (token) {
                    config.headers.authorization = `Bearer ${token}`;
                }
                return config;
            },
            (error) => {
                return Promise.reject(error);
            }
        );

       
        const responseInterceptor = axiosSecure.interceptors.response.use(
            (response) => {
                return response;
            },
            async (error) => {
                const status = error.response?.status;
                
                if (status === 401 || status === 403) {
                    console.log('Token expired or invalid, logging out...');
                    
                    await logOut();
                    navigate('/login');
                }
                
                return Promise.reject(error);
            }
        );

        return () => {
            axiosSecure.interceptors.request.eject(requestInterceptor);
            axiosSecure.interceptors.response.eject(responseInterceptor);
        };
    }, [logOut, navigate, getTokenFromLocalStorage]);

    return axiosSecure;
};

export default useAxiosSecure;