import { connectDB } from "../configs/db.js";
import { Student } from "../models/Student.model.js";

export const handler = async (event) => {
  try {
    const { regNo } = event.pathParameters ?? {};

    if (!regNo) {
      return {
        statusCode: 400,
        body: JSON.stringify({
          message: "Registration number is required",
        }),
      };
    }

    const { name, marks } = JSON.parse(event.body ?? "{}");

    const updates = {};

    if (name !== undefined) updates.name = name;
    if (marks !== undefined) updates.marks = marks;

    if (Object.keys(updates).length === 0) {
      return {
        statusCode: 400,
        body: JSON.stringify({
          message: "At least one field is required",
        }),
      };
    }

    await connectDB();

    const student = await Student.findOneAndUpdate(
      { regNo },
      { $set: updates }
    );

    if (!student) {
      return {
        statusCode: 404,
        body: JSON.stringify({
          message: "Student doesn't exist",
        }),
      };
    }

    return {
      message: "Student updated successfully"
    };
  } catch (error) {
    console.error("Handler error:", error);

    return {
      statusCode: 500,
      body: JSON.stringify({
        message: "Internal Server Error",
      }),
    };
  }
};