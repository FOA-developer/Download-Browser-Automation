import {movieboxDownload} from "../sources/movieboxAdapter.js"
import customError from "../utils/customError.js";
import { store } from "../data.js";

const source = {
  moviebox: movieboxDownload
}

const activeDownloads = [];
const downloadTask = store.get("downloads");

const downloadManager =  (queuedMovie) => {
  try{
    const queuedDownload = {}
    const requests = []
    if(queuedMovie.episodes ==  undefined){
      // download taks for a nomral movie 
      queuedDownload.title = queuedMovie.title;
      queuedDownload.status = "queued";
      queuedDownload.downloadId = crypto.randomUUID()
      queuedDownload.source = queuedMovie.source
      queuedDownload.resolution = queuedMovie.resolution;
      if(queuedMovie.subtitle != undefined){
        queuedDownload.subtitle = queuedMovie.subtitle
      }
      store.get("downloads").set(queuedDownload.downloadId, queuedDownload)
      requests.push(queuedDownload.downloadId)
    }else{
      const episodes = queuedMovie.episodes;
      episodes.forEach((episode) => {
        const episodeTask = {}
        episodeTask.title = queuedMovie.title;
        episodeTask.resolution = queuedMovie.resolution;
        episodeTask.episode = episode,
        episodeTask.status = "queued";
        episodeTask.downloadId = crypto.randomUUID();
        episodeTask.source = queuedMovie.source
        episodeTask.season  = queuedMovie.season
        if(queuedMovie.subtitle != undefined){
          episodeTask.subtitle = queuedMovie.subtitle
        }
        store.get("downloads").set(episodeTask.downloadId, episodeTask);
        requests.push(episodeTask.downloadId)
      })
    }

     processQueue();
     return requests;
    
  }catch(err){
    throw new customError("Error occured", 500 )
  }
}

const processQueue = () => {
  for( const task of downloadTask.values()) {
    if(task.status == "queued"){
      if(activeDownloads.length < 3){
        activeDownloads.push(task)
        task.status =  "started"
       taskExecution(task)
      }
    }
  }
}

const taskExecution = async(task) => {
  try{
    if(task.source == "moviebox"){
      await source.moviebox(task)
      task.status = "finished"
    }
  }catch(err){
    task.status = "failed"
    task.error = err.message;
   console.error("Download failed:", err);
  }finally{
    const index = activeDownloads.findIndex(item => item == task)
      if(task.status == "finished" || task.status == "failed"){
        if(index !== -1){
          activeDownloads.splice(index, 1)
        }
      }
      processQueue();
  }
    
}

export {
  downloadManager
}