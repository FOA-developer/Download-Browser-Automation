import { useState, useEffect } from "react";
import city from "../assets/field.png";
import api from "../api/axios.js"
import Search from '../assets/search.svg'
import SearchBar from "./SearchBar";
import moviebox from "../assets/moviebox.png";
import Card from "./Card.jsx";
import Loading from "./Loading.jsx";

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

  useEffect(() => {
    const eventSource = new EventSource("http://localhost:5000/api/download/events");
      eventSource.onmessage = (event) => {
        try{
          const data = JSON.parse(event.data);
          setServerStatus((serverStatus) => {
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

  const searchMedia = async() => {
    try{
      setLoading(true)
      const res = await api.get("/search", {params: {
        source : source,
        title : title
      },
      timeout: 150000
      })
      setSearchResult(res.data.search)
      setLoading(false)
      setResultAvailable(true)
      setShowSource(false)
    }catch(err){
      console.log(err)
    }
  }



  return (
    <div className=" bg-center min-h-screen bg-cover flex flex-col justify-center items-center" style={{ backgroundImage: `url(${city})`}}>
      <div className="flex flex-col">
      { showSource && (
        <div>
          <h2 className={`text-3xl ${resultAvailable ? "mt-48" : "mt-0"}`}>Select a source to get your media from</h2>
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
      { resultAvailable && <Card result={searchResult} onSuccess={() => {console.log("ready")}}/>}
      { loading && <Loading isLoading={loading} />}
    </div>
  )
}

export default Home;