import axios from "axios";

const BASE_URL = "https://jsonplaceholder.typicode.com";

describe("GET /posts", () => {
  it("should return all posts", async () => {
    const response = await axios.get(`${BASE_URL}/posts`);

    expect(response.status).toBe(200);
    expect(response.data).toHaveLength(100);
  });

  it("should return posts as an array of objects with correct shape", async () => {
    const response = await axios.get(`${BASE_URL}/posts`);
    const post = response.data[0];

    expect(post).toHaveProperty("userId");
    expect(post).toHaveProperty("id");
    expect(post).toHaveProperty("title");
    expect(post).toHaveProperty("body");
  });
});

describe("GET /posts/:id", () => {
  it("should return a single post by id", async () => {
    const response = await axios.get(`${BASE_URL}/posts/1`);

    expect(response.status).toBe(200);
    expect(response.data.id).toBe(1);
    expect(response.data.userId).toBe(1);
  });

  it("should return 404 for a non-existent post", async () => {
    try {
      await axios.get(`${BASE_URL}/posts/9999`);
      fail("Expected a 404 error");
    } catch (error: any) {
      expect(error.response.status).toBe(404);
    }
  });
});

describe("POST /posts", () => {
  it("should create a new post", async () => {
    const newPost = {
      title: "Test Post",
      body: "This is a test post.",
      userId: 1,
    };

    const response = await axios.post(`${BASE_URL}/posts`, newPost);

    expect(response.status).toBe(201);
    expect(response.data.title).toBe(newPost.title);
    expect(response.data.body).toBe(newPost.body);
    expect(response.data.userId).toBe(newPost.userId);
    expect(response.data).toHaveProperty("id");
  });

  // BUG: A newly created resource should be retrievable via GET.
  it("should be retrievable after creation", async () => {
    const newPost = {
      title: "Persist Test",
      body: "This should persist.",
      userId: 1,
    };

    const createResponse = await axios.post(`${BASE_URL}/posts`, newPost);
    const newId = createResponse.data.id;

    try {
      const getResponse = await axios.get(`${BASE_URL}/posts/${newId}`);
      expect(getResponse.status).toBe(200);
      expect(getResponse.data.title).toBe(newPost.title);
    } catch (error: any) {
      // This will fail — the API does not actually persist new resources
      expect(error.response.status).not.toBe(404);
    }
  });
});

describe("PUT /posts/:id", () => {
  it("should replace a post entirely", async () => {
    const updatedPost = {
      id: 1,
      title: "Updated Title",
      body: "Updated body.",
      userId: 1,
    };

    const response = await axios.put(`${BASE_URL}/posts/1`, updatedPost);

    expect(response.status).toBe(200);
    expect(response.data.title).toBe("Updated Title");
    expect(response.data.body).toBe("Updated body.");
  });

  // BUG: A PUT to a non-existent resource should return 404 (or 201 if creating).
  // JSONPlaceholder returns 500 instead.
  it("should return 404 when updating a non-existent post", async () => {
    const updatedPost = {
      id: 9999,
      title: "Ghost Post",
      body: "This does not exist.",
      userId: 1,
    };

    try {
      const response = await axios.put(`${BASE_URL}/posts/9999`, updatedPost);
      // If it doesn't throw, the status should still be 404 or 201
      expect([201, 404]).toContain(response.status);
    } catch (error: any) {
      // REST says 404, but JSONPlaceholder returns 500
      expect(error.response.status).toBe(404);
    }
  });
});

describe("PATCH /posts/:id", () => {
  it("should partially update a post", async () => {
    const patch = { title: "Patched Title" };

    const response = await axios.patch(`${BASE_URL}/posts/1`, patch);

    expect(response.status).toBe(200);
    expect(response.data.title).toBe("Patched Title");
    // Other fields should still be present
    expect(response.data).toHaveProperty("body");
    expect(response.data).toHaveProperty("userId");
  });
});

describe("DELETE /posts/:id", () => {
  it("should return 200 when deleting a post", async () => {
    const response = await axios.delete(`${BASE_URL}/posts/1`);

    expect(response.status).toBe(200);
  });

  // BUG: After deleting a resource, a GET should return 404.
  it("should return 404 when fetching a deleted post", async () => {
    await axios.delete(`${BASE_URL}/posts/1`);

    const response = await axios.get(`${BASE_URL}/posts/1`);

    // This WILL FAIL: the API returns 200 because deletes are not persisted
    expect(response.status).toBe(404);
  });
});

describe("GET /posts/:id/comments (nested resource)", () => {
  it("should return comments for a post", async () => {
    const response = await axios.get(`${BASE_URL}/posts/1/comments`);

    expect(response.status).toBe(200);
    expect(Array.isArray(response.data)).toBe(true);
    expect(response.data.length).toBeGreaterThan(0);
    expect(response.data[0]).toHaveProperty("postId", 1);
  });
});

describe("GET /comments?postId=1 (filtering)", () => {
  it("should return the same comments as the nested route", async () => {
    const nested = await axios.get(`${BASE_URL}/posts/1/comments`);
    const filtered = await axios.get(`${BASE_URL}/comments?postId=1`);

    expect(filtered.status).toBe(200);
    expect(filtered.data).toEqual(nested.data);
  });
});
