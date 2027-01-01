import mongoose, { Schema } from "mongoose";

const studentSchema = Schema({
  name: String,
  marks: Number,
  regNo: String,
});

export const Student = mongoose.model("student", studentSchema);
