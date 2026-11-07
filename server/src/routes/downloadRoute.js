import { downloadMedia } from "../controller/downloadController";
import { Router } from "express";

const downloadRouter = Router();
downloadRouter.post("/download/:resultId", downloadMedia);

export default downloadRouter;