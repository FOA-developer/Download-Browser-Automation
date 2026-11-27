import { store } from "../data.js";
import {downloadManager, taskRemoval} from "../services/downloadManager.js";

const downloadMedia = async(req, res) => {
  try {
    const resultId = req.params.resultId;
    const{ season, episodes, subtitle} = req.body
    if(!resultId){
      return res.status(400).json({
        message: "You must search for a result first"
      })
    }
    if(!store.get("results").has(resultId)){
      return res.status(400).json({
        message: " Provide  a valid resutlId"
      })
    }
    const movie  = store.get("results").get(resultId);
    

    const seasons = movie.season

    if("season" in movie ){
      // Chekc if season exosts and runs season and episode validation
      if(Object.keys(seasons).length > 0){
        
        if(!seasons[season]){
          return res.status(400).json({
            message: "You must select one of the seasons available "
          })
        }
        let seasonSelcted = seasons[season]
        if(!Array.isArray(episodes)){
          return res.status(400).json({
            message: "It must be an array"
          })
        }
        if(episodes.length <= 0){
          return res.status(400).json({
            message: "You must sselct an episode to download"
          })
        }
        if(!episodes.every(item => seasonSelcted.includes(item))){
          return res.status(400).json({
            message: "You muse select a valid epissode"
          })
        }
        
      }
    }

    // checks if subtitle exists and runs validation
    if("subtitles" in movie){
      if(subtitle){
        if(!movie.subtitles.includes(subtitle)){
          return res.status(400).json({
            message: " You must select one of the available subtitles"
          })
        }
      }
    }

    const queuedMovie = {
      title : movie.title,
      source : movie.source,
      season : season,
      episodes : episodes,
      subtitle : subtitle,
    }
    
   const download = await downloadManager(queuedMovie)
   return res.status(202).json({
    message : "Download requested accepeted",
    downloadrresult : download 
   })
  
  }catch(err){
    return res.status(500).json({
      message : `Internal server error : ${err}`
    })
  }
}

const downloadStatus = async(req, res) => {
  try{
    const downloadId = req.params.downloadId;
    const download = store.get("downloads").get(downloadId);
      if(!download){
        return res.status(404).json({
          message: "DownloadID is invalid use a valid downloadId"
        })
      }
      return res.status(200).json({
        message: "Download details is here",
        status : download.status,
        errorName : download.errorName,
        errorMessage : download.error
      })
  }catch(err){
    return res.status(500).json({
      message: `Internal Server Error ${err}`
    })
  }
}

const removeTask = async(req, res) => {
  try{
    const downloadId = req.params.downloadId;
    const isValid = store.get("downloads").has(downloadId)
    if(!isValid){
      return res.status(404).json({
        message : "Use a valid downloadId"
      })
    }

    const result =  await taskRemoval(downloadId)
    return res.status(200).json({
      message: "Task removed successfully",
      id : result
    })
  }catch(err){
    return res.status(500).json({
      message :`Internal Server error${err}`
    })
  }
}

export {
  downloadMedia,
  downloadStatus,
  removeTask
}