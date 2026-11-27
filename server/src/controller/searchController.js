import {sourceRegistry} from "../sources/sourceRegistry.js";
import { store } from "../data.js"

const searchMedia = async (req, res, next) => {
  try{
    const {title, source} = req.query;
    if (!title){
      return res.status(400).json({
        message: "You must input a title"
      })
    }
    if(!source){
      return res.status(400).json({
        message : "You must selct a source for the search to start"
      })
    }
    const searchResult = await sourceRegistry(source, title)
    
    // creates an uuid fir the result and stores it in the map
    const resultId = crypto.randomUUID();
    store.get("results").set(resultId, searchResult)
    return res.status(200).json({
      message: "Resuslts are here",
      search : searchResult,
      id : resultId
    })
  }catch(err){
     console.log(err)
      return next(err)
    }
}


export {
  searchMedia
}