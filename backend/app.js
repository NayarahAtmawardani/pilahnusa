const express = require('express');
const cors = require('cors');
const wasteController = require('./controllers/wasteController');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Routes
app.get('/api/history', wasteController.getHistory);
app.post('/api/history', wasteController.saveHistory);

app.listen(PORT, () => {
    console.log(`PilahNusa AI Backend running at http://localhost:${PORT}`);
});
