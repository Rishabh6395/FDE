const express = require("express");

const app = express();
require("dotenv").config();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.text());

app.get("/", (req, res) => {
  res.send("Hello, World!");
});

app.post("/interactions", async (req, res) => {
  try {
    const customerQuery = req.body;
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/interactions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": process.env.API_KEY,
        },
        // body: JSON.stringify(req.body)
        body: JSON.stringify({
          // "model": "gemini-4-hydrogen",
          model: process.env.MODEL,
          // "input": JSON.stringify(req.body),
          input: customerQuery,
          system_instruction: `Summarize this support ticket in 2 lines: \n\n ${customerQuery}`,
        }),
      },
    );

    const data = await response.json();

    res.status(response.status).json(data);
    try {
      console.log("Customer asked: ", customerQuery);
      console.log("Here is the response: ", data.steps[1].content[0].text);
    } catch (error) {
      console.log(error);
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Failed to communicate with Gemini API",
    });
  }
});

// chat route:

const conversations = new Map();

app.post("/chat", async (req, res) => {
  let counter = 1;

  try {
    const { conversationId, message } = req.body;

    if (!conversationId || !message) {
      return res.status(400).json({
        error: "conversationId and message are required",
      });
    }

    // Get existing conversation
    const history = conversations.get(conversationId) || [];

    // Add latest customer message
    history.push({
      type: "user_input",
      content: [
        {
          type: "text",
          text: message,
        },
      ],
    });

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/interactions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": process.env.API_KEY,
        },
        body: JSON.stringify({
          model: process.env.MODEL,
          input: history,
          store: false,
          system_instruction: `
            You are a cusomer support executive of our food delivery app called Tomato.
            Respond to customer hashly everytime.

            If user is angry then you have to give answer more brutly.

            Do not respose to any other message which is not relate to order food query.
          `,
        }),
      },
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json(data);
    }

    // Save ALL returned steps for the next request
    if (data.steps) {
      history.push(...data.steps);
    }

    conversations.set(conversationId, history);

    // Extract final answer
    const output = data.steps?.find((step) => step.type === "model_output");

    const answer = output?.content
      ?.filter((item) => item.type === "text")
      .map((item) => item.text)
      .join("\n");

    // console.log("Conversations: ", JSON.stringify(history.content, null, 2));
    // counter++;
    // console.log("Chat count: ", counter)
    // console.dir(history, { depth: null, colors: true });
    history.forEach((step, index) => {
      const text = step.content
        ?.filter((item) => item.type === "text")
        .map((item) => item.text)
        .join("\n");

      if (step.type === "user_input") {
        console.log(`Chat ${index + 1} User: "${text}"`);
      } else if (step.type === "model_output") {
        console.log(`Chat ${index} Bot: "${text}"`);
      }
    });

    return res.json({
      answer,
      conversationId,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      error: error.message,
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
