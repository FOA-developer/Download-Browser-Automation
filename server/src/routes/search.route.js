import { Router } from "express";
import { searchMedia } from "../controller/searchController.js";

const searchRouter = Router();

searchRouter.get("/search", searchMedia);

export default searchRouter;