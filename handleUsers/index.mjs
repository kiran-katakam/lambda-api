import { handler } from "./handlers/list.mjs";

const ans = await handler();

console.log(JSON.parse(ans.body))