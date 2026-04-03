import {
  createContext,
  Dispatch,
  FC,
  ReactNode,
  SetStateAction,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { toast } from "react-hot-toast";
import axios from "axios";
import useGameStore from "../store/useGameStore";
import CONST from "../constants/app.constants";
import ENV from "../constants/env";

type GameContextType = {
  inputName: string;
  setInputName: Dispatch<SetStateAction<string>>;
  inputRoom: string;
  setInputRoom: Dispatch<SetStateAction<string>>;
  isLobby: boolean;
  setIsLobby: Dispatch<SetStateAction<boolean>>;
  handleJoin: (type: "create" | "join") => Promise<void>;
  startNow: () => void;
};

const GameContext = createContext<GameContextType | undefined>(undefined);

const GameProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const {
    socket,
    roomId,
    initializeSocket,
    setPlayerInfo,
    updateGameState,
    addMessage,
  } = useGameStore();

  const [inputName, setInputName] = useState("");
  const [inputRoom, setInputRoom] = useState("");
  const [isLobby, setIsLobby] = useState(true);

  const handleJoin = async (type: "create" | "join") => {
    if (!inputName.trim()) {
      toast.error("Enter your name!");
    }

    const apiUrl = ENV.BACKEND_URL;

    const url =
      type === "create"
        ? `${apiUrl}/create-room`
        : `${apiUrl}/join-room`;

    const body =
      type === "create"
        ? { username: inputName }
        : { username: inputName, roomId: inputRoom };

    try {
      const { data } = await axios.post(url, body);

      setPlayerInfo({
        username: inputName,
        roomId: data.roomId,
        userId: data.userId,
      });

      const s = initializeSocket();

      s.emit(CONST.SOCKET_EVENTS.JOIN_ROOM, {
        roomId: data.roomId,
        name: inputName,
      });
    } catch (error: any) {
      const msg =
        error.response?.data?.message ||
        error.message ||
        "Failed to join room";

      toast.error(msg);
    }
  };

  const startNow = () => {
    socket?.emit(CONST.SOCKET_EVENTS.START_GAME, { roomId });
  };

  useEffect(() => {
    if (!socket) return;

    const EVENTS = CONST.SOCKET_EVENTS;

    socket.on(EVENTS.PLAYER_JOINED, (data) => {
      updateGameState({ players: data.players });

      addMessage({
        system: true,
        text: `${data.player.name} joined the room!`,
      });
    });

    socket.on(EVENTS.GAME_STARTED_BROADCAST, () => {
      setIsLobby(false);
      updateGameState({ isGameStarted: true });
    });

    socket.on(EVENTS.ROUND_START, (data) => {
      updateGameState({
        currentDrawerId: data.drawerId,
        currentDrawerName: data.drawerName,
        round: data.round,
        wordLength: data.wordLength,
        word: "",
        isRoundOver: false,
        revealedWord: "",
      });

      addMessage({
        system: true,
        text: `Round ${data.round} started! ${data.drawerName} is drawing.`,
      });
    });

    socket.on(EVENTS.YOUR_WORD, (data) => {
      updateGameState({ word: data.word });
    });

    socket.on(EVENTS.TIMER_TICK, (data) => {
      updateGameState({ timer: data.time });
    });

    socket.on(EVENTS.GUESS_RESULT, (data) => {
      addMessage({
        system: true,
        text: `${data.playerName} guessed the word!`,
      });
    });

    socket.on(EVENTS.CHAT_MESSAGE, (data) => {
      addMessage({
        playerName: data.playerName,
        text: data.text,
      });
    });

    socket.on(EVENTS.ROUND_END, (data) => {
      updateGameState({ 
        players: data.scores,
        isRoundOver: true,
        revealedWord: data.word
      });

      addMessage({
        system: true,
        text: `Round Over! Word was: ${data.word}`,
      });
    });

    socket.on(EVENTS.GAME_OVER, (data) => {
      updateGameState({
        winner: data.winner,
        isGameStarted: false,
      });
    });

    socket.on(EVENTS.ERROR, (data) => {
      toast.error(data.message);
    });

    return () => {
      Object.values(EVENTS).forEach((event) => {
        socket.off(event);
      });
    };
  }, [socket, updateGameState, addMessage]);

  const value = useMemo(
    () => ({
      inputName,
      setInputName,
      inputRoom,
      setInputRoom,
      isLobby,
      setIsLobby,
      handleJoin,
      startNow,
    }),
    [inputName, inputRoom, isLobby, socket, roomId]
  );

  return (
    <GameContext.Provider value={value}>
      {children}
    </GameContext.Provider>
  );
};

export default GameProvider;

export const useGameConfig = () => {
  const context = useContext(GameContext);

  if (!context) {
    throw new Error("useGameConfig must be used inside GameProvider");
  }

  return context;
};