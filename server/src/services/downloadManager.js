import {movieboxDownload} from "../sources/movieboxAdapter.js"
import customError from "../utils/customError.js";
import { store } from "../data.js";
import emitter from '../services/downloadEvents.js'

const source = {
  moviebox: movieboxDownload
}

const activeDownloads = [];
const downloadTask = store.get("downloads");
const abortController = new Map();

const downloadManager =  (queuedMovie) => {
  try{
    const queuedDownload = {}
    const requests = []
    if(queuedMovie.episodes ==  undefined){
      // download taks for a nomral movie 
      queuedDownload.title = queuedMovie.title;
      queuedDownload.status = "queued";
      queuedDownload.downloadId = crypto.randomUUID()
      queuedDownload.source = queuedMovie.source;
      if(queuedMovie.subtitle != undefined){
        queuedDownload.subtitle = queuedMovie.subtitle
      }
      store.get("downloads").set(queuedDownload.downloadId, queuedDownload)
      requests.push(queuedDownload.downloadId)
      emitter.emit("downloadUpdated", queuedDownload)
    }else{
      const episodes = queuedMovie.episodes;
      episodes.forEach((episode) => {
        const episodeTask = {}
        episodeTask.title = queuedMovie.title;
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
        emitter.emit("downloadUpdated", episodeTask)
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
        const controller = new AbortController();
        abortController.set(task.downloadId, controller);
        emitter.emit("downloadUpdated", task)
       taskExecution(task, controller.signal)
      }
    }
  }
}

const taskExecution = async(task, signal) => {
  try{
    if(task.source == "moviebox"){
      await source.moviebox(task, signal)
      task.status = "finished"
      emitter.emit("downloadUpdated", task)
    }
  }catch(err){
    if(signal.aborted){
      task.status = "cancelled"
    }else{
      task.status = "failed"
      task.error = err.message;
      task.errorName = err.name
      console.error("Download failed:", err);
      emitter.emit("downloadUpdated", task)
    }
  }finally{
    const index = activeDownloads.findIndex(item => item == task)
      if(task.status == "cancelled"){
        emitter.emit("downloadUpdated", task)
        downloadTask.delete(task.downloadId)
        abortController.delete(task.downloadId);
        if(index !== -1){
          activeDownloads.splice(index, 1)
        }
      }
      if(task.status == "finished" || task.status == "failed"){
        if(index !== -1){
          activeDownloads.splice(index, 1)
        }
      }
      processQueue();
  }
    
}

const taskRemoval = async(downloadId) => {
  const task =  downloadTask.get(downloadId);
  if(task.status == "finished" || task.status == "failed" || task.status == "queued"){
    downloadTask.delete(downloadId)
    return task.downloadId
  }
  if(task.status == "started"){
    const controller = abortController.get(downloadId);
    controller.abort();
    return downloadId
  }
  
}

export {
  downloadManager,
  taskRemoval
}