import { useGameConfig } from "../../context/GameContext";
import useGameStore from "../../store/useGameStore";
import { FaCrown } from "react-icons/fa6";

const LobbyScreen = () => {
  const { socket, roomId, players } = useGameStore();
  const { startNow } = useGameConfig();

  return (
    <div className="h-screen bg-black flex items-center justify-center p-4">
      <div className="bg-slate-900 p-10 rounded-2xl shadow-2xl w-full max-w-md border border-slate-800">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-black text-white tracking-tighter">
            Waiting Room
          </h2>
          <span className="bg-slate-800 text-slate-300 text-[10px] font-black px-3 py-1 rounded-md uppercase tracking-widest border border-slate-700">
            {roomId}
          </span>
        </div>

        <div className="flex flex-col gap-3 mb-8">
          {players.map((p, i) => (
            <div
              key={i}
              className="flex justify-between items-center p-4 bg-slate-800 rounded-xl border border-slate-700"
            >
              <span className="font-bold flex items-center gap-2 text-slate-200">
                {p.name}{" "}
                {p.id === socket?.id && (
                  <span className="text-[10px] opacity-40 font-normal italic">
                    (You)
                  </span>
                )}
              </span>
              {p.isHost && (
                <span className="p-1 px-3 bg-green-900/40 text-green-400 text-[8px] font-black rounded-full uppercase flex items-center gap-1 border border-green-800/50">
                  <FaCrown size={10} /> Host
                </span>
              )}
            </div>
          ))}
        </div>

        <button
          onClick={startNow}
          className="w-full bg-green-600 hover:bg-green-500 text-white font-black p-4 rounded-xl shadow-lg transition-all active:scale-95 uppercase tracking-widest text-xs"
        >
          Start Game Now
        </button>
        <p className="text-[10px] text-center text-slate-500 mt-6 font-bold uppercase tracking-widest">
          At least 2 players required
        </p>
      </div>
    </div>
  );
};

export default LobbyScreen;
