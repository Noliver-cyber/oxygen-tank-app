const fs = require('fs');
const path = require('path');

const DB_FILE = path.resolve(__dirname, 'oxygen_system_data.json');

// Initialize DB file if not exists
if (!fs.existsSync(DB_FILE)) {
    const initialData = {
        tanks: [],
        logs: [],
        users: []
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2));
    console.log('Initialized JSON database.');
}

function readDB() {
    try {
        const data = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
        // Ensure users array exists (migration)
        if (!data.users) {
            data.users = [];
            writeDB(data);
        }
        return data;
    } catch (err) {
        console.error('Error reading/parsing DB:', err);
        return { tanks: [], logs: [], users: [] };
    }
}

function writeDB(data) {
    try {
        fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
    } catch (err) {
        console.error('Error writing DB:', err);
        throw new Error('Database write error');
    }
}

const db = {
    // Tank Methods
    getTank: (barcode) => {
        const data = readDB();
        return data.tanks.find(t => t.barcode === barcode);
    },

    registerTank: (tankData) => {
        const data = readDB();
        if (data.tanks.find(t => t.barcode === tankData.barcode)) {
            throw new Error('UNIQUE constraint failed');
        }
        data.tanks.push(tankData);
        writeDB(data);
    },

    updateTank: (barcode, updates) => { // location, currentLevel, lastUpdated
        const data = readDB();
        const index = data.tanks.findIndex(t => t.barcode === barcode);
        if (index === -1) throw new Error('Tank not found');

        data.tanks[index] = { ...data.tanks[index], ...updates };
        writeDB(data);
    },

    getAllTanks: () => {
        return readDB().tanks;
    },

    // Log Methods
    addLog: (logData) => { // { barcode, action, staffName, location, oxygenLevel, timestamp }
        const data = readDB();
        const log = { ...logData, id: data.logs.length + 1 };
        data.logs.push(log);
        writeDB(data);
    },

    getLogs: (barcode) => {
        const data = readDB();
        return data.logs
            .filter(l => l.barcode === barcode)
            .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    },

    getAllLogs: () => {
        const data = readDB();
        return data.logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    },

    // User Methods
    createUser: (user) => { // { username, passwordHash, staffName, role }
        const data = readDB();
        // Double check users array exists
        if (!data.users) data.users = [];

        if (data.users.find(u => u.username === user.username)) {
            throw new Error('Username already exists');
        }
        data.users.push(user);
        writeDB(data);
    },

    getUser: (username) => {
        const data = readDB();
        if (!data.users) return null;
        return data.users.find(u => u.username === username);
    }
};

module.exports = db;
