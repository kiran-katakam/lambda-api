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

    await connectDB();

    const student = await Student.findOneAndDelete({ regNo });

    if (!student) {
      return {
        statusCode: 404,
        body: JSON.stringify({
          message: "Student doesn't exist",
        }),
      };
    }

    return {
      message: "Student Deleted successfully",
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
