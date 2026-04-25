const express = require('express');
const cors = require('cors');
const fs = require('fs/promises');
const path = require('path');

const app = express();
const PORT = 3000;
const DB_PATH = path.join(__dirname, 'data', 'db.json');

app.use(cors());
app.use(express.json());

// Helper to read DB
async function readDB() {
    try {
        const data = await fs.readFile(DB_PATH, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        return { history: [] };
    }
}

// Helper to write DB
async function writeDB(data) {
    await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2));
}

// GET /api/history
app.get('/api/history', async (req, res) => {
    const db = await readDB();
    res.json(db.history);
});

// POST /api/classify
app.post('/api/classify', async (req, res) => {
    const { label, confidence, timestamp } = req.body;
    
    if (!label || !confidence) {
        return res.status(400).json({ error: 'Missing classification data' });
    }

    const db = await readDB();
    const newEntry = {
        id: Date.now(),
        label,
        confidence,
        timestamp: timestamp || new Date().toISOString()
    };

    db.history.unshift(newEntry); // Add to beginning
    await writeDB(db);

    res.status(201).json(newEntry);
});

app.listen(PORT, () => {
    console.log(`Backend server running at http://localhost:${PORT}`);
});
