const express = require('express');

const app = express();
require('dotenv').config();
const port = process.env.PORT || 3000;

app.use(express.json());

app.get('/', (req, res) => {
  res.send('Hello, World!');
});

const prompt = 'What is rate limit in 2 lines'

app.post('/interactions', async (req, res) => {
    try {
        const response = await fetch(
            'https://generativelanguage.googleapis.com/v1beta/interactions',
            {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': process.env.API_KEY
        },
        // body: JSON.stringify(req.body)
        body: JSON.stringify({
            // "model": "gemini-4-hydrogen",
            "model": "gemini-3.5-flash-lite",
            "input": `${prompt}`
        })
    }
);


const data = await response.json();

res.status(response.status).json(data);
try {
    console.log("Here is the response: ", data.steps[1].content[0].text)
} catch (error) {
    console.log(error)
}


  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: 'Failed to communicate with Gemini API'
    });
  }
});

app.listen(port, () => {
  console.log(`Server is listening at http://localhost:${port}`);
});


/*
    gemini-4-hydrogen — everyday AI assistant.

    gemini-4-neon — complex coding and reasoning.

    gemini-4-carbon — demanding research and analysis.

    gemini-3.5-flash-lite — inexpensive, fast tasks.
*/