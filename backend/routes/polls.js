import express from "express";
import { ObjectId } from "mongodb";

const router = express.Router();

export default function (db) {
  const polls = db.collection("polls");
  const votes = db.collection("votes");

  router.post("/", async (req, res) => {
    const { question, options } = req.body;
    if (!question || !options?.length)
      return res.status(400).json({ message: "Invalid poll data" });

    const poll = {
      question,
      options: options.map((text) => ({ text, votes: 0 })),
      createdAt: new Date(),
    };

    const result = await polls.insertOne(poll);
    res.json({ id: result.insertedId, message: "Poll created successfully" });
  });

  router.get("/", async (req, res) => {
    const data = await polls.find().toArray();
    res.json(data);
  });

  router.get("/:id", async (req, res) => {
    const poll = await polls.findOne({ _id: new ObjectId(req.params.id) });
    if (!poll) return res.status(404).json({ message: "Poll not found" });
    res.json(poll);
  });

  router.post("/:id/vote", async (req, res) => {
    const pollId = new ObjectId(req.params.id);
    const { optionIndex, userId = "demo-user" } = req.body;

    const existingVote = await votes.findOne({ pollId, userId });
    if (existingVote)
      return res.status(400).json({ message: "Already voted" });

    await polls.updateOne(
      { _id: pollId },
      { $inc: { [`options.${optionIndex}.votes`]: 1 } }
    );

    await votes.insertOne({ pollId, userId, optionIndex });
    res.json({ message: "Vote recorded successfully" });
  });

  return router;
}
