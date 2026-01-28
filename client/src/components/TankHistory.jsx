import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';

function TankHistory() {
    const { barcode } = useParams();
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch(`/api/tanks/${barcode}/history`)
            .then(res => res.json())
            .then(data => {
                setLogs(data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, [barcode]);

    return (
        <div className="card">
            <h2>History: {barcode}</h2>
            <Link to="/" style={{ display: 'block', marginBottom: '16px' }}>Back to Scan</Link>

            {loading && <div>Loading...</div>}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {logs.map(log => (
                    <div key={log.id} style={{ borderLeft: '4px solid var(--color-primary)', paddingLeft: '12px' }}>
                        <div style={{ fontSize: '0.9em', color: '#666' }}>
                            {new Date(log.timestamp).toLocaleString()}
                        </div>
                        <div style={{ fontWeight: 'bold' }}>
                            {log.action} - {log.staffName}
                        </div>
                        <div>
                            Loc: {log.location} | Level: {log.oxygenLevel}%
                        </div>
                    </div>
                ))}
                {logs.length === 0 && !loading && <div>No history found.</div>}
            </div>
        </div>
    );
}

export default TankHistory;
