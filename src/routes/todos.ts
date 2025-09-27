import { Router } from "express";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const router = Router();

// Read all
router.get("/", async (req, res) => {
  const todos = await prisma.todo.findMany({orderBy:{createdAt:"desc"}});
  res.json(todos);
});

// Create
router.post("/", async (req, res) => {
  const { title } = req.body;
  if (!title) return res.status(400).json({ error: "title required" });
  const todo = await prisma.todo.create({ data: { title } });
  res.status(201).json(todo);
});

// Update (partial) - toggle completed or edit title
router.put("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { title, completed } = req.body;
  const todo = await prisma.todo.update({
    where: { id },
    data: { title, completed }
  });
  res.json(todo);
});

// Delete
router.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);
  await prisma.todo.delete({ where: { id } });
  res.status(204).send();
});

export default router;
