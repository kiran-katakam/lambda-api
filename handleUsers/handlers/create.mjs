import { connectDB } from "../configs/db.js";
import { Student } from "../models/Student.model.js";

export const handler = async (event) => {
  try {
    await connectDB();
    const {
      marks = null,
      name = null,
      regNo = null,
    } = JSON.parse(event.body ?? "{}");

    if (marks == null || !name || !regNo) {
      return {
        statusCode: 400,
        body: JSON.stringify({
          message: "All fields are required",
        }),
      };
    }

    const existingStudent = await Student.findOne({ regNo });

    if (existingStudent) {
      return {
        statusCode: 409,
        body: JSON.stringify({ message: "Student already exists" }),
      };
    }

    const student = new Student({ name, marks, regNo });
    await student.save();
    return { message: "Success" };
  } catch (err) {
    console.error("Handler error:", err);

    return {
      statusCode: 500,
      message: "Internal server error",
    };
  }
};
