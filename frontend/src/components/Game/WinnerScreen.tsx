import { FaCrown } from "react-icons/fa6";
import useGameStore from "../../store/useGameStore";

const WinnerScreen = () => {
  const { winner } = useGameStore();

  return (
    <div className="fixed inset-0 z-50 bg-black flex items-center justify-center p-4 text-white">
      <div className="text-center">
        <FaCrown
          size={80}
          className="text-green-500 mx-auto mb-4 animate-bounce"
        />
        <h1 className="text-6xl font-black tracking-tighter mb-2 italic">
          GAME OVER
        </h1>
        <p className="text-4xl text-green-400 font-bold mb-8">
          Winner: {winner.name}
        </p>
        <button
          onClick={() => window.location.reload()}
          className="bg-green-600 hover:bg-green-500 text-white px-10 py-4 rounded-full font-black uppercase tracking-widest transition-all hover:scale-110 active:scale-95"
        >
          Main Menu
        </button>
      </div>
    </div>
  );
};

export default WinnerScreen;
