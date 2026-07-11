import dotenv from "dotenv";
dotenv.config();

import { MongoClient } from "mongodb";

console.log("DEBUG MONGO_URI:", process.env.MONGO_URI);

const client = new MongoClient(process.env.MONGO_URI);
let conn;
try {
  conn = await client.connect();
} catch (e) {
  console.error(e);
}

let db = conn.db("sample_training");

export default db;
