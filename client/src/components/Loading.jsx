import {useState, useEffect} from "react";
import loader from "../assets/animation.svg";
import RunningCat from "./RunningCat";

const Messages = [
  "Searching...",
  "Gathering the details...",
  "Almost there...",
  "Good things take a moment...",
];

const Loading = ({isLoading}) => {

  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (!isLoading) return;

    setIndex(0);
    const id = setInterval(() => {
      setIndex((prev) => (prev + 1) % Messages.length);
    },4000)

    return () => clearInterval(id);
  } , [isLoading])

  if (!isLoading) return null;

  return (
    <div className="fixed inset-0 z-9999 flex items-center justify-center bg-black/85">
      <div className="flex flex-col items-center text-center">
        <img src={loader} alt="Loading..." className="w-32 h-32 mb-4" />
        <p className="text-white">{Messages[index]}</p>
      </div>
      <RunningCat />
    </div>
  )
}

export default Loading;