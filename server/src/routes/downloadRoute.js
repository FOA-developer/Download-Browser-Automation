import { downloadMedia, downloadStatus } from "../controller/downloadController.js";
import { Router } from "express";

const downloadRouter = Router();
downloadRouter.post("/download/:resultId", downloadMedia);
downloadRouter.get("/downloadstatus/:downloadId", downloadStatus)

export default downloadRouter;