import { useState, useEffect } from "react";

const SIZE = 96;   // 32px frames shown at 3x
const SPEED = 280; // running speed in pixels per second

// frameMs: how long each frame shows. ms: how long the action lasts (0 = decided by distance)
const ACTIONS = {
  jump:    { img: "/cat-jump.png",    frames: 1, frameMs: 100, ms: 700 },
  sit:     { img: "/cat-sit.png",     frames: 1, frameMs: 100, ms: 2500 },
  lick:    { img: "/cat-lick.png",    frames: 9, frameMs: 140, ms: 4500 },
  stretch: { img: "/cat-stretch.png", frames: 4, frameMs: 350, ms: 2800 },
  run:     { img: "/cat-run.png",     frames: 8, frameMs: 90,  ms: 0 },
  sleep:   { img: "/cat-sleep.png",   frames: 2, frameMs: 700, ms: 9000 },
};

const ROUTINE = ["jump", "sit", "lick", "stretch", "run", "sleep"];

const HomeCat = () => {
  const [step, setStep] = useState(0);
  const [x, setX] = useState(100);
  const [facing, setFacing] = useState(1); // 1 = right, -1 = left
  const [runMs, setRunMs] = useState(0);

  const name = ROUTINE[step];
  const a = ACTIONS[name];

  useEffect(() => {
    let ms = ACTIONS[name].ms;

    if (name === "run") {
      const target = Math.random() * (window.innerWidth - SIZE);
      ms = (Math.abs(target - x) / SPEED) * 1000;
      setRunMs(ms);
      setFacing(target > x ? 1 : -1);
      setX(target);
    }

    const id = setTimeout(() => {
      setStep((prev) => (prev + 1) % ROUTINE.length);
    }, ms);

    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  return (
    <>
      <style>{`
        @keyframes cat-frames { to { background-position: var(--end) 0; } }
        @keyframes cat-jump {
          0%, 100% { transform: translateY(0); }
          50%      { transform: translateY(-80px); }
        }
      `}</style>

      {/* outer: slides left and right */}
      <div
        className="pointer-events-none fixed -bottom-5 left-0 z-40 motion-reduce:hidden"
        style={{
          transform: `translateX(${x}px)`,
          transition: name === "run" ? `transform ${runMs}ms linear` : "none",
        }}
      >
        {/* middle: the jump arc */}
        <div style={{ animation: name === "jump" ? "cat-jump 0.7s ease-out" : "none" }}>
          {/* inner: steps through the frames and flips direction */}
          <div
            style={{
              width: SIZE,
              height: SIZE,
              backgroundImage: `url(${a.img})`,
              backgroundSize: `${a.frames * SIZE}px ${SIZE}px`,
              imageRendering: "pixelated",
              transform: `scaleX(${facing})`,
              "--end": `-${a.frames * SIZE}px`,
              animation:
                a.frames > 1
                  ? `cat-frames ${a.frames * a.frameMs}ms steps(${a.frames}) infinite`
                  : "none",
            }}
          />
        </div>
      </div>
    </>
  );
};

export default HomeCat;