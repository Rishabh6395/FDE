
import { GoogleGenAI } from "@google/genai";
import express from "express";
import dotenv from "dotenv";
import fs from "node:fs/promises";

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

app.use(express.json());

// Store all movie embeddings in memory
let movieEmbeddings = [];

async function generateEmbedding(text) {
  const response = await ai.models.embedContent({
    model: process.env.GEMINI_EMBEDDING_MODEL,
    contents: text,
  });

  return response.embeddings[0].values;
}

// Generate embeddings for all movies
app.get("/", async (req, res) => {
  try {
    // 1. Read movies.json
    const fileData = await fs.readFile("./movies.json", "utf-8");

    const movies = JSON.parse(fileData);

    // 2. Temporary array to store embeddings
    const embeddingsList = [];

    // 3. Generate embedding for every movie
    for (const movie of movies) {

      const movieText = `${movie.title}. ${movie.description}`;

      const embedding = await generateEmbedding(movieText);

      // 4. Store movie details and embedding
      embeddingsList.push({
        title: movie.title,
        description: movie.description,
        embedding: embedding,
      });

      console.log(`Embedding generated: ${movie.title}`);
    }

    // 5. Update the main array
    movieEmbeddings = embeddingsList;

    // 6. Send response
    res.status(200).json({
      message: "Movie embeddings generated successfully!",
      totalMovies: movieEmbeddings.length,
      embeddingDimensions: movieEmbeddings[0]?.embedding.length,
      data: movieEmbeddings,
    });

  } catch (error) {
    console.error("Error generating embeddings:", error);

    res.status(500).json({
      message: "Failed to generate movie embeddings",
      error: error.message,
    });
  }
});

// Optional: inspect the stored embeddings
app.get("/embeddings", (req, res) => {
  res.json({
    totalMovies: movieEmbeddings.length,
    data: movieEmbeddings,
  });
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
