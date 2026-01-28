import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { collection, onSnapshot, query } from 'firebase/firestore';
import { db } from '../firebaseConfig'; // Import Firebase DB

function TankList() {
    const [tanks, setTanks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('');
    const [locationFilter, setLocationFilter] = useState('All');
    const navigate = useNavigate();

    useEffect(() => {
        console.log("Attempting to connect to Firebase Firestore...");

        // Real-time listener for tanks
        const q = query(collection(db, "tanks"));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            console.log("Firebase Connection Successful! Docs found:", snapshot.docs.length);
            const tankData = snapshot.docs.map(doc => ({
                ...doc.data(),
                barcode: doc.id
            }));
            setTanks(tankData);
            setLoading(false);
        }, (error) => {
            console.error("Firebase Connection Error:", error);
            if (error.code === 'permission-denied') {
                alert("Database Permission Denied. Please check Firestore Rules in Firebase Console.");
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const filteredTanks = tanks.filter(tank => {
        const matchesSearch =
            tank.barcode.toLowerCase().includes(filter.toLowerCase()) ||
            (tank.location && tank.location.toLowerCase().includes(filter.toLowerCase()));

        const matchesLocation =
            locationFilter === 'All' ||
            (locationFilter === 'Low O2' ? tank.currentLevel <= 20 : tank.location === locationFilter);

        return matchesSearch && matchesLocation;
    });

    const isExpired = (dateString) => {
        if (!dateString) return false;
        const today = new Date();
        const exp = new Date(dateString);
        return exp < today;
    };

    return (
        <div className="page-container" style={{ paddingBottom: '90px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h1 className="page-title" style={{ margin: 0 }}>Active Inventory</h1>
                <Link to="/dashboard" style={{ color: 'var(--color-accent)', textDecoration: 'none', fontWeight: 600 }}>
                    Dashboard &rarr;
                </Link>
            </div>

            <div style={{ marginBottom: '1rem' }}>
                <input
                    className="search-input"
                    placeholder="Search by barcode or location..."
                    value={filter}
                    onChange={e => setFilter(e.target.value)}
                />
            </div>

            <div className="filter-scroll">
                {['All', 'ICU', 'ED', 'General', 'Low O2', 'Storage', 'Radiology', 'OR'].map(loc => (
                    <button
                        key={loc}
                        className={`filter-pill ${locationFilter === loc ? 'active' : ''}`}
                        onClick={() => setLocationFilter(loc)}
                    >
                        {loc}
                    </button>
                ))}
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-primary-light)' }}>
                    Loading Assets from Cloud...
                </div>
            ) : (
                <div style={{ display: 'grid', gap: '8px' }}>
                    {filteredTanks.length === 0 && (
                        <div className="card" style={{ textAlign: 'center', color: '#888' }}>
                            No tanks found in database. <br />
                            <small>Scan a tank to register it.</small>
                        </div>
                    )}

                    {filteredTanks.map(tank => (
                        <div
                            key={tank.barcode}
                            className="tank-card"
                            onClick={() => navigate(`/tank/${tank.barcode}`)}
                            style={{ cursor: 'pointer' }}
                        >
                            <div className="tank-header">
                                <span className="tank-id">{tank.barcode}</span>
                                <span className={`location-badge ${tank.location?.toLowerCase().includes('icu') ? 'icu' : ''}`}>
                                    {tank.location || 'General'}
                                </span>
                            </div>

                            <div className="tank-status-row">
                                <div style={{ display: 'flex', alignItems: 'center' }}>
                                    <span className="o2-pill">{tank.currentLevel}%</span>
                                    <span style={{ color: 'var(--color-primary-light)', fontSize: '0.9rem' }}>O2 Level</span>
                                </div>
                                <span className={`status-badge ${isExpired(tank.expirationDate) ? 'expired' : 'ok'}`}>
                                    {isExpired(tank.expirationDate) ? 'EXPIRED' : 'ACTIVE'}
                                </span>
                            </div>

                            <div className="tank-footer">
                                Last updated by {tank.lastUpdatedBy || 'Unknown'}
                                {tank.lastUpdated ? ` on ${new Date(tank.lastUpdated).toLocaleDateString()}` : ''}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default TankList;
