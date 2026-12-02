import mongoose from "mongoose";
import { ZodError } from "zod";

export function errorHandler(error, _req, res, next) {
  if (res.headersSent) {
    next(error);
    return;
  }

  let status = Number.isInteger(error.statusCode)
    ? error.statusCode
    : Number.isInteger(error.status) ? error.status : 500;
  let message = status < 500 ? error.message : "Internal server error.";
  let details;

  if (error.type === "entity.parse.failed") {
    status = 400;
    message = "Invalid JSON request body.";
  } else if (error.type === "entity.too.large") {
    status = 413;
    message = "Request body is too large.";
  } else if (error instanceof ZodError) {
    status = 400;
    message = "Request validation failed.";
    details = error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }));
  } else if (error instanceof mongoose.Error.CastError) {
    status = 400;
    message = "Invalid resource identifier.";
  } else if (error instanceof mongoose.Error.ValidationError) {
    status = 400;
    message = "Request validation failed.";
    details = Object.values(error.errors).map((item) => ({
      field: item.path,
      message: item.message,
    }));
  } else if (error.code === 11000) {
    status = 409;
    message = "A record with that unique value already exists.";
  }

  if (status >= 500) console.error(error);

  res.status(status).json({
    error: {
      message,
      ...(details ? { details } : {}),
    },
  });
}
