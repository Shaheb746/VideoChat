import { createContext, useState, useContext } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { NotificationContext } from './NotificationContext';
import React from 'react';
import server from '../../environment.js';

export const AuthContext = createContext(null);

const client = axios.create({
  baseURL: `${server}/api/users`, 
  withCredentials: true,
});


export const AuthProvider = ({ children }) => {
    
    let initialUser = null;
    
    if (typeof window !== "undefined") {
        const storedUser = localStorage.getItem('user');
        // console.log("storedUser : ", storedUser);
        
        if (storedUser && storedUser !== "undefined") {
            try {
                initialUser = JSON.parse(storedUser);
            } catch (error) {
                console.log("Invalid user data in localStorage");
                localStorage.removeItem('user');
            }
        }
    }

    const [userData, setUserData] = useState(initialUser);
    const router = useNavigate();
    const { show } = useContext(NotificationContext);

    const handleRegister = async (name, username, password) => {
        try {
            const response = await client.post('/register', {
                name: name,
                username: username,
                password: password
            });
            // console.log("Registration response:", response);

            if (response.status === 201) {
                // After register, redirect user to the login page (auth)
                // Authentication component will default to login tab.
                show('Registration successful — please log in', 'success');
                router('/auth', { state: { tab: 'login' } });
                return response.data.user;
            }

        } catch (error) {
            throw error;
        }
    };

    const handleLogin = async (username, password) => {
        try {
            // login expects username + password
            const request = await client.post('/login', {  
                username: username,
                password: password
            });

            if (request.status === 200) {
                localStorage.setItem('token', request.data.token);
                localStorage.setItem('user', JSON.stringify(request.data.user));
                // set default authorization header for subsequent requests
                client.defaults.headers.common.Authorization = `Bearer ${request.data.token}`;
                setUserData(request.data.user);
                router('/home');
                show(`Welcome ${request.data.user.name}. You are on the home page.`, 'success');
                return request.data;
            }

        } catch (error) {
            console.log("Login error:", error);
            show('Invalid username or password.', 'error');
            throw error;
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        delete client.defaults.headers.common.Authorization;
        setUserData(null);
        show('You have been logged out.', 'info');
        router('/');
    };


    const value = {
        userData,
        setUserData,
        handleRegister,
        handleLogin,
        handleLogout
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};
