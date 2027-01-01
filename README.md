# CRUD Operations using AWS Lambda

This student API uses four Node.js Lambda functions behind API Gateway. Mongoose stores student records in MongoDB, and AWS Systems Manager Parameter Store supplies the database connection URI.

## API routes

| Method | Path | Lambda function | Behavior |
| --- | --- | --- | --- |
| POST | `/students` | `createStudent` | Creates a student from `name`, `marks`, and `regNo`. |
| GET | `/students` | `listStudents` | Returns the student list as a JSON array. |
| PATCH | `/students/{regNo}` | `updateStudent` | Updates the supplied `name` or `marks`. |
| DELETE | `/students/{regNo}` | `deleteStudent` | Deletes the student with that registration number. |

## Unit tests and lint

Use Node.js 24. Run these commands from the repository root.

```sh
cd handleUsers
npm ci
npm test
npm run lint
```

The 13 unit tests cover all four handlers. They mock Parameter Store and MongoDB calls, so they run without AWS or database credentials. ESLint checks the JavaScript and ES module files.

## AWS deployment

The Serverless Framework configuration is in `handleUsers/serverless.yaml`. It defines the `student-api` service, the Node.js 24 runtime, and the API Gateway routes in `ap-south-1`.

To deploy with your own AWS account, configure your AWS and Serverless Framework credentials, set the Serverless organization and app, and use a Lambda execution role with access to the `MONGODB_URI` parameter. MongoDB must accept connections from the Lambda functions.

From `handleUsers`, run `npx serverless deploy --stage dev` and use the HTTP API URL from the deployment output.

## Verify with Insomnia

1. Send **POST** to `/students` with the JSON body below. Use an unused registration number.
2. Send **GET** to `/students`. Check that the test student appears with 75 marks.
3. Send **PATCH** to `/students/ASSIGN-TEST-01` with `{"marks":88}`. Run GET again to confirm the saved value.
4. Send **DELETE** to `/students/ASSIGN-TEST-01`. Run GET again to confirm the test student is gone.

```json
{
  "name": "Assignment Test",
  "marks": 75,
  "regNo": "ASSIGN-TEST-01"
}
```
