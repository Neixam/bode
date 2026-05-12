import React, { useEffect, useRef, useState } from 'react';
import './App.css';
import { IsoEngine, type EngineDebugState } from './game/core/IsoEngine';

function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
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

    void (async () => {
      engine = await IsoEngine.create({
        mount: mountRef.current as HTMLDivElement,
        onDebug: setDebug,
        mapUrl: '/maps/main-map.json',
      });

      if (isDisposed && engine) {
        engine.dispose();
      }
    })();

    return () => {
      isDisposed = true;
      if (engine) {
        engine.dispose();
      }
    };
  }, []);

  return (
    <div className="app-root">
      <div className="game-canvas" ref={mountRef} />
      <aside className="hud">
        <h1>Moteur Isometrique 3D</h1>
        <p>Deplacement: ZQSD / WASD / Fleches</p>
        <p>Clic: destination + pathfinding A*</p>
        <p>FPS: {debug.fps}</p>
        <p>
          Position: x={debug.playerX.toFixed(2)} z={debug.playerZ.toFixed(2)}
        </p>
        <p>
          Tile: x={debug.tileX} y={debug.tileY} | chemin={debug.pathLength}
        </p>
      </aside>
    </div>
  );
}

export default App;
