// ...existing code...
import { MongoClient } from "mongodb";
import dotenv from "dotenv";

// load env (server.js already calls dotenv.config(), but harmless to call again)
dotenv.config();

const MONGO_URI = process.env.MONGO_URI;
const DEFAULT_DB_NAME = process.env.MONGO_DB_NAME; // optional override

/**
 * Connects to MongoDB using the native driver and returns the database object.
 * Returns: a `Db` instance which the routes expect (.collection, .find, etc.)
 */
export async function connectDB() {
  if (!MONGO_URI) {
    throw new Error("MONGO_URI is missing in environment (.env)");
  }

  const client = new MongoClient(MONGO_URI);
  try {
    await client.connect();
    const db = client.db(DEFAULT_DB_NAME || undefined);
    console.log("✅ MongoDB connected");
    // attach client so callers can close if needed
    // eslint-disable-next-line no-param-reassign
    db.client = client;
    return db;
  } catch (err) {
    console.error("❌ MongoDB Connection Failed:", err);
    // rethrow so the caller (server.js) can decide how to handle shutdown
    throw err;
  }
}

// ...existing code...