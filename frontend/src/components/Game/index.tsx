import { useGameConfig } from "../../context/GameContext";
import useGameStore from "../../store/useGameStore";
import GameplayScreen from "./GameplayScreen";
import JoinRoomScreen from "./JoinRoomScreen";
import LobbyScreen from "./LobbyScreen";
import WinnerScreen from "./WinnerScreen";

const Game = () => {
  const { socket, winner } = useGameStore();
  const { isLobby } = useGameConfig();

  switch (true) {
    case !socket:
      return <JoinRoomScreen />;
    case isLobby:
      return <LobbyScreen />;
    case !!winner:
      return <WinnerScreen />;
    default:
      return <GameplayScreen />;
  }
};

export default Game;
