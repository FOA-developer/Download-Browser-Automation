import emitter from "../services/downloadEvents.js";
import { store } from "../data.js";

const downloadEvent = (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders()

  const handler = (task) => {
    const data = {
      downloadId : task.downloadId,
      status : task.status,
      errorName : task.errorName,
      errorMessage : task.error,
      title : task.title,
      season : task.season,
      episode : task.episode
    }
    res.write(`data: ${JSON.stringify(data)}\n\n`)
  }

  emitter.on("downloadUpdated" , handler)

  const downloads = store.get("downloads")
  for(const download of downloads.values()){
    handler(download)
  }

  res.on("close", () => {
    emitter.off("downloadUpdated", handler);
  });
  
}  

export default downloadEvent;