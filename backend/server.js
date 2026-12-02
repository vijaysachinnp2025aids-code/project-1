import "dotenv/config";
import mongoose from "mongoose";
import app from "./app.js";

const port = Number(process.env.PORT || 3000);
const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  throw new Error("MONGODB_URI must be set in the environment.");
}

await mongoose.connect(mongoUri);

app.listen(port, () => {
  console.log(`PulseWorks API listening on port ${port}.`);
});
