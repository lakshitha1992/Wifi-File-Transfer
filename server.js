const express = require('express');
const multer = require('multer');
const cors = require('cors');
const ip = require('ip');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Setup uploads directory
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir);
}

// Multer storage config
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
        cb(null, file.originalname);
    }
});

const upload = multer({ storage });

// API routes
app.post('/api/upload', upload.array('files'), (req, res) => {
    if (!req.files || req.files.length === 0) {
        return res.status(400).send('No files uploaded.');
    }
    const uploadedFiles = req.files.map(file => file.originalname);
    res.json({ message: 'Files uploaded successfully', files: uploadedFiles });
});

app.get('/api/files', (req, res) => {
    fs.readdir(uploadsDir, (err, files) => {
        if (err) {
            return res.status(500).json({ message: 'Unable to scan directory' });
        }
        
        const fileList = files.map(file => {
            const stats = fs.statSync(path.join(uploadsDir, file));
            return {
                name: file,
                size: stats.size,
                createdAt: stats.birthtime
            };
        });
        
        res.json(fileList);
    });
});

app.get('/api/download/:filename', (req, res) => {
    const filePath = path.join(uploadsDir, req.params.filename);
    if (fs.existsSync(filePath)) {
        res.download(filePath);
    } else {
        res.status(404).send('File not found');
    }
});

app.delete('/api/files/:filename', (req, res) => {
    const filePath = path.join(uploadsDir, req.params.filename);
    if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        res.json({ message: 'File deleted successfully' });
    } else {
        res.status(404).send('File not found');
    }
});

app.get('/api/info', (req, res) => {
    const localIp = ip.address();
    res.json({ ip: localIp, port: PORT });
});

// Serve frontend in production
app.use(express.static(path.join(__dirname, 'client/dist')));

app.listen(PORT, '0.0.0.0', () => {
    const localIp = ip.address();
    console.log(`Server is running on:`);
    console.log(`- Local: http://localhost:${PORT}`);
    console.log(`- Network: http://${localIp}:${PORT}`);
});
