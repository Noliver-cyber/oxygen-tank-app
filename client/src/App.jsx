import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import Scanner from './components/Scanner';
import TankAction from './components/TankAction';
import TankHistory from './components/TankHistory';
import TankList from './components/TankList';
import TankDetails from './components/TankDetails';
import Login from './components/Login';
import BottomNav from './components/BottomNav';
import Settings from './components/Settings';
import Dashboard from './components/Dashboard'; // Import Dashboard
import { OfflineManager } from './utils/OfflineManager';

const PageLoading = () => (
    <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-primary-light)' }}>
        Loading...
    </div>
);

import { doc, getDoc } from 'firebase/firestore';
import { db } from './firebaseConfig';

function Home({ staffName }) {
    const navigate = useNavigate();
    const [isProcessing, setIsProcessing] = useState(false);

    const handleScan = async (barcode) => {
        setIsProcessing(true);
        // Haptic feedback if available
        if (navigator.vibrate) navigator.vibrate(200);

        try {
            // Check Firestore
            const docRef = doc(db, "tanks", barcode);
            const docSnap = await getDoc(docRef);

            setIsProcessing(false);

            if (docSnap.exists()) {
                navigate(`/tank/${barcode}`, { state: { tank: docSnap.data() } });
            } else {
                navigate(`/register/${barcode}`);
            }
        } catch (err) {
            console.error(err);
            setIsProcessing(false);
            // If error (e.g. offline), default to register or handle gracefully
            navigate(`/register/${barcode}`);
        }
    };

    return (
        <div className="page-container" style={{ paddingBottom: '90px' }}>
            <div className="card">
                <div style={{ marginBottom: '1rem' }}>
                    <h2 style={{ margin: 0 }}>Scan Asset</h2>
                    <p style={{ color: 'var(--color-primary-light)', margin: 0 }}>Welcome, {staffName}</p>
                    <p style={{ color: 'var(--color-primary-light)', margin: 0, fontSize: '0.9em' }}>Align code within the frame</p>
                </div>
                {isProcessing ? (
                    <div style={{ textAlign: 'center', padding: '2rem' }}>
                        <div className="status-pill bg-good">Processing Scan...</div>
                    </div>
                ) : (
                    <Scanner onScan={handleScan} />
                )}
            </div>
        </div>
    );
}

function Layout({ children }) {
    return (
        <div style={{ minHeight: '100vh', background: 'var(--color-bg)' }}>
            <main style={{ padding: '16px' }}>
                {children}
            </main>
            <BottomNav />
        </div>
    );
}

function AppContent() {
    const [staffName, setStaffName] = useState(localStorage.getItem('staffName') || '');
    const [token, setToken] = useState(localStorage.getItem('authToken') || '');

    const handleLogin = (name, authToken) => {
        localStorage.setItem('staffName', name);
        localStorage.setItem('authToken', authToken);
        setStaffName(name);
        setToken(authToken);
    };

    const handleLogout = () => {
        localStorage.removeItem('staffName');
        localStorage.removeItem('authToken');
        setStaffName('');
        setToken('');
    };

    if (!staffName || !token) {
        return <Login onLogin={handleLogin} />;
    }

    return (
        <Layout>
            <Routes>
                <Route path="/" element={<Home staffName={staffName} />} />
                <Route path="/tanks" element={<TankList />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/settings" element={<Settings staffName={staffName} onLogout={handleLogout} />} />
                <Route path="/register/:barcode" element={<TankAction mode="REGISTER" />} />
                <Route path="/tank/:barcode" element={<TankDetails />} />
                <Route path="/move/:barcode" element={<TankAction mode="MOVE" />} />
                <Route path="*" element={<Navigate to="/" />} />
            </Routes>
        </Layout>
    );
}

function App() {
    return (
        <Router>
            <AppContent />
        </Router>
    );
}

export default App;
