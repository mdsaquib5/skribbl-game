import { useGameConfig } from "../../context/GameContext";

const JoinRoomScreen = () => {
  const { inputName, inputRoom, setInputName, setInputRoom, handleJoin } =
    useGameConfig();

  return (
    <div className="h-screen bg-black flex items-center justify-center p-6">
      <div className="bg-slate-900 border border-slate-800 p-10 rounded-2xl shadow-2xl w-full max-w-md flex flex-col items-center">
        <h1 className="text-4xl font-black text-white mb-2 italic tracking-tighter mb-8">
          SKRIBBL
        </h1>
        <div className="w-full space-y-4">
          <input
            value={inputName}
            onChange={(e) => setInputName(e.target.value)}
            placeholder="Enter Avatar Name"
            className="w-full p-4 rounded-xl bg-slate-800 border border-slate-700 text-white text-center focus:ring-2 focus:ring-green-500 outline-none transition-all placeholder:text-slate-600"
          />
          <div className="h-px bg-slate-800 mx-10 my-6" />
          <button
            onClick={() => handleJoin("create")}
            className="w-full bg-green-600 hover:bg-green-500 text-white font-black p-4 rounded-xl shadow-lg transition-all active:scale-95 text-xs uppercase tracking-widest"
          >
            Create Private Room
          </button>
          <div className="flex gap-3">
            <input
              value={inputRoom}
              onChange={(e) => setInputRoom(e.target.value)}
              placeholder="Room Code"
              className="flex-1 p-4 rounded-xl bg-slate-800 border border-slate-700 text-white text-center text-xs focus:ring-2 focus:ring-green-500 outline-none"
            />
            <button
              onClick={() => handleJoin("join")}
              className="bg-slate-700 hover:bg-slate-600 text-white font-bold px-6 rounded-xl text-xs uppercase tracking-tighter transition-all"
            >
              Join
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JoinRoomScreen;
