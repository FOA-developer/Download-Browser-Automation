import {useState, useEffect} from "react";
import cardbox from "../assets/tan.png";
import cardinner from "../assets/tan_inlay.png";
import ProgressBar from "./ProgressBar";


const DownloadCard = ({task}) => {

  const hasSeason = Boolean(task.season)

  return (
    <div className="flex flex-col w-full max-w-xl mb-4" style={{ backgroundImage: `url(${cardinner})`}}>
      <div>
        <h3>{task.title}</h3>
        {hasSeason && <p>{task.season}-Episode{task.episode}</p>}
      </div>
      <div>
        {task.status}
      </div>
      <ProgressBar status={task.status} />
    </div>
  )
}

export default DownloadCard;