import cardinner from "../assets/tan_inlay.png";
import ProgressBar from "./ProgressBar";
import close from "../assets/close.svg"

const DownloadCard = ({task, onClick}) => {

  const hasSeason = Boolean(task.season)

  return (
    <div className="flex flex-col w-full max-w-xl mb-4 p-4 h-60" style={{ backgroundImage: `url(${cardinner})`}}>
      <div className="flex justify-between items-center">
        <h3 className="capitalize text-xl">{task.title}</h3>
        <img src={close} className="w-8 h-8" onClick={onClick}/>
      </div>
      {hasSeason && <p className="text-xl">{task.season}-Episode {task.episode}</p>}
      <div className="text-lg capitalize mt-4 mb-2">
        {task.status}
      </div>
      <ProgressBar status={task.status} />
    </div>
  )
}

export default DownloadCard;