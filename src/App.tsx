import { useEffect, useRef, useState } from 'react';
import './App.css';
import { IsoEngine, type EngineDebugState } from './game/core/IsoEngine';
import { InteractionSystem, ResolvedInteraction } from './game/systems/InteractionSystem';
import { Dialog } from './game/core/data/systems/Dialog';
import { DialogInterface } from './components/DialogInterface';
import { Battle } from './game/core/data/systems/Battle';
import { BattleInterface } from './components/BattleInterface';

function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const interactionSystemRef = useRef<InteractionSystem | null>(null);
  const [interactionMessage, setInteractionMessage] = useState('');
  const [interactionQueue, setInteractionQueue] = useState<ResolvedInteraction[] | null>(null);
  const [debug, setDebug] = useState<EngineDebugState>({
    fps: 0,
    playerX: 0,
    playerZ: 0,
    tileX: 0,
    tileY: 0,
    pathLength: 0,
  });

  useEffect(() => {
    if (!mountRef.current) {
      return;
    }

    let isDisposed = false;
    let engine: IsoEngine | null = null;

    interactionSystemRef.current = new InteractionSystem({
      onDialog: (interaction) => {
        setInteractionMessage(`Dialog: ${interaction.description}`);
        setInteractionQueue((prevQueue) => [...prevQueue ?? [], interaction]);
      },
      onBattle: (interaction) => {
        setInteractionMessage(`Battle: ${interaction.description}`);
        setInteractionQueue((prevQueue) => [...prevQueue ?? [], interaction]);
      },
    });

    void (async () => {
      engine = await IsoEngine.create({
        mount: mountRef.current as HTMLDivElement,
        onDebug: setDebug,
        onNPCInteract: (event) => {
          interactionSystemRef.current?.handleNPCInteraction(event);
        },
        mapUrl: '/maps/main-map.json',
      });

      if (isDisposed && engine) {
        engine.dispose();
      }
    })();

    return () => {
      isDisposed = true;
      interactionSystemRef.current = null;
      if (engine) {
        engine.dispose();
      }
    };
  }, []);

  const handleInteraction = (interaction: ResolvedInteraction) => {
    switch (interaction.kind) {
      case 'dialog':
        return handleDialog(interaction.content as Dialog);
      case 'battle':
        return handleBattle(interaction.content as Battle);
      default:
        return null;
    }
  }

  const handleDialog = (dialog: Dialog) => {
    return (<DialogInterface 
      name={dialog.name} 
      texts={dialog.texts}
      onClose={() => setInteractionQueue((prevQueue) => prevQueue ? prevQueue.slice(1) : null)}
      options={dialog.options} 
    />);
  }

  const handleBattle = (battle: Battle) => {
    return (
      <BattleInterface monsters={battle.monsters} />
    );
  }

  return (
    <div className="app-root">
      <div className="game-canvas" ref={mountRef} />
      <aside className="hud">
        <h1>Moteur Isometrique 3D</h1>
        <p>Deplacement: ZQSD / WASD / Fleches</p>
        <p>Clic: destination + pathfinding A*</p>
        <p>Interaction ennemi: touche E au contact</p>
        <p>FPS: {debug.fps}</p>
        <p>
          Position: x={debug.playerX.toFixed(2)} z={debug.playerZ.toFixed(2)}
        </p>
        <p>
          Tile: x={debug.tileX} y={debug.tileY} | chemin={debug.pathLength}
        </p>
        {interactionMessage ? <p>{interactionMessage}</p> : null}
      </aside>
      {interactionQueue && interactionQueue.length > 0 
        && (<aside className='event'>{handleInteraction(interactionQueue[0])}</aside>)}

    </div>
  );
}

export default App;
