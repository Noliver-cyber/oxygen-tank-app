import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const BottomNav = () => {
    const navigate = useNavigate();
    const location = useLocation();

    return (
        <div className="bottom-nav">
            <button
                className={`nav-item ${location.pathname === '/tanks' ? 'active' : ''}`}
                onClick={() => navigate('/tanks')}
            >
                <div className="nav-label">INV</div>
                <div className="nav-text">Inventory</div>
            </button>
            <button
                className={`nav-item ${location.pathname === '/' ? 'active' : ''}`}
                onClick={() => navigate('/')}
            >
                <div className="nav-label">SCAN</div>
                <div className="nav-text">Scan</div>
            </button>
            <button
                className={`nav-item ${location.pathname === '/settings' ? 'active' : ''}`}
                onClick={() => navigate('/settings')}
            >
                <div className="nav-label">SET</div>
                <div className="nav-text">Settings</div>
            </button>
        </div>
    );
};

export default BottomNav;
