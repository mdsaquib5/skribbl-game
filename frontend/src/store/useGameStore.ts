import { create } from 'zustand';
import { Socket, io } from 'socket.io-client';
import ENV from "../constants/env";

interface GameState {
  username: string;
  roomId: string;
  userId: string;

  socket: Socket | null;
  players: any[];
  isGameStarted: boolean;
  currentDrawerId: string;
  currentDrawerName: string;
  round: number;
  word: string;
  wordLength: number;
  timer: number;
  messages: any[];
  winner: any | null;
  isRoundOver: boolean;
  revealedWord: string;

  setPlayerInfo: (data: { username: string; roomId: string; userId: string }) => void;
  initializeSocket: () => Socket;
  updateGameState: (data: Partial<GameState>) => void;
  addMessage: (msg: any) => void;
  resetGame: () => void;
}

const apiUrl = ENV.BACKEND_URL;

const useGameStore = create<GameState>((set) => ({
  username: '',
  roomId: '',
  userId: '',
  socket: null,
  players: [],
  isGameStarted: false,
  isRoundOver: false,
  revealedWord: '',
  currentDrawerId: '',
  currentDrawerName: '',
  round: 0,
  word: '',
  wordLength: 0,
  timer: 60,
  messages: [],
  winner: null,

  setPlayerInfo: (data) => set(data),

  initializeSocket: () => {
    const socket = io(apiUrl);
    set({ socket });
    return socket;
  },

  updateGameState: (data) => set(data),

  addMessage: (msg) => set((state) => ({ messages: [...state.messages, msg] })),

  resetGame: () => set({
    isGameStarted: false,
    players: [],
    round: 0,
    word: '',
    timer: 60,
    messages: [],
    winner: null,
  }),
}));


export default useGameStore; 