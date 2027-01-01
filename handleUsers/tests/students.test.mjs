import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { SSMClient } from "@aws-sdk/client-ssm";
import mongoose from "mongoose";
import { handler as create } from "../handlers/create.mjs";
import { handler as list } from "../handlers/list.mjs";
import { handler as update } from "../handlers/update.mjs";
import { handler as remove } from "../handlers/delete.mjs";
import { Student } from "../models/Student.model.js";

const record = { name: "Assignment Test", marks: 75, regNo: "TEST-1" };
const key = { regNo: record.regNo };
const body = (data) => ({ body: JSON.stringify(data) });
const route = { pathParameters: key };

beforeEach(({ mock }) => {
  mock.method(SSMClient.prototype, "send", async () => ({
    Parameter: { Value: "mongodb://localhost/unit-tests" },
  }));
  mock.method(mongoose, "connect", async () => {});
});

test("Create saves a new student", async ({ mock }) => {
  const find = mock.method(Student, "findOne", async () => null);
  const save = mock.method(Student.prototype, "save", async function () {
    assert.equal(this.name, record.name);
    assert.equal(this.regNo, record.regNo);
    assert.equal(this.marks, record.marks);
  });
  assert.deepEqual(await create(body(record)), { message: "Success" });
  assert.deepEqual(find.mock.calls[0].arguments, [key]);
  assert.equal(save.mock.callCount(), 1);
});

test("Create rejects missing fields", async ({ mock }) => {
  const find = mock.method(Student, "findOne");
  assert.equal((await create(body({ name: record.name }))).statusCode, 400);
  assert.equal(find.mock.callCount(), 0);
});

test("Create rejects a duplicate registration number", async ({ mock }) => {
  mock.method(Student, "findOne", async () => record);
  const save = mock.method(Student.prototype, "save");
  assert.equal((await create(body(record))).statusCode, 409);
  assert.equal(save.mock.callCount(), 0);
});

test("Read lists the stored students", async ({ mock }) => {
  mock.method(Student, "find", async () => [record]);
  const response = await list();
  assert.equal(response.statusCode, 200);
  assert.deepEqual(JSON.parse(response.body), [record]);
});

test("Read returns an empty list when there are no students", async ({ mock }) => {
  mock.method(Student, "find", async () => []);
  const response = await list();
  assert.equal(response.statusCode, 200);
  assert.deepEqual(JSON.parse(response.body), []);
});

test("Read returns 500 when the query fails", async ({ mock }) => {
  mock.method(console, "error", () => {});
  mock.method(Student, "find", async () => { throw new Error("Read failed"); });
  assert.equal((await list()).statusCode, 500);
});

test("Update applies only supplied fields, including zero marks", async ({ mock }) => {
  const find = mock.method(Student, "findOneAndUpdate", async () => record);
  assert.deepEqual(await update({ ...route, ...body({ marks: 0 }) }), {
    message: "Student updated successfully",
  });
  assert.deepEqual(find.mock.calls[0].arguments, [key, { $set: { marks: 0 } }]);
});

test("Update rejects a missing registration number", async () => {
  assert.equal((await update(body({ marks: 88 }))).statusCode, 400);
});

test("Update rejects a request with no editable fields", async () => {
  assert.equal((await update({ ...route, ...body({ regNo: "IGNORED" }) })).statusCode, 400);
});

test("Update returns 404 for a missing student", async ({ mock }) => {
  mock.method(Student, "findOneAndUpdate", async () => null);
  assert.equal((await update({ ...route, ...body({ marks: 88 }) })).statusCode, 404);
});

test("Delete removes the student with the requested registration number", async ({ mock }) => {
  const find = mock.method(Student, "findOneAndDelete", async () => record);
  assert.deepEqual(await remove(route), { message: "Student Deleted successfully" });
  assert.deepEqual(find.mock.calls[0].arguments, [key]);
});

test("Delete rejects a missing registration number", async () => {
  assert.equal((await remove({})).statusCode, 400);
});

test("Delete returns 404 for a missing student", async ({ mock }) => {
  mock.method(Student, "findOneAndDelete", async () => null);
  assert.equal((await remove(route)).statusCode, 404);
});
