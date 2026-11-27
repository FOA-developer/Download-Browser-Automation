import { useState, useEffect } from "react";
import blue from "../assets/blue.png";
import red from "../assets/red.png";
import grey from "../assets/grey.png";

const TOTAL = 18;


const SCHEDULE = [
  { after: 0, blocks: 3 , message: 1},
  { after: 10, blocks: 4 , message: 2},
  { after: 30, blocks: 5 , message: 3},
  { after: 50, blocks: 6, message: 3},
];

const Messages = [
  "Waiting for an available download slot",
  "Currently downloading file this might take a while",
  "Watch the cat while you wait for your downlaod",
  "Almost done....",
  "Download is finished check your donwloads folder"
]

const ProgressBar = ({ status }) => {
  const [filled, setFilled] = useState(0);
  const [step, setStep] = useState(0)

  useEffect(() => {
    // new job or restart: begin from empty
    if (status === "queued" || status === "started") {
      setFilled(0);
    }

    // only "started" runs timers; the other statuses are handled in the render
    if (status !== "started") return;

    // one timer per schedule entry, keep every id so we can stop them
    const ids = SCHEDULE.map(({ after, blocks, message }) =>
      setTimeout(() => {
        setFilled((prev) => Math.min(prev + blocks, TOTAL - 1));
        setStep(message);
      }, after * 1000)
    );

    // cleanup: cancel any timers that haven't fired yet
    return () => ids.forEach((id) => clearTimeout(id));
  }, [status]);


  let text = Messages[step];
        if (status === "queued") text = Messages[0];
        else if (status === "finished") text = Messages[4];
        else if (status === "failed") text = "Download failed. Please try again later.";
        else if(status === "cancelled") text = "Download cancelled";

  return (
    <div className="flex flex-col">
       <div className="flex gap-1" role="progressbar" aria-label={`Status: ${status}`}>
        {Array.from({ length: TOTAL }).map((_, i) => {
          let src = grey;

          if (status === "failed") src = red;
          else if (status === "finished" || i < filled) src = blue;

          const pulse = status === "queued" && i === 0 ? "animate-pulse" : "";
          
          return (
              <img
                key={i}
                src={src}
                alt="progress bar"
                className={`w-6 h-8 ${pulse}`}
                style={{ imageRendering: "pixelated" }}
              />
          );  
        })}
      </div>
      <p className="text-black text-lg mt-2">{text}</p>
    </div>

  );
};

export default ProgressBar;