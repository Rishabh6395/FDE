const express = require('express');

const app = express();
require('dotenv').config();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.text());

app.get('/', (req, res) => {
  res.send('Hello, World!');
});



app.post('/interactions', async (req, res) => {
    try {
        const customerMessage = req.body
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
            "model": process.env.MODEL,
            // "input": JSON.stringify(req.body),
            input: customerMessage,
            system_instruction: `Summarize this support ticket in 2 lines: \n\n ${customerMessage}`
        })
    }
);


const data = await response.json();

res.status(response.status).json(data);
try {
  console.log("Customer asked: ", customerMessage)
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