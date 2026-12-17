import assert from "node:assert/strict";
import process from "node:process";
import { afterEach, beforeEach, describe, it, mock } from "node:test";
import { getMovies } from "../server/tmdb.js";

describe("getMovies", () => {
  const originalApiKey = process.env.TMDB_API_KEY;

  beforeEach(() => {
    process.env.TMDB_API_KEY = "test_tmdb_key";
  });

  afterEach(() => {
    mock.restoreAll();
    if (originalApiKey === undefined) {
      delete process.env.TMDB_API_KEY;
    } else {
      process.env.TMDB_API_KEY = originalApiKey;
    }
  });

  it("throws when TMDB_API_KEY is missing", async () => {
    delete process.env.TMDB_API_KEY;

    await assert.rejects(
      () => getMovies("/movie/popular"),
      /TMDB_API_KEY is missing\./
    );
  });

  it("fetches popular movies with api_key query param and returns results", async () => {
    const sampleResults = [{ id: 1, title: "Inception" }];
    let requestedUrl = null;

    mock.method(globalThis, "fetch", async (url) => {
      requestedUrl = url;
      return {
        ok: true,
        json: async () => ({ results: sampleResults }),
      };
    });

    const results = await getMovies("/movie/popular");

    assert.deepEqual(results, sampleResults);
    assert.equal(requestedUrl.origin, "https://api.themoviedb.org");
    assert.equal(requestedUrl.pathname, "/3/movie/popular");
    assert.equal(requestedUrl.searchParams.get("api_key"), "test_tmdb_key");
    assert.equal(requestedUrl.searchParams.get("query"), null);
  });

  it("includes the search query parameter when provided", async () => {
    let requestedUrl = null;

    mock.method(globalThis, "fetch", async (url) => {
      requestedUrl = url;
      return {
        ok: true,
        json: async () => ({ results: [{ id: 27205, title: "Inception" }] }),
      };
    });

    const results = await getMovies("/search/movie", "Inception");

    assert.equal(results.length, 1);
    assert.equal(requestedUrl.pathname, "/3/search/movie");
    assert.equal(requestedUrl.searchParams.get("query"), "Inception");
  });

  it("returns an empty array when TMDB response omits results", async () => {
    mock.method(globalThis, "fetch", async () => ({
      ok: true,
      json: async () => ({}),
    }));

    const results = await getMovies("/movie/popular");
    assert.deepEqual(results, []);
  });

  it("throws when TMDB returns a non-OK status", async () => {
    mock.method(globalThis, "fetch", async () => ({
      ok: false,
      status: 401,
    }));

    await assert.rejects(
      () => getMovies("/movie/popular"),
      /TMDB request failed\./
    );
  });
});
