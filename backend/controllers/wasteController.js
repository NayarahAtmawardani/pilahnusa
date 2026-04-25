const fs = require('fs/promises');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'data', 'history.json');

// Ensure database file exists
const initDB = async () => {
    try {
        await fs.access(DB_PATH);
    } catch (error) {
        const initialData = { history: [] };
        await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
        await fs.writeFile(DB_PATH, JSON.stringify(initialData, null, 2));
    }
};

initDB();

// Controller logic
exports.getHistory = async (req, res) => {
    try {
        const data = await fs.readFile(DB_PATH, 'utf8');
        const db = JSON.parse(data);
        res.json(db.history);
    } catch (error) {
        console.error('Error reading history:', error);
        res.status(500).json({ error: 'Failed to fetch history' });
    }
};

exports.saveHistory = async (req, res) => {
    try {
        const { label, confidence, timestamp } = req.body;
        
        if (!label || !confidence) {
            return res.status(400).json({ error: 'Label and confidence are required' });
        }

        const data = await fs.readFile(DB_PATH, 'utf8');
        const db = JSON.parse(data);
        
        const newEntry = {
            id: Date.now(),
            label,
            confidence,
            timestamp: timestamp || new Date().toISOString()
        };

        db.history.unshift(newEntry);
        await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2));
        
        res.status(201).json(newEntry);
    } catch (error) {
        console.error('Error saving history:', error);
        res.status(500).json({ error: 'Failed to save history' });
    }
};
