import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { createApp } from "../server/index.js";

describe("Express movie API integration", () => {
  let server;
  let baseUrl;
  let nextFetchMovies;

  before(async () => {
    const app = createApp({
      fetchMovies: (...args) => nextFetchMovies(...args),
    });

    await new Promise((resolve, reject) => {
      server = app.listen(0, "127.0.0.1", (error) => {
        if (error) reject(error);
        else resolve();
      });
    });

    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  after(async () => {
    if (!server) return;
    await new Promise((resolve) => server.close(resolve));
  });

  it("GET /api/movies/popular returns 200 JSON movie array", async () => {
    const sampleMovies = [{ id: 157336, title: "Interstellar" }];
    let receivedPath = null;

    nextFetchMovies = async (moviePath) => {
      receivedPath = moviePath;
      return sampleMovies;
    };

    const response = await fetch(`${baseUrl}/api/movies/popular`);
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(receivedPath, "/movie/popular");
    assert.deepEqual(body, sampleMovies);
  });

  it("GET /api/movies/popular returns 502 when upstream fetch fails", async () => {
    nextFetchMovies = async () => {
      throw new Error("TMDB unavailable");
    };

    const response = await fetch(`${baseUrl}/api/movies/popular`);
    const body = await response.json();

    assert.equal(response.status, 502);
    assert.deepEqual(body, { error: "Could not load popular movies." });
  });

  it("GET /api/movies/search trims query and returns 200 JSON results", async () => {
    const sampleMovies = [{ id: 603, title: "The Matrix" }];
    let receivedArgs = null;

    nextFetchMovies = async (...args) => {
      receivedArgs = args;
      return sampleMovies;
    };

    const response = await fetch(
      `${baseUrl}/api/movies/search?query=%20The%20Matrix%20`
    );
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.deepEqual(receivedArgs, ["/search/movie", "The Matrix"]);
    assert.deepEqual(body, sampleMovies);
  });

  it("GET /api/movies/search rejects empty and >100-char queries with 400", async () => {
    let called = false;
    nextFetchMovies = async () => {
      called = true;
      return [];
    };

    const emptyRes = await fetch(`${baseUrl}/api/movies/search?query=%20%20`);
    assert.equal(emptyRes.status, 400);
    assert.deepEqual(await emptyRes.json(), { error: "Invalid search query." });

    const longRes = await fetch(
      `${baseUrl}/api/movies/search?query=${"x".repeat(101)}`
    );
    assert.equal(longRes.status, 400);
    assert.deepEqual(await longRes.json(), { error: "Invalid search query." });
    assert.equal(called, false);
  });

  it("GET /api/movies/search returns 502 when upstream search fails", async () => {
    nextFetchMovies = async () => {
      throw new Error("TMDB search error");
    };

    const response = await fetch(`${baseUrl}/api/movies/search?query=Matrix`);
    const body = await response.json();

    assert.equal(response.status, 502);
    assert.deepEqual(body, { error: "Could not search movies." });
  });
});
