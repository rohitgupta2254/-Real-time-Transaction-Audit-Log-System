import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Header.css';

const Header = ({ user, onLogout }) => {
    const navigate = useNavigate();

    const handleLogout = () => {
        onLogout();
        navigate('/login');
    };

    return (
        <header className="header">
            <div className="header-content">
                <div className="logo">
                    <h1>💰 Transaction System</h1>
                </div>
                
                <div className="user-info">
                    <div className="user-details">
                        <span className="user-name">{user?.full_name}</span>
                        <span className="user-email">{user?.email}</span>
                    </div>
                    
                    <button onClick={handleLogout} className="logout-button">
                        Logout
                    </button>
                </div>
            </div>
        </header>
    );
};

export default Header;