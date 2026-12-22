import express from "express";
import request from "supertest";
import { afterEach, describe, expect, it } from "vitest";
import mongoose from "mongoose";
import { authRoutes } from "../routes/authRoutes.js";

describe("authentication database availability", () => {
  afterEach(async () => {
    await mongoose.disconnect();
  });

  it("returns a clear service-unavailable response when MongoDB is disconnected", async () => {
    await mongoose.disconnect();
    const app = express();
    app.use(express.json());
    app.use("/api/auth", authRoutes);

    const response = await request(app)
      .post("/api/auth/register")
      .send({ username: "testuser", email: "test@example.com", password: "password123" });

    expect(response.status).toBe(503);
    expect(response.body.message).toBe(
      "Account service is temporarily unavailable. Please try again shortly."
    );
  });
});
