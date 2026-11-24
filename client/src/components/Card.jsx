import {useState} from "react";
import cardbox from "../assets/tan.png";
import cardinner from "../assets/tan_inlay.png";
import media from "../assets/media.png";
import arrow from "../assets/chevron-up.svg";
import filled from "../assets/filled-circle.svg";
import empty from "../assets/empty-circle.svg";
import arrowdown from "../assets/chevron-down.svg";
import api from "../api/axios";

const Card = ({result, onSuccess, id}) => {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState("Season 1");
  const [picked, setPicked] = useState([]);
  const [subtitle, setSubtitle] = useState(null);
  const [openDropdown, setOpenDropdown] = useState(false);

  const hasSeason = Boolean(result.season);         
  const episodes = result.season?.[selected] ?? []; 
  const allPicked = episodes.length > 0 && picked.length === episodes.length;


  const toggle = (episode) => {
      setPicked((prev) =>
        prev.includes(episode)
          ? prev.filter((g) => g !== episode)  // remove it
          : [...prev, episode]                 // add it
      );
  };   

  const requestDownload = async() => {
    try{
      const res = await api.post(`/download/${id}`, {
        season: selected,
        ...(hasSeason ? {
          season: selected,
          episodes: picked
        } : {})
      })

      if(res.data.message == "Download requested accepeted"){
        onSuccess()
      }
    }catch(err){
      console.log(err)
    }
  }

  return (
    <div className="flex flex-col p-5 w-full min-w-xl max-w-2xl mb-4" style={{ backgroundImage: `url(${cardbox})`}}>
      <div className="flex justify-between">
        <p className="uppercase text-lg">Media Found</p>
        <h2 className="uppercase">{result.source}</h2>
      </div>
      <div className="flex gap-7 items-center" style={{ backgroundImage: `url(${cardinner})`}}>
        <img src={media} className="w-32 h-32 "></img>
        <div className="flex flex-col gap=3">
          <h3 className="text-xl capitalize">{result.title}</h3>
          <p>From {result.source}</p>
        </div>
      </div>
      <div style={{ backgroundImage: `url(${cardinner})`}}>
       {hasSeason && 
        <button  type="button" onClick={() => {setOpen(!open);}} className="flex items-center justify-between text-xl w-full">{selected}
         <img className="w-6 h-6" src={open ? arrow : arrowdown}/>
        </button>
       }
       <div className="grid grid-cols-6 gap-2 p-2">
        {open && (
            Object.keys(result.season).map((seasonName) => (
              <div key={seasonName}>
              <button type="button" onClick={() => {setSelected(selected === seasonName ? null : seasonName);
                                        setPicked([])
                                        setOpen(false)}}
                                        className="relative px-3 py-1">{seasonName}
              {selected === seasonName && (
                <span className="absolute inset-0 border-4 border-black pointer-events-none"></span>
              )}
              </button>
              </div>
            )))}
        </div>
        {hasSeason && <div className="flex items-center justify-between w-full text-lg ">
          <p>Episodes</p>
          <button type="button" onClick={() => setPicked(allPicked ? [] : episodes)} className="flex items-center gap-2">Select All <img className="w-3 h-3" src={allPicked ? filled : empty}/></button>
        </div>
        }
        <ul className="grid grid-cols-5 p-4">
          {selected && episodes.map((episode) => {
             const isSelected = (episode) => picked.includes(episode);
             return (
             <li key={episode}>
               <button onClick={() => {toggle(episode)} } className="flex items-center gap-4">Episode {episode} <img className="w-3 h-3" src={isSelected(episode) ? filled : empty}/></button>
             </li>
             )
          })}
        </ul>
      </div>
      <div style={{ backgroundImage: `url(${cardinner})`}}>
        <p>Subtitles Avaiilable</p>
        <button type="button" onClick={() => {setOpenDropdown(!openDropdown);}} className="flex items-center justify-between w-full text-lg">Select Subtitle
         <img className="w-6 h-6" src={openDropdown ? arrowdown : arrow}/>
        </button>
        {openDropdown && (
          <div className="grid grid-cols-4 p-3">{
            result.subtitles.map((sub) => (
              <button type="button" key={sub} className="flex items-center gap-4" onClick={() => setSubtitle(subtitle === sub ? null : sub)}>
                <p>{sub.split("\n")[0]}</p>
                <img className="w-3 h-3" src={subtitle == sub ? filled : empty}/>
              </button>
            ))}
          </div>
        )}
      </div>
      <div style={{ backgroundImage: `url(${cardinner})`}} className="w-full flex justify-center">
        {hasSeason && <button type="button" onClick={() => requestDownload()} className="border-2 p-2 mt-7 mb-2 text-xl m-auto">Downloading {picked.length} media</button>}
        {!hasSeason && <button type="button" onClick={() => requestDownload()} className="border-2 p-2 mt-7 mb-2 text-xl m-auto">Download media</button>}
      </div>
    </div>
  
)}

export default Card;