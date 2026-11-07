import cors from "cors";
import express from "express";
import CustomError from "./src/utils/customError.js";
import searchRouter from "./src/routes/search.route.js";
import globalErrorHandler from '../server/src/controller/errorController.js';
import downloadRouter from "./src/routes/downloadRoute.js";

const app = express();

app.use(cors())
app.use(express.json());
app.get("/ping", (req, res) => res.json({ ok: true }));
app.use("/api", searchRouter)   
app.use("/api", downloadRouter )

app.all('/{*splat}', (req, res, next) => {
  const err = new CustomError(`Cant find ${req.path} on the server`,  404)
  next(err);
})

app.use(globalErrorHandler)

export default app;