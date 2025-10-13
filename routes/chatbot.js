const express = require('express');
const { initPinecone, getEmbedding } = require('../pinecone'); // Adjust path as needed

const router = express.Router();

let index;

// Initialize Pinecone index
initPinecone().then((pineconeIndex) => {
    index = pineconeIndex;
    console.log('Pinecone index initialized for chatbot');
});

// Store a chatbot response (admin or setup use)
router.post('/store', async (req, res) => {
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

// Query the chatbot for a response
router.post('/query', async (req, res) => {
    try {
        const { text } = req.body;
        const embedding = await getEmbedding(text);
        const result = await index.query({
            vector: embedding,
            topK: 1,
            includeMetadata: true,
        });
        const bestMatch = result.matches[0]?.metadata?.text || 'Sorry, I do not understand.';
        res.json({ response: bestMatch });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;