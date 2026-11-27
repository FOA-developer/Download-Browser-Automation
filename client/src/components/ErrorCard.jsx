import cardinner from "../assets/tan_inlay.png";
import close from "../assets/close.svg"

const ErrorCard = ({errorData, onClick}) => {
  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-md flex items-center justify-center">
      <div className="relative z-10 w-100 h-60" style={{ backgroundImage: `url(${cardinner})`}}>
        <div className="flex justify-between items-center p-4">
          <h3 className="text-2xl font-bold text-red-800">Error</h3>
          <img src={close} className="w-8 h-8" onClick={onClick}/>
        </div>
        <div className="flex justify-center flex-col p-4">
        <h3 className="text-xl text-red-800">{errorData.code}</h3>
        <p className="text-xl text-black">{errorData.message}</p>
        </div>
      </div>
    </div>
  )
}

export default ErrorCard;