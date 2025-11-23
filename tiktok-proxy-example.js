// Exemplo de Backend Proxy para TikTok API
// Este é um exemplo usando Node.js/Express
// Você precisará instalar: npm install express node-fetch dotenv

require('dotenv').config();
const express = require('express');
const fetch = require('node-fetch');
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static('public')); // Serve seus arquivos HTML estáticos

// CORS - Permite que seu site faça requisições
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*'); // Em produção, substitua * pelo seu domínio
  res.header('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  next();
});

// Endpoint para buscar vídeos do TikTok
app.post('/api/tiktok/videos', async (req, res) => {
  try {
    const accessToken = process.env.TIKTOK_ACCESS_TOKEN;
    
    if (!accessToken) {
      return res.status(500).json({ 
        error: 'TikTok access token not configured' 
      });
    }

    const maxCount = req.body.max_count || 12;
    
    const response = await fetch(
      'https://open.tiktokapis.com/v2/video/list/?fields=cover_image_url,id,title',
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          max_count: maxCount
        })
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      console.error('TikTok API Error:', errorData);
      return res.status(response.status).json(errorData);
    }

    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error('Proxy Error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: error.message 
    });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`TikTok Proxy Server running on port ${PORT}`);
  console.log(`API endpoint: http://localhost:${PORT}/api/tiktok/videos`);
});

