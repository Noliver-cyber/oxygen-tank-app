import React from 'react';
import { useNavigate } from 'react-router-dom';

const Settings = ({ staffName, onLogout }) => {
    const navigate = useNavigate();
    return (
        <div className="page-container">
            <h1 className="page-title">Settings</h1>

            <div className="section-label">LOGGED IN AS</div>
            <div className="card profile-card">
                <div className="profile-icon">
                    {staffName ? staffName.charAt(0).toUpperCase() : 'U'}
                </div>
                <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, color: '#fff' }}>{staffName || 'Guest'}</div>
                    <div style={{ color: 'var(--color-primary-light)', fontSize: '0.9em' }}>Staff Member</div>
                </div>
                <button className="btn-logout" onClick={onLogout}>Logout</button>
            </div>

            <div className="section-label">QUICK ACCESS</div>
            <div className="card menu-item" onClick={() => navigate('/dashboard')}>
                <span className="menu-text">Dashboard</span>
                <span className="menu-arrow">{'>'}</span>
            </div>
            <div className="card menu-item">
                <span className="menu-text">Reports & Analytics</span>
                <span className="menu-arrow">{'>'}</span>
            </div>

            <div className="section-label">HOSPITAL INFORMATION</div>
            <div className="card input-card">
                <input className="clean-input" placeholder="Hospital / Department Name" />
            </div>

            <div className="section-label">SCAN FEEDBACK</div>
            <div className="card menu-item">
                <span className="menu-text">Sound Feedback</span>
                <label className="switch">
                    <input type="checkbox" defaultChecked />
                    <span className="slider round"></span>
                </label>
            </div>
            <div className="card menu-item">
                <span className="menu-text">Haptic Feedback</span>
                <label className="switch">
                    <input type="checkbox" defaultChecked />
                    <span className="slider round"></span>
                </label>
            </div>

            <div className="section-label">ROOM LOCATIONS</div>
            <div className="card list-card">
                <div className="list-item">
                    <span className="dot"></span>
                    ICU - Intensive Care Unit
                </div>
                <div className="list-item">
                    <span className="dot"></span>
                    ED - Emergency Department
                </div>
                <div className="list-item">
                    <span className="dot"></span>
                    General - General Ward
                </div>
            </div>
        </div>
    );
};

export default Settings;
