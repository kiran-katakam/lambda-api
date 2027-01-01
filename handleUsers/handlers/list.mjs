import { connectDB } from "../configs/db.js";
import { Student } from "../models/Student.model.js";

export const handler = async () => {
  try {
    await connectDB();
    const students = await Student.find();
    return {
      statusCode: 200,
      body: JSON.stringify(students),
    };
  } catch (err) {
    console.error("Handler error:", err);

    return {
      statusCode: 500,
      body: JSON.stringify({ message: "Internal server error" }),
    };
  }
};
