import express from "express";
import {databaseManager} from "@/db/database_manager";

export const app = express();

app.use(express.json());

app.get("/api/tasks", async (_req, res) => {
  const db = await databaseManager.getInstance();
  const tasks = await db.all("SELECT id, title, status FROM tasks");

  res.json(tasks);
});

app.post("/api/tasks", async (req, res) => {
  const db = await databaseManager.getInstance();
  const title = req.body.title;

  if (title === "") {
    res.status(400).json({message: "title is required"});
    return;
  }

  await db.run("INSERT INTO tasks (title, status) VALUES (?, ?)", title, 0);

  res.status(201).json({title, status: 0});
});

app.patch("/api/tasks/:id", async (req, res) => {
  const id = Number(req.params.id);

  const db = await databaseManager.getInstance();

  await db.run("UPDATE tasks SET status = ? WHERE id = ?", 1, id);
  res.sendStatus(204);
});

app.delete("/api/tasks/done", async (_req, res) => {
  const db = await databaseManager.getInstance();

  await db.run("DELETE FROM tasks WHERE status = ?", 1);

  res.sendStatus(204);
});
