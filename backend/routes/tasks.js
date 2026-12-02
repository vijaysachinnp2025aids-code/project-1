import { Router } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import { asyncHandler } from "../middleware/async-handler.js";
import Task from "../models/Task.js";

const router = Router();
const dateOnly = z.string().refine((value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}, "Expected a valid date in YYYY-MM-DD format.");

const taskFields = {
  title: z.string().trim().min(3).max(80),
  description: z.string().trim().max(240),
  priority: z.enum(["Low", "Medium", "High"]),
  status: z.enum(["To do", "In progress", "Done"]),
  dueDate: dateOnly.nullable(),
};

const createTaskSchema = z.object(taskFields).partial({
  description: true,
  priority: true,
  status: true,
  dueDate: true,
}).strict();
const updateTaskSchema = z.object(taskFields).partial().strict().refine(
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
  const tasks = await Task.find().sort({ createdAt: -1 }).limit(100);
  res.json({ data: tasks });
}));

router.post("/", asyncHandler(async (req, res) => {
  const task = await Task.create(parseBody(createTaskSchema, req.body));
  res.status(201).json({ data: task });
}));

router.get("/:id", asyncHandler(async (req, res) => {
  parseId(req.params.id);
  const task = await Task.findById(req.params.id);
  if (!task) {
    const error = new Error("Task not found.");
    error.statusCode = 404;
    throw error;
  }
  res.json({ data: task });
}));

router.patch("/:id", asyncHandler(async (req, res) => {
  parseId(req.params.id);
  const updates = parseBody(updateTaskSchema, req.body);
  const task = await Task.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });
  if (!task) {
    const error = new Error("Task not found.");
    error.statusCode = 404;
    throw error;
  }
  res.json({ data: task });
}));

router.delete("/:id", asyncHandler(async (req, res) => {
  parseId(req.params.id);
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) {
    const error = new Error("Task not found.");
    error.statusCode = 404;
    throw error;
  }
  res.status(204).end();
}));

export default router;
