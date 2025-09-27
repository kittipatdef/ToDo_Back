import express from "express";
import cors from "cors";
import { PrismaClient } from "@prisma/client";
import todosRouter from "./routes/todos";

const app = express();
const prisma = new PrismaClient();

app.use(cors());
app.use(express.json());

app.use("/api/todos", todosRouter);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
