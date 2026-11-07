import { downloadMedia } from "../controller/downloadController.js";
import { Router } from "express";

const downloadRouter = Router();
downloadRouter.post("/download/:resultId", downloadMedia);

export default downloadRouter;