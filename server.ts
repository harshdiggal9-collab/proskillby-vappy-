import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT || 3000);
const ALLOWED_ORIGIN = process.env.CORS_ORIGIN || '*';

app.use(express.json({ limit: '50mb' }));
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', ALLOWED_ORIGIN);
  res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
});

// Simple data store
const DATA_FILE = path.join(__dirname, 'data.json');

const defaultData = {
  portfolio: [
    {
      id: "1",
      title: "Neon Cyberpunk Visuals",
      category: "Motion Graphics",
      thumbnail: "https://images.unsplash.com/photo-1555680202-c86f0e12f086?auto=format&fit=crop&q=80&w=800",
      type: "video",
      images: [],
      youtubeLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      featured: true
    },
    {
      id: "2",
      title: "Agency Brand Identity",
      category: "Logo Design",
      thumbnail: "https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&q=80&w=800",
      type: "image",
      images: [
        "https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&q=80&w=800"
      ],
      youtubeLink: "",
      featured: true
    },
    {
      id: "3",
      title: "Fintech App UI/UX Edit",
      category: "UI/UX Design",
      thumbnail: "https://images.unsplash.com/photo-1607519114002-86105db02cb8?auto=format&fit=crop&q=80&w=800",
      type: "image",
      images: [
        "https://images.unsplash.com/photo-1607519114002-86105db02cb8?auto=format&fit=crop&q=80&w=800"
      ],
      youtubeLink: "",
      featured: false
    }
  ],
  clients: []
};

// Initialize data file if it doesn't exist or is empty
if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(defaultData, null, 2));
} else {
  try {
    const existing = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
    if (!existing.portfolio || !Array.isArray(existing.portfolio) || existing.portfolio.length === 0) {
      existing.portfolio = defaultData.portfolio;
    }
    if (!existing.clients || !Array.isArray(existing.clients)) {
      existing.clients = [];
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify({ ...defaultData, ...existing }, null, 2));
  } catch (e) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(defaultData, null, 2));
  }
}

const getData = () => JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
const saveData = (data: any) => fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));

// API Routes
const apiRouter = express.Router();

apiRouter.get('/portfolio', (req, res) => {
  const data = getData();
  res.json(data.portfolio);
});

apiRouter.post('/portfolio', (req, res) => {
  const data = getData();
  const newItem = { id: Date.now().toString(), ...req.body };
  data.portfolio.push(newItem);
  saveData(data);
  res.json(newItem);
});

apiRouter.put('/portfolio/:id', (req, res) => {
  const data = getData();
  const index = data.portfolio.findIndex((item: any) => item.id === req.params.id);
  if (index !== -1) {
    data.portfolio[index] = { ...data.portfolio[index], ...req.body };
    saveData(data);
    res.json(data.portfolio[index]);
  } else {
    res.status(404).json({ error: 'Not found' });
  }
});

apiRouter.delete('/portfolio/:id', (req, res) => {
  const data = getData();
  data.portfolio = data.portfolio.filter((item: any) => item.id !== req.params.id);
  saveData(data);
  res.json({ success: true });
});

apiRouter.get('/clients', (req, res) => {
  const data = getData();
  res.json(data.clients);
});

apiRouter.post('/clients', (req, res) => {
  const data = getData();
  const newClient = { id: Date.now().toString(), ...req.body };
  data.clients.push(newClient);
  saveData(data);
  res.json(newClient);
});

apiRouter.put('/clients/:id', (req, res) => {
  const data = getData();
  const index = data.clients.findIndex((client: any) => client.id === req.params.id);
  if (index !== -1) {
    data.clients[index] = { ...data.clients[index], ...req.body };
    saveData(data);
    res.json(data.clients[index]);
  } else {
    res.status(404).json({ error: 'Not found' });
  }
});

apiRouter.delete('/clients/:id', (req, res) => {
  const data = getData();
  data.clients = data.clients.filter((client: any) => client.id !== req.params.id);
  saveData(data);
  res.json({ success: true });
});

// Admin Auth mock
apiRouter.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (username === 'harsh' && password === 'harsh123') {
    res.json({ token: 'mock-admin-token' });
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

app.use('/api', apiRouter);

// Set up Vite or static serving
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
