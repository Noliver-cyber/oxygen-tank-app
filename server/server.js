const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3001;
const SECRET_KEY = 'super_secret_key_change_in_prod'; // In a real app, use env var

app.use(cors());
app.use(bodyParser.json());

// Authentication Middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.sendStatus(401);

    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) return res.sendStatus(403);
        req.user = user;
        next();
    });
};

// --- Auth Endpoints ---

// Register User
app.post('/api/auth/register', async (req, res) => {
    const { username, password, staffName } = req.body;
    if (!username || !password || !staffName) return res.status(400).json({ error: 'Missing fields' });

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        db.createUser({ username, password: hashedPassword, staffName, role: 'staff' });
        res.status(201).json({ message: 'User registered successfully' });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Login
app.post('/api/auth/login', async (req, res) => {
    const { username, password } = req.body;
    const user = db.getUser(username);

    if (!user) return res.status(400).json({ error: 'User not found' });

    try {
        if (await bcrypt.compare(password, user.password)) {
            const token = jwt.sign({ username: user.username, staffName: user.staffName }, SECRET_KEY, { expiresIn: '24h' });
            res.json({ token, staffName: user.staffName });
        } else {
            res.status(401).json({ error: 'Invalid password' });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// --- Tank Endpoints ---

// 1a. List All Tanks
app.get('/api/tanks', async (req, res) => {
    try {
        const tanks = db.getAllTanks();
        res.json(tanks);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 1. Lookup Tank
app.get('/api/tanks/:barcode', async (req, res) => {
    const { barcode } = req.params;
    try {
        const tank = db.getTank(barcode);
        if (tank) {
            res.json({ found: true, tank });
        } else {
            res.json({ found: false });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 2. Register New Tank
app.post('/api/tanks', async (req, res) => {
    const { barcode, firstName, lastName, location, expirationDate, staffName, currentLevel } = req.body;

    if (!barcode || !firstName || !lastName || !location || !expirationDate || !staffName) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    const timestamp = new Date().toISOString();
    const level = currentLevel !== undefined ? currentLevel : 100;

    try {
        db.registerTank({
            barcode, firstName, lastName, location, expirationDate, currentLevel: level, lastUpdated: timestamp
        });
        db.addLog({
            barcode, action: 'REGISTER', staffName, location, oxygenLevel: level, timestamp
        });
        res.status(201).json({ message: 'Tank registered successfully' });
    } catch (err) {
        if (err.message.includes('UNIQUE')) {
            res.status(409).json({ error: 'Tank already registered' });
        } else {
            res.status(500).json({ error: err.message });
        }
    }
});

// 3. Update Tank & Move
app.post('/api/tanks/:barcode/move', async (req, res) => {
    const { barcode } = req.params;
    const { location, currentLevel, staffName, actionType } = req.body; // Added actionType

    if (!location || currentLevel === undefined || !staffName) {
        return res.status(400).json({ error: 'Missing required fields for update' });
    }

    const timestamp = new Date().toISOString();
    const action = actionType || 'UPDATE';

    try {
        db.updateTank(barcode, { location, currentLevel, lastUpdated: timestamp });
        db.addLog({
            barcode, action, staffName, location, oxygenLevel: currentLevel, timestamp
        });
        res.json({ message: 'Tank updated successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 4. Get Tank History
app.get('/api/tanks/:barcode/history', async (req, res) => {
    const { barcode } = req.params;
    try {
        const logs = db.getLogs(barcode);
        res.json(logs);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 9. Reports Endpoints (New)
app.get('/api/reports/dashboard', async (req, res) => {
    try {
        const tanks = db.getAllTanks();
        const logs = db.getAllLogs();

        const totalTanks = tanks.length;
        const lowOxygen = tanks.filter(t => t.currentLevel <= 20).length;
        const expired = tanks.filter(t => new Date(t.expirationDate) < new Date()).length;

        const byLocation = tanks.reduce((acc, t) => {
            acc[t.location] = (acc[t.location] || 0) + 1;
            return acc;
        }, {});

        res.json({
            stats: { totalTanks, lowOxygen, expired },
            byLocation
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
