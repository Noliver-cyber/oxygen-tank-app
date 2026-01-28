import React, { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate, Link } from 'react-router-dom';
import { OfflineManager } from '../utils/OfflineManager';
import { db } from '../firebaseConfig';
import { doc, getDoc, setDoc, updateDoc, collection, addDoc } from 'firebase/firestore';

function TankAction({ mode }) {
    const { barcode } = useParams();
    const locationState = useLocation().state || {};
    const navigate = useNavigate();
    const staffName = localStorage.getItem('staffName');

    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        location: 'General',
        expirationDate: '',
        currentLevel: 100
    });

    useEffect(() => {
        const fetchTank = async () => {
            if (locationState.tank) {
                setFormData(prev => ({ ...prev, ...locationState.tank }));
            } else if (mode === 'MOVE' && !locationState.offline) {
                try {
                    const docRef = doc(db, "tanks", barcode);
                    const docSnap = await getDoc(docRef);
                    if (docSnap.exists()) {
                        setFormData(prev => ({ ...prev, ...docSnap.data() }));
                    }
                } catch (err) {
                    console.error("Error fetching tank:", err);
                }
            }
        };
        fetchTank();
    }, [barcode, mode, locationState]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Construct payload
        const timestamp = new Date().toISOString();
        const tankRef = doc(db, "tanks", barcode);
        const historyRef = collection(db, "history"); // Central history or "history"

        const tankData = {
            ...formData,
            barcode,
            lastUpdated: timestamp,
            lastUpdatedBy: staffName
        };

        try {
            if (!navigator.onLine) {
                // Offline Queue (simplified)
                OfflineManager.addToQueue({ type: mode, data: tankData });
                alert('Saved Offline!');
                navigate('/');
                return;
            }

            if (mode === 'REGISTER') {
                // Create/Overwrite Tank
                await setDoc(tankRef, tankData);

                // Add History
                await addDoc(historyRef, {
                    tankId: barcode,
                    action: 'REGISTER',
                    staffName,
                    location: tankData.location,
                    oxygenLevel: tankData.currentLevel,
                    timestamp
                });

                alert(`${staffName} completed registration!`);

            } else {
                // MOVE (Update)
                await updateDoc(tankRef, {
                    location: formData.location,
                    currentLevel: formData.currentLevel,
                    lastUpdated: timestamp,
                    lastUpdatedBy: staffName
                });

                // Add History: MOVE
                await addDoc(historyRef, {
                    tankId: barcode,
                    action: 'MOVE',
                    staffName,
                    location: formData.location,
                    oxygenLevel: formData.currentLevel,
                    timestamp
                });

                // Auto Check-In Logic
                await addDoc(historyRef, {
                    tankId: barcode,
                    action: 'CHECK_IN',
                    staffName,
                    location: formData.location,
                    oxygenLevel: formData.currentLevel,
                    timestamp: new Date().toISOString() // Slightly later
                });

                alert(`${staffName} completed move and check-in!`);
            }

            navigate('/');
        } catch (err) {
            console.error(err);
            alert('Error saving: ' + err.message);
        }
    };

    if (!staffName) return <div className="card">Staff name required. <Link to="/">Go Back</Link></div>;

    const isRegister = mode === 'REGISTER';

    return (
        <div className="page-container">
            <h1 className="page-title">{isRegister ? 'Register Tank' : 'Move Tank'}</h1>

            <div className="card">
                <div style={{ marginBottom: '1rem', color: 'var(--color-primary-light)' }}>
                    Tank ID: <span style={{ color: '#fff', fontWeight: 'bold' }}>{barcode}</span>
                </div>

                <form onSubmit={handleSubmit}>
                    {isRegister ? (
                        <>
                            <div className="input-group">
                                <label>Patient First Name</label>
                                <input
                                    required
                                    className="clean-input"
                                    style={{ borderBottom: '1px solid var(--color-input-border)', padding: '10px 0' }}
                                    placeholder="Enter first name"
                                    value={formData.firstName}
                                    onChange={e => setFormData({ ...formData, firstName: e.target.value })}
                                />
                            </div>
                            <div className="input-group">
                                <label>Patient Last Name</label>
                                <input
                                    required
                                    className="clean-input"
                                    style={{ borderBottom: '1px solid var(--color-input-border)', padding: '10px 0' }}
                                    placeholder="Enter last name"
                                    value={formData.lastName}
                                    onChange={e => setFormData({ ...formData, lastName: e.target.value })}
                                />
                            </div>
                            <div className="input-group">
                                <label>Expiration Date</label>
                                <input
                                    type="date"
                                    required
                                    className="clean-input"
                                    style={{ borderBottom: '1px solid var(--color-input-border)', padding: '10px 0' }}
                                    value={formData.expirationDate}
                                    onChange={e => setFormData({ ...formData, expirationDate: e.target.value })}
                                />
                            </div>
                        </>
                    ) : (
                        <div style={{ marginBottom: '1.5rem', padding: '10px', background: 'var(--color-input-bg)', borderRadius: '8px' }}>
                            <strong>Processing for:</strong> {formData.firstName} {formData.lastName}
                        </div>
                    )}

                    <div className="input-group">
                        <label>Current Location</label>
                        <select
                            className="search-input"
                            value={formData.location}
                            onChange={e => setFormData({ ...formData, location: e.target.value })}
                        >
                            <option value="General">General Ward</option>
                            <option value="ICU">ICU</option>
                            <option value="ED">Emergency Dept</option>
                            <option value="Storage">Storage</option>
                            <option value="Radiology">Radiology</option>
                            <option value="OR">Operating Room</option>
                        </select>
                    </div>

                    <div className="input-group">
                        <label>Oxygen Level</label>
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '10px' }}>
                            {[100, 75, 50, 25, 10, 0].map(level => (
                                <button
                                    type="button"
                                    key={level}
                                    onClick={() => setFormData({ ...formData, currentLevel: level })}
                                    className={`level-btn ${formData.currentLevel === level ? 'active' : 'inactive'}`}
                                    style={{
                                        padding: '10px 15px',
                                        borderRadius: '8px',
                                        border: '1px solid var(--color-input-border)',
                                        background: formData.currentLevel === level ? 'var(--color-accent)' : 'transparent',
                                        color: '#fff',
                                        fontWeight: 600
                                    }}
                                >
                                    {level}%
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="input-group" style={{ marginTop: '2rem' }}>
                        <button type="submit" className="btn-primary" style={{ width: '100%', padding: '15px', fontSize: '1rem' }}>
                            {isRegister ? 'Register & Check In' : 'Confirm Move'}
                        </button>
                    </div>
                </form>
            </div>

            <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
                <Link to="/" style={{ color: 'var(--color-primary-light)', textDecoration: 'none' }}>Cancel</Link>
            </div>
        </div>
    );
}

export default TankAction;
