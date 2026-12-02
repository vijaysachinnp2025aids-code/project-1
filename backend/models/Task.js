import mongoose from "mongoose";

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 80 },
    description: { type: String, trim: true, maxlength: 240, default: "" },
    priority: { type: String, enum: ["Low", "Medium", "High"], default: "Medium" },
    status: { type: String, enum: ["To do", "In progress", "Done"], default: "To do" },
    dueDate: { type: Date, default: null },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, result) {
        result.id = result._id.toString();
        delete result._id;
        delete result.__v;
        return result;
      },
    },
  },
);

export default mongoose.model("Task", taskSchema);
