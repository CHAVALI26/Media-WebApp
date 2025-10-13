const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { initPinecone, getEmbedding } = require('./vectorStore');

const app = express();
app.use(cors());
app.use(express.json());

let index;

// Initialize Pinecone index before handling requests
initPinecone().then((pineconeIndex) => {
  index = pineconeIndex;
  console.log('Pinecone index initialized');
});

// Store a chatbot response
app.post('/api/store', async (req, res) => {
  try {
    const { id, text } = req.body;
    const embedding = await getEmbedding(text);
    await index.upsert([
      {
        id,
        values: embedding,
        metadata: { text },
      },
    ]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Query for the most similar response
app.post('/api/query', async (req, res) => {
  try {
    const { text } = req.body;
    const embedding = await getEmbedding(text);
    const result = await index.query({
      vector: embedding,
      topK: 1,
      includeMetadata: true,
    });
    const bestMatch = result.matches[0]?.metadata?.text || 'No match found';
    res.json({ response: bestMatch });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});