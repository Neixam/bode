import './App.css';
import Game from './components/Game/Game';
import LoadMenu from './components/LoadMenu/LoadMenu';
import { GameState } from './game/core/GameState';
import { InstanciedSave } from './game/core/types/InstanciedSave';
import { useState } from 'react';

function App() {
  const [gameState, setGameState] = useState<GameState>(GameState.LOAD_MENU);
  const [currentSave, setCurrentSave] = useState<InstanciedSave | undefined>(undefined);

  switch (gameState) {
    case GameState.LOAD_MENU:
      return (<LoadMenu onLoad={save => {
        setCurrentSave(save);
        setGameState(GameState.LOADING);
      }}/>);
    case GameState.LOADING:
    case GameState.IN_GAME:
      return (<Game currentSave={currentSave} onNewState={setGameState} getState={() => gameState} />);
  }
}

export default App;
