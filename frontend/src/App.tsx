import GameProvider from "./context/GameContext";
import Game from "./components/Game";

const App = () => {
  return (
    <GameProvider>
      <Game />
    </GameProvider>
  );
};

export default App;
