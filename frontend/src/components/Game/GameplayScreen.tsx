import { HiUsers as Users } from "react-icons/hi2";
import { MdTimer as TimerIcon } from "react-icons/md";
import { Toaster } from "react-hot-toast";
import useGameStore from "../../store/useGameStore";
import GameCanvas from "../GameCanvas";
import Chat from "../Chat";

const GameplayScreen = () => {
  const { socket, players, currentDrawerId, currentDrawerName, round, timer } =
    useGameStore();

  return (
    <div className="h-screen bg-black font-sans flex flex-col p-4 gap-4 overflow-hidden">
      <div className="flex justify-between items-center bg-slate-900 p-4 px-8 rounded-2xl shadow-md border border-slate-800">
        <div className="flex items-center gap-6">
          <div className="flex flex-col">
            <span className="text-[9px] text-slate-500 font-black uppercase tracking-widest">
              Round
            </span>
            <span className="text-xl font-black text-white">{round} / 3</span>
          </div>
          <div className="h-8 w-px bg-slate-800" />
          <div className="flex items-center gap-3">
            <div className="bg-slate-800 p-2 rounded-xl border border-slate-700">
              <TimerIcon size={24} className="text-green-500" />
            </div>
            <div className="flex flex-col">
              <span className="text-[9px] text-slate-500 font-black uppercase tracking-widest">
                Time Remaining
              </span>
              <span
                className={`text-xl font-black ${
                  timer < 10 ? "text-red-500 animate-pulse" : "text-white"
                }`}
              >
                {timer}s
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right flex flex-col">
            <span className="text-[9px] text-slate-500 font-black uppercase tracking-widest">
              Current Turn
            </span>
            <span className="text-lg font-black text-green-500 italic uppercase tracking-tighter">
              {currentDrawerName}{" "}
              {socket?.id === currentDrawerId ? "(Drawing)" : ""}
            </span>
          </div>
          <div className="bg-slate-800 p-3 rounded-xl shadow-lg border border-slate-700">
            <Users className="text-white" />
          </div>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-[250px_1fr_320px] gap-6 overflow-hidden">
        <div className="bg-slate-900 rounded-2xl shadow-xl flex flex-col border border-slate-800 overflow-hidden">
          <div className="p-4 bg-slate-950 border-b border-slate-800 font-black text-slate-400 uppercase tracking-widest text-[10px]">
            Leaderboard
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {players
              .sort((a, b) => b.score - a.score)
              .map((p, i) => (
                <div
                  key={i}
                  className={`p-4 rounded-xl flex justify-between items-center transition-all ${
                    p.id === currentDrawerId
                      ? "bg-slate-800 border border-green-500/50"
                      : "bg-slate-800/40 border border-slate-800"
                  }`}
                >
                  <div className="flex flex-col">
                    <span
                      className={`font-bold transition-all ${
                        p.id === currentDrawerId
                          ? "text-green-400 text-lg"
                          : "text-slate-300 text-sm"
                      }`}
                    >
                      {p.name} {p.id === socket?.id ? "(Me)" : ""}
                    </span>
                    {p.id === currentDrawerId && (
                      <span className="text-[8px] font-black uppercase tracking-widest text-green-500/70 animate-pulse">
                        Now Drawing
                      </span>
                    )}
                  </div>
                  <span className="text-xl font-black text-white">
                    {p.score}
                  </span>
                </div>
              ))}
          </div>
        </div>

        <div className="flex flex-col h-full overflow-hidden">
          <GameCanvas />
        </div>

        <div className="flex flex-col h-full overflow-hidden">
          <Chat />
        </div>
      </div>
      <Toaster position="top-center" />
    </div>
  );
};

export default GameplayScreen;
