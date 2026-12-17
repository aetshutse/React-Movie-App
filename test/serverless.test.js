import assert from "node:assert/strict";
import process from "node:process";
import { afterEach, beforeEach, describe, it, mock } from "node:test";
import popularHandler from "../api/movies/popular.js";
import searchHandler from "../api/movies/search.js";

function createMockResponse() {
  return {
    statusCode: 200,
    headers: {},
    body: null,
    setHeader(name, value) {
      this.headers[name] = value;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

describe("Vercel serverless movie handlers", () => {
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

  describe("GET /api/movies/popular", () => {
    it("rejects non-GET requests with 405 and Allow header", async () => {
      const response = createMockResponse();

      await popularHandler({ method: "POST" }, response);

      assert.equal(response.statusCode, 405);
      assert.equal(response.headers.Allow, "GET");
      assert.deepEqual(response.body, { error: "Method not allowed." });
    });

    it("returns 200 with popular movie results", async () => {
      const movies = [{ id: 10, title: "Arrival" }];
      mock.method(globalThis, "fetch", async () => ({
        ok: true,
        json: async () => ({ results: movies }),
      }));

      const response = createMockResponse();
      await popularHandler({ method: "GET" }, response);

      assert.equal(response.statusCode, 200);
      assert.deepEqual(response.body, movies);
    });

    it("returns 502 when upstream TMDB fails", async () => {
      mock.method(globalThis, "fetch", async () => ({ ok: false, status: 500 }));

      const response = createMockResponse();
      await popularHandler({ method: "GET" }, response);

      assert.equal(response.statusCode, 502);
      assert.deepEqual(response.body, {
        error: "Could not load popular movies.",
      });
    });
  });

  describe("GET /api/movies/search", () => {
    it("rejects non-GET requests with 405 and Allow header", async () => {
      const response = createMockResponse();

      await searchHandler(
        { method: "DELETE", url: "/api/movies/search?query=Dune" },
        response
      );

      assert.equal(response.statusCode, 405);
      assert.equal(response.headers.Allow, "GET");
      assert.deepEqual(response.body, { error: "Method not allowed." });
    });

    it("rejects blank or >100-character queries with 400", async () => {
      const blankResponse = createMockResponse();
      await searchHandler(
        { method: "GET", url: "/api/movies/search?query=%20%20%20" },
        blankResponse
      );
      assert.equal(blankResponse.statusCode, 400);
      assert.deepEqual(blankResponse.body, { error: "Invalid search query." });

      const longQuery = "a".repeat(101);
      const longResponse = createMockResponse();
      await searchHandler(
        { method: "GET", url: `/api/movies/search?query=${longQuery}` },
        longResponse
      );
      assert.equal(longResponse.statusCode, 400);
      assert.deepEqual(longResponse.body, { error: "Invalid search query." });
    });

    it("trims valid search queries and returns 200 results", async () => {
      const movies = [{ id: 438631, title: "Dune" }];
      let capturedQuery = null;

      mock.method(globalThis, "fetch", async (url) => {
        capturedQuery = url.searchParams.get("query");
        return {
          ok: true,
          json: async () => ({ results: movies }),
        };
      });

      const response = createMockResponse();
      await searchHandler(
        { method: "GET", url: "/api/movies/search?query=%20Dune%20" },
        response
      );

      assert.equal(response.statusCode, 200);
      assert.equal(capturedQuery, "Dune");
      assert.deepEqual(response.body, movies);
    });

    it("returns 502 when upstream TMDB search fails", async () => {
      mock.method(globalThis, "fetch", async () => ({ ok: false, status: 503 }));

      const response = createMockResponse();
      await searchHandler(
        { method: "GET", url: "/api/movies/search?query=Dune" },
        response
      );

      assert.equal(response.statusCode, 502);
      assert.deepEqual(response.body, { error: "Could not search movies." });
    });
  });
});
