import mongoose from "mongoose";
import { getParameterValue } from "./get-uri.js";

export async function connectDB() {
  try {
    const uri = await getParameterValue();
    console.log("Initiating DB Connection");
    await mongoose.connect(uri);
    console.log("Connection Initialized");
  } catch (err) {
    console.log(err);
  }
}
