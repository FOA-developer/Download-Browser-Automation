import { useState, useEffect } from "react";
import city from "../assets/field.png";
import api from "../api/axios.js"
import Search from '../assets/search.svg'
import SearchBar from "./SearchBar";
import moviebox from "../assets/moviebox.png";
import Card from "./Card.jsx";
import Loading from "./Loading.jsx";
import DownloadCard from "./DownloadCard.jsx";
import ErrorCard from "./ErrorCard.jsx";
import HomeCat  from "./HomeCat.jsx";

const images = [
  {
    id: "moviebox",
    src: moviebox,
    alt: "moviebox-icon"
  }
]


const Home = () => {
  const [source, setSource] = useState(null)
  const [title, setTitle] = useState("")
  const [searchResult, setSearchResult] = useState(null)
  const [resultAvailable, setResultAvailable] = useState(false)
  const [showSource, setShowSource] = useState(true)
  const [loading, setLoading] = useState(false)
  const [serverStatus, setServerStatus] = useState([])
  const [resultId, setResultId] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);
  const hasTasks = serverStatus.length > 0;
 
  useEffect(() => {
    const eventSource = new EventSource("http://localhost:5000/api/download/event");
      eventSource.onmessage = (event) => {
        try{
          const data = JSON.parse(event.data);
          setServerStatus((serverStatus) => {
            if(data.status == "cancelled"){
              return serverStatus.filter(
                task => task.downloadId !== data.downloadId
              );
            }
            const exists =  serverStatus.some(item => item.downloadId === data.downloadId)
            if(exists){
              return serverStatus.map((item) => item.downloadId === data.downloadId ? data : item)
            }
            return [...serverStatus, data];
          })

        }catch(err){
          console.log(err)
        }
      }

      eventSource.onerror = (event) => {
         console.error("SSE connection error:", event);
         if (eventSource.readyState === EventSource.CONNECTING) {
          console.log("SSE disconnected. Attempting to reconnect...");
        } else if (eventSource.readyState === EventSource.CLOSED) {
          console.log("SSE connection closed.");
        }
      }

      return () => {
        eventSource.close();
      }
    }, [])
    console.log("Downloads in React:", serverStatus);

  const searchMedia = async() => {
    try{
      setLoading(true)
      setErrorMessage(null)
      const res = await api.get("/search", {params: {
        source : source,
        title : title
      },
      timeout: 150000
      })
      setSearchResult(res.data.search)
      setResultId(res.data.id)
      setResultAvailable(true)
      setShowSource(false)
    }catch(err){
      const errorData = err.response?.data;
      setErrorMessage(errorData)
      console.log(err)
    }finally{
      setLoading(false)
    }
  }

  const deleteMedia = async(downloadId) => {
    try{
      const res = await api.delete(`/download/delete/${downloadId}`)
      const id =  res.data.id
      setServerStatus(previous =>
        previous.filter(task => task.downloadId !== id)
      );
    }catch(err){
      console.log(`error ${err}`)
    }
  }



  return (
    <div className=" bg-center min-h-screen bg-cover flex flex-col justify-center items-center" style={{ backgroundImage: `url(${city})`}}>
      <div className="flex flex-col">
      { showSource && (
        <div>
          <h2 className={`text-3xl ${resultAvailable ? "mt-36" : "mt-0"}`}>Select a source to get your media from</h2>
          <div className="grid grid-cols-2 p-4">
            {images.map((img) => {
              return <img src={img.src}
                      key={img.id}
                      value= {img.id}
                      onClick={() => setSource(img.id)}
                      />
                  })}
          </div>
        </div>) } 
       {source && <p className="text-xl p-2 m-auto capitalize">{source} is selected</p>}
      </div>
      {source && 
        <div className="flex rounded-md w-full max-w-3xl m-5 justify-between border-white border-2" onClick={() => {setShowSource(true)}}>
          <SearchBar data={title} onChange={setTitle}/>
          <button onClick={() => {searchMedia();
                           }}>
            <img src={Search} width="40" height="40" className="[image-rendering:pixelated] p-2" />
          </button>
        </div>
      }
      <div className={`grid gap-6 ${hasTasks ? "grid-cols-2" : "grid-cols-1"}`}>
        <div>
         { resultAvailable && <Card result={searchResult} onSuccess={() => {console.log("result avvailable in card")}} id={resultId}/>}
        </div>
        <div>
          {hasTasks &&  serverStatus.map((download) => {
              return <DownloadCard task={download} key={download.downloadId} onClick={() => deleteMedia(download.downloadId)}/>
            })}
        </div>
      </div>
      { loading && <Loading isLoading={loading} />}
      {errorMessage && <ErrorCard onClick={() => {setErrorMessage(null)}} errorData={errorMessage}/>}
      <HomeCat />
    </div>
  )
}

export default Home;