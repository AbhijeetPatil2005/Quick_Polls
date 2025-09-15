import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./db.js";
import pollRoutes from "./routes/polls.js";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

let db;
try {
	db = await connectDB();
} catch (err) {
	console.error("Fatal: could not connect to database. Exiting.");
	// connectDB already logs details; ensure we exit with non-zero code
	process.exit(1);
}

app.use("/polls", pollRoutes(db));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
