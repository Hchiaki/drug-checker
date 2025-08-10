require('dotenv').config();
const express = require('express');
const fetch = require('node-fetch');

const app = express();
const port = 3000;

// Serve static files from the root directory
app.use(express.static(__dirname));
// Middleware to parse JSON bodies
app.use(express.json());

const difyUrl = 'https://api.dify.ai/v1/workflows/run';
const difyToken = process.env.DIFY_API_KEY;

if (!difyToken) {
    console.error('Error: DIFY_API_KEY is not set in the .env file.');
    process.exit(1);
}

app.post('/api/check', (req, res) => {
    console.log('Received request on /api/check');
    const { drug_name, ope_day } = req.body;

    if (!drug_name || !ope_day) {
        return res.status(400).json({ error: 'drug_name and ope_day are required' });
    }

    const difyPayload = {
        inputs: { drug_name, ope_day },
        response_mode: 'blocking',
        user: 'prod-user-123'
    };

    console.log('Forwarding request to Dify API');
    fetch(difyUrl, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${difyToken}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(difyPayload)
    })
    .then(response => {
        if (!response.ok) {
            // Forward Dify's error response to the client
            return response.json().then(errorBody => {
                console.error('Dify API error:', errorBody);
                res.status(response.status).json(errorBody);
            });
        }
        return response.json();
    })
    .then(data => {
        console.log('Received successful response from Dify');
        res.json(data);
    })
    .catch(error => {
        console.error('Error calling Dify API:', error);
        res.status(500).json({ error: 'Failed to communicate with Dify API' });
    });
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
