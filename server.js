const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const { readCSVData, writeCSVData } = require('./utils/csv');
const { readExcelData, writeExcelData } = require('./utils/excel');

const app = express();
const port = process.env.PORT || 6005;

app.use(cors({
    origin: [
        "http://localhost:5173",
        "https://worklywebapp.netlify.app"
    ],
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type"]
}));
app.use(express.json());

const dataDir = path.join(__dirname, 'data');
const defaultCSVPath = path.join(dataDir, 'data.csv');

// Ensure data directory exists
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

// Ensure at least one csv file exists
(async () => {
    if (!fs.existsSync(defaultCSVPath)) {
        await writeCSVData(defaultCSVPath, []);
    }

    // GET all available files
    app.get('/api/files', (req, res) => {
        try {
            const files = fs.readdirSync(dataDir)
                .filter(file => file.endsWith('.csv') || file.endsWith('.xlsx'))
                .map(file => ({
                    name: file,
                    type: file.endsWith('.csv') ? 'csv' : 'excel'
                }));
            res.json(files);
        } catch (e) {
            res.status(500).json({ error: e.message });
        }
    });

    // GET data from a specific file
    app.get('/api/data', async (req, res) => {
        try {
            const filename = req.query.file || 'data.csv';
            const filePath = path.join(dataDir, filename);

            if (!fs.existsSync(filePath)) {
                return res.status(404).json({ error: 'File not found' });
            }

            let result;
            if (filename.endsWith('.csv')) {
                result = await readCSVData(filePath);
            } else if (filename.endsWith('.xlsx')) {
                result = await readExcelData(filePath);
            } else {
                return res.status(400).json({ error: 'Unsupported file type' });
            }

            res.json(result);
        } catch (e) {
            res.status(500).json({ error: e.message });
        }
    });

    // POST new row
    app.post('/api/data', async (req, res) => {
        try {
            const filename = req.query.file || 'data.csv';
            const filePath = path.join(dataDir, filename);
            const newData = req.body;

            if (!newData.id) {
                newData.id = Date.now().toString();
            }

            if (filename.endsWith('.csv')) {
                const { data, headers } = await readCSVData(filePath);
                data.push(newData);
                await writeCSVData(filePath, data, headers);
            } else if (filename.endsWith('.xlsx')) {
                const { data } = await readExcelData(filePath);
                data.push(newData);
                await writeExcelData(filePath, data);
            } else {
                return res.status(400).json({ error: 'Unsupported file type for writing' });
            }

            res.status(201).json(newData);
        } catch (e) {
            res.status(500).json({ error: e.message });
        }
    });

    // PUT update row
    app.put('/api/data/:id', async (req, res) => {
        try {
            const filename = req.query.file || 'data.csv';
            const filePath = path.join(dataDir, filename);
            const id = req.params.id;
            const updatedFields = req.body;

            let data, headers;
            if (filename.endsWith('.csv')) {
                const result = await readCSVData(filePath);
                data = result.data;
                headers = result.headers;
            } else if (filename.endsWith('.xlsx')) {
                const result = await readExcelData(filePath);
                data = result.data;
            } else {
                return res.status(400).json({ error: 'Unsupported file type for updating' });
            }

            const index = data.findIndex(row => {
                const rowId = row.id || row['#'] || row.Code || row.code;
                return String(rowId) === String(id);
            });

            if (index === -1) {
                return res.status(404).json({ error: 'Not found' });
            }

            data[index] = { ...data[index], ...updatedFields };

            if (filename.endsWith('.csv')) {
                await writeCSVData(filePath, data, headers);
            } else if (filename.endsWith('.xlsx')) {
                await writeExcelData(filePath, data);
            }

            res.json(data[index]);
        } catch (e) {
            res.status(500).json({ error: e.message });
        }
    });

    // DELETE row
    app.delete('/api/data/:id', async (req, res) => {
        try {
            const filename = req.query.file || 'data.csv';
            const filePath = path.join(dataDir, filename);
            const id = req.params.id;

            let data, headers;
            if (filename.endsWith('.csv')) {
                const result = await readCSVData(filePath);
                data = result.data;
                headers = result.headers;
            } else if (filename.endsWith('.xlsx')) {
                const result = await readExcelData(filePath);
                data = result.data;
            } else {
                return res.status(400).json({ error: 'Unsupported file type for deleting' });
            }

            const initialLength = data.length;
            data = data.filter(row => {
                const rowId = row.id || row['#'] || row.Code || row.code;
                return String(rowId) !== String(id);
            });

            if (data.length === initialLength) {
                return res.status(404).json({ error: 'Not found' });
            }

            if (filename.endsWith('.csv')) {
                await writeCSVData(filePath, data, headers);
            } else if (filename.endsWith('.xlsx')) {
                await writeExcelData(filePath, data);
            }

            res.status(204).send();
        } catch (e) {
            res.status(500).json({ error: e.message });
        }
    });

    const server = app.listen(port, () => {
        console.log(`✅ Server running on http://localhost:${port}`);
    });

    server.on('error', (err) => {
        if (err.code === 'EADDRINUSE') {
            console.error(`❌ Port ${port} is already in use. Close any other running server on port ${port} and try again.`);
        } else {
            console.error('Server error:', err);
        }
        process.exit(1);
    });
})();
