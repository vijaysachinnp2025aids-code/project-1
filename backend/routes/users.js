import { Router } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import { asyncHandler } from "../middleware/async-handler.js";
import User from "../models/User.js";

const router = Router();
const userFields = {
  name: z.string().trim().min(1).max(80),
  email: z.string().trim().toLowerCase().email().max(254),
  role: z.enum(["member", "manager", "admin"]),
  isActive: z.boolean(),
};

const createUserSchema = z.object(userFields).partial({
  role: true,
  isActive: true,
}).strict();
const updateUserSchema = z.object(userFields).partial().strict().refine(
  (value) => Object.keys(value).length > 0,
  "Provide at least one field to update.",
);
const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i, "Invalid resource identifier.");

function parseBody(schema, body) {
  const result = schema.safeParse(body);
  if (!result.success) throw result.error;
  return result.data;
}

function parseId(id) {
  const result = objectIdSchema.safeParse(id);
  if (!result.success || !mongoose.isValidObjectId(id)) {
    const error = new Error("Invalid resource identifier.");
    error.statusCode = 400;
    throw error;
  }
}

router.get("/", asyncHandler(async (_req, res) => {
  const users = await User.find().sort({ createdAt: -1 }).limit(100);
  res.json({ data: users });
}));

router.post("/", asyncHandler(async (req, res) => {
  const user = await User.create(parseBody(createUserSchema, req.body));
  res.status(201).json({ data: user });
}));

router.get("/:id", asyncHandler(async (req, res) => {
  parseId(req.params.id);
  const user = await User.findById(req.params.id);
  if (!user) {
    const error = new Error("User not found.");
    error.statusCode = 404;
    throw error;
  }
  res.json({ data: user });
}));

router.patch("/:id", asyncHandler(async (req, res) => {
  parseId(req.params.id);
  const updates = parseBody(updateUserSchema, req.body);
  const user = await User.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });
  if (!user) {
    const error = new Error("User not found.");
    error.statusCode = 404;
    throw error;
  }
  res.json({ data: user });
}));

router.delete("/:id", asyncHandler(async (req, res) => {
  parseId(req.params.id);
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) {
    const error = new Error("User not found.");
    error.statusCode = 404;
    throw error;
  }
  res.status(204).end();
}));

export default router;
