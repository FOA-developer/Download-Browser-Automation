import { useState } from "react";
import city from "../assets/field.png";
import api from "../api/axios.js"
import Search from '../assets/search.svg'
import SearchBar from "./SearchBar";
import moviebox from "../assets/moviebox.png"


const images = [
  {
    id: "moviebox",
    src: moviebox,
    alt: "moviebox-icon"
  }
]


const Home = () => {

  const searchMedia = async() => {
    try{
      await api.get("/search", {params: {
        source : source,
        title : title
      }})
    }catch(err){
      console.log(err)
    }
  }

  const [source, setSource] = useState(null)
  const [title, setTitle] = useState("")


  return (
    <div className="bg-cover bg-center h-screen flex flex-col justify-center items-center" style={{ backgroundImage: `url(${city})`}}>
      <div className="flex flex-col">
       <h2 className="text-3xl">Select a source to get your media from</h2>
       <div className="grid grid-cols-2 p-4">
         {images.map((img) => {
          return <img src={img.src}
                  key={img.id}
                  value= {img.id}
                  onClick={() => setSource(img.id)}
                  />
              })}
       </div>
       {source && <p className="text-xl p-2 m-auto capitalize">{source} is selected</p>}
      </div>
     {source && 
      <div className="flex rounded-md w-full max-w-3xl justify-between border-white border-2">
         <SearchBar data={title} onChange={setTitle}/>
         <button onClick={() => searchMedia()}>
           <img src={Search} width="40" height="40" className="[image-rendering:pixelated] p-2" />
         </button>
      </div>
    }
    </div>
  )
}

export default Home;