import cors from "cors";
import express from "express";
import customError from "./src/utils/customError";
import globalErrorHandler from '../server/src/controller/errorController';

const app = express();

app.use(cors())
app.get("/ping", (req, res) => res.json({ ok: true }));

app.all('*', (req, res, next) => {
  const err = new customError(`Cant find ${req.path} on the servver`,  404)
  next(err);
})

app.use(globalErrorHandler())

export default app;