import { downloadMedia, downloadStatus, removeTask } from "../controller/downloadController.js";
import { Router } from "express";
import downloadEvent from "../controller/downloadEvent.js";


const downloadRouter = Router();
downloadRouter.post("/download/:resultId", downloadMedia);
downloadRouter.get("/downloadstatus/:downloadId", downloadStatus)
downloadRouter.get("/download/event", downloadEvent)
downloadRouter.delete("/download/delete/:downloadId", removeTask);

export default downloadRouter;