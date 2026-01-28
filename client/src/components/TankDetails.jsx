import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

function TankDetails() {
    const { barcode } = useParams();
    const navigate = useNavigate();
    const [tank, setTank] = useState(null);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);

    // Get logged in staff name
    const staffName = localStorage.getItem('staffName');

    useEffect(() => {
        // Fetch Tank Details
        fetch(`/api/tanks/${barcode}`)
            .then(res => res.json())
            .then(data => {
                if (data.found) {
                    setTank(data.tank);
                    // Fetch History
                    return fetch(`/api/tanks/${barcode}/history`);
                } else {
                    throw new Error('Tank not found');
                }
            })
            .then(res => res.json())
            .then(data => {
                setHistory(data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, [barcode]);

    const handleAction = async (actionType) => {
        if (!staffName) {
            alert("Error: Staff name not found. Please log in again.");
            return;
        }

        const actionLabel = actionType === 'CHECK_IN' ? 'Check In' : 'Check Out';

        try {
            const res = await fetch(`/api/tanks/${barcode}/move`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    location: tank.location,
                    currentLevel: tank.currentLevel,
                    staffName: staffName,
                    actionType: actionType
                })
            });

            if (!res.ok) throw new Error('Failed to update status');

            alert(`${staffName} completed ${actionLabel}`);

            // Refresh history
            fetch(`/api/tanks/${barcode}/history`)
                .then(res => res.json())
                .then(data => setHistory(data));

        } catch (err) {
            console.error(err);
            alert(`Error processing ${actionLabel}`);
        }
    };

    if (loading) return <div className="page-container" style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-primary-light)' }}>Loading Details...</div>;
    if (!tank) return <div className="page-container"><div className="card">Tank not found.</div></div>;

    return (
        <div style={{ padding: '16px', paddingBottom: '100px', minHeight: '100vh', background: '#0f1419', color: 'white' }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '24px', position: 'relative' }}>
                <button
                    onClick={() => navigate(-1)}
                    style={{ background: 'none', border: 'none', color: 'white', fontSize: '24px', cursor: 'pointer', padding: '0' }}
                >
                    &larr;
                </button>
                <h2 style={{ flex: 1, textAlign: 'center', margin: 0, fontSize: '18px', fontWeight: 'bold' }}>{tank.barcode}</h2>
            </div>

            {/* Info Grid */}
            <div className="card" style={{ background: '#1e2837', borderRadius: '12px', padding: '20px', marginBottom: '24px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>

                    {/* Location */}
                    <div>
                        <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>Location</div>
                        <span style={{
                            background: '#334155',
                            padding: '4px 12px',
                            borderRadius: '6px',
                            fontSize: '14px',
                            fontWeight: '600'
                        }}>
                            {tank.location}
                        </span>
                    </div>

                    {/* Oxygen Level */}
                    <div>
                        <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>Oxygen Level</div>
                        <div style={{
                            color: tank.currentLevel <= 20 ? '#ef4444' : '#10b981',
                            fontSize: '16px',
                            fontWeight: 'bold'
                        }}>
                            {tank.currentLevel}%
                        </div>
                    </div>

                    {/* Expiration Date */}
                    <div>
                        <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>Expiration Date</div>
                        <div style={{ fontSize: '14px', fontWeight: '600' }}>
                            {tank.expirationDate ? new Date(tank.expirationDate).toLocaleDateString() : 'N/A'}
                        </div>
                    </div>

                    {/* Last Updated */}
                    <div>
                        <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>Last Updated</div>
                        <div style={{ fontSize: '14px', fontWeight: '600' }}>
                            {/* Assuming we have a lastUpdated field or using registration date/log */}
                            {history.length > 0 ? new Date(history[0].timestamp).toLocaleDateString() : 'N/A'}
                        </div>
                    </div>


                </div>
                {/* Last Updated By - Full Width */}
                <div style={{ marginTop: '24px' }}>
                    <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>Last Updated By</div>
                    <div style={{ fontSize: '14px', fontWeight: '600' }}>
                        {history.length > 0 ? history[0].staffName : `${tank.firstName} ${tank.lastName}`}
                    </div>
                </div>
            </div>

            {/* History Section */}
            <div>
                <div style={{ color: '#94a3b8', fontSize: '12px', letterSpacing: '1px', marginBottom: '12px', textTransform: 'uppercase' }}>HISTORY</div>

                {history.length === 0 ? (
                    <div style={{ padding: '20px', textAlign: 'center', color: '#64748b' }}>No history found</div>
                ) : (
                    <div className="card" style={{ background: '#1e2837', borderRadius: '12px', padding: '0', overflow: 'hidden' }}>
                        {history.map((log, index) => (
                            <div key={index} style={{
                                padding: '16px 20px',
                                borderBottom: index !== history.length - 1 ? '1px solid #334155' : 'none',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px'
                            }}>
                                {/* Initials Circle */}
                                <div style={{
                                    width: '32px',
                                    height: '32px',
                                    borderRadius: '50%',
                                    background: '#10b981',
                                    color: 'white',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '12px',
                                    fontWeight: 'bold'
                                }}>
                                    {log.action.substring(0, 2).toUpperCase()}
                                </div>

                                <div style={{ flex: 1 }}>
                                    <div style={{ fontSize: '14px', fontWeight: '600', marginBottom: '2px' }}>{log.action}</div>
                                    <div style={{ fontSize: '12px', color: '#94a3b8' }}>
                                        {log.action === 'MOVE' ? `Moved to ${log.location}` : `Done`} by {log.staffName}
                                    </div>
                                </div>

                                <div style={{ fontSize: '12px', color: '#64748b' }}>
                                    {new Date(log.timestamp).toLocaleString()}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Action Bar - Fixed Bottom */}
            <div style={{
                position: 'fixed',
                bottom: '0',
                left: '0',
                right: '0',
                background: '#0f1419',
                padding: '16px',
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 1fr',
                gap: '12px',
                borderTop: '1px solid #334155',
                zIndex: 200
            }}>
                <button
                    onClick={() => handleAction('CHECK_IN')}
                    style={{
                        background: '#10b981',
                        color: 'white',
                        border: 'none',
                        padding: '12px',
                        borderRadius: '8px',
                        fontWeight: '600',
                        fontSize: '14px',
                        cursor: 'pointer'
                    }}
                >
                    Check In
                </button>
                <button
                    onClick={() => handleAction('CHECK_OUT')}
                    style={{
                        background: '#f59e0b',
                        color: 'white',
                        border: 'none',
                        padding: '12px',
                        borderRadius: '8px',
                        fontWeight: '600',
                        fontSize: '14px',
                        cursor: 'pointer'
                    }}
                >
                    Check Out
                </button>
                <button
                    onClick={() => navigate(`/move/${barcode}`, { state: { tank } })}
                    style={{
                        background: '#1d4ed8',
                        color: 'white',
                        border: 'none',
                        padding: '12px',
                        borderRadius: '8px',
                        fontWeight: '600',
                        fontSize: '14px',
                        cursor: 'pointer'
                    }}
                >
                    Move
                </button>
            </div>
        </div>
    );
}

export default TankDetails;
