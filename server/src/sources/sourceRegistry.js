import  CustomError from "../utils/customError.js";
import { movieboxAdapter } from "./movieboxAdapter.js";

const sources = {
  moviebox : movieboxAdapter
}

const sourceRegistry = (source, title) => {
  if(Object.hasOwn(sources, source)){
    return sources[source](title)
  }else{
    throw new CustomError("You must use on of the valid and approved sources", 400)
  }
}

export {
  sourceRegistry
}