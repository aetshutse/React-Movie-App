import express from "express";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { getMovies } from "./tmdb.js";

export function createApp({ fetchMovies = getMovies } = {}) {
  const app = express();

  app.get("/api/movies/popular", async (_request, response) => {
    try {
      response.json(await fetchMovies("/movie/popular"));
    } catch {
      response.status(502).json({ error: "Could not load popular movies." });
    }
  });

  app.get("/api/movies/search", async (request, response) => {
    const query =
      typeof request.query.query === "string" ? request.query.query.trim() : "";

    if (!query || query.length > 100) {
      return response.status(400).json({ error: "Invalid search query." });
    }

    try {
      response.json(await fetchMovies("/search/movie", query));
    } catch {
      response.status(502).json({ error: "Could not search movies." });
    }
  });

  return app;
}

const isDirectRun =
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  const port = Number(process.env.PORT || 3001);
  const apiKey = process.env.TMDB_API_KEY;

  if (!apiKey) {
    console.error("TMDB_API_KEY is missing from .env.local.");
    process.exit(1);
  }

  const app = createApp();
  app.listen(port, (error) => {
    if (error) {
      console.error(
        `Failed to start Movie API on port ${port}: ${error.message}`
      );
      process.exit(1);
    }

    console.log(`Movie API listening on http://localhost:${port}`);
  });
}
