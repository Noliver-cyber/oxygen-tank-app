import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('/api/reports/dashboard')
            .then(res => res.json())
            .then(data => {
                setStats(data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    if (loading) return <div className="page-container" style={{ textAlign: 'center', padding: '2rem' }}>Loading Dashboard...</div>;

    const { stats: mainStats, byLocation } = stats;

    return (
        <div className="page-container">
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1.5rem' }}>
                <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', color: '#fff', fontSize: '1.2rem', marginRight: '1rem' }}>
                    &larr;
                </button>
                <h1 className="page-title" style={{ margin: 0 }}>Dashboard</h1>
            </div>

            <div className="section-label">OVERVIEW</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div className="card" style={{ textAlign: 'center', padding: '1.5rem' }}>
                    <div style={{ fontSize: '2.5rem', fontWeight: 700, color: '#3b82f6' }}>{mainStats.totalTanks}</div>
                    <div style={{ color: 'var(--color-primary-light)', fontSize: '0.8rem', textTransform: 'uppercase' }}>Total Tanks</div>
                </div>
                <div className="card" style={{ textAlign: 'center', padding: '1.5rem' }}>
                    <div style={{ fontSize: '2.5rem', fontWeight: 700, color: '#ef4444' }}>{mainStats.expired}</div>
                    <div style={{ color: 'var(--color-primary-light)', fontSize: '0.8rem', textTransform: 'uppercase' }}>Expired</div>
                </div>
                <div className="card" style={{ textAlign: 'center', padding: '1.5rem', gridColumn: 'span 2' }}>
                    <div style={{ fontSize: '2.5rem', fontWeight: 700, color: '#f59e0b' }}>{mainStats.lowOxygen}</div>
                    <div style={{ color: 'var(--color-primary-light)', fontSize: '0.8rem', textTransform: 'uppercase' }}>Low Oxygen (&lt;20%)</div>
                </div>
            </div>

            <div className="section-label">BY LOCATION</div>
            <div className="card list-card">
                {Object.entries(byLocation).map(([loc, count]) => (
                    <div key={loc} className="list-item" style={{ justifyContent: 'space-between' }}>
                        <span>{loc}</span>
                        <span className="location-badge">{count} Tanks</span>
                    </div>
                ))}
                {Object.keys(byLocation).length === 0 && <div className="list-item">No tanks registered.</div>}
            </div>

            <div className="section-label">ACTIONS</div>
            <div className="card menu-item" onClick={() => window.alert('CSV Download Feature Coming Soon')}>
                <span className="menu-text">Export CSV Report</span>
                <span className="menu-arrow">{'>'}</span>
            </div>
        </div>
    );
};

export default Dashboard;
