import {useState, useEffect} from "react";
import cardinner from "../assets/tan_inlay.png";
import ProgressBar from "./ProgressBar";


const DownloadCard = ({task}) => {

  const hasSeason = Boolean(task.season)

  return (
    <div className="flex flex-col w-full max-w-xl mb-4 p-4 h-45" style={{ backgroundImage: `url(${cardinner})`}}>
      <div className="flex justify-between items-center">
        <h3 className="capitalize text-xl">{task.title}</h3>
        {hasSeason && <p className="text-xl">{task.season}-Episode {task.episode}</p>}
      </div>
      <div className="text-lg capitalize mt-4 mb-2">
        {task.status}
      </div>
      <ProgressBar status={task.status} />
    </div>
  )
}

export default DownloadCard;