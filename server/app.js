import cors from "cors"
import express from "express";

const app = express();

app.use(cors())
app.get("/ping", (req, res) => res.json({ ok: true }));

export default app;