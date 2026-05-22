import { useRef, useState, useEffect } from "react";
import CONFIGURATION from "../../game/Config";
import { Battle } from "../../game/core/data/systems/Battle";
import { Dialog } from "../../game/core/data/systems/Dialog";
import { EngineDebugState, IsoEngine } from "../../game/core/IsoEngine";
import { InteractionSystem, ResolvedInteraction } from "../../game/systems/InteractionSystem";
import { BattleInterface } from "../BattleInterface";
import { DialogInterface } from "../DialogInterface";
import './Game.css';
import { InstanciedSave } from "../../game/core/types/InstanciedSave";
import { GameState } from "../../game/core/GameState";
import { random } from "../../game/core/types/Range";

export interface GameProps {
    currentSave?: InstanciedSave;
    onNewState: (newState: GameState) => void;
    getState: () => GameState;
}

const MIN_LOADING_DURATION_MS = 30_000; // 30 seconds

export default function Game({ currentSave, onNewState, getState }: GameProps) {
    const mountRef = useRef<HTMLDivElement | null>(null);
    const interactionSystemRef = useRef<InteractionSystem | null>(null);
    const [loadingProgress, setLoadingProgress] = useState(0);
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

    if (interactionQueue === null && CONFIGURATION.general.lockControls) {
        CONFIGURATION.general.lockControls = false;
    }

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
            onInteraction: (_) => CONFIGURATION.general.lockControls = true
        });

        void (async () => {
            engine = await IsoEngine.create({
                mount: mountRef.current as HTMLDivElement,
                onDebug: setDebug,
                onNPCInteract: (event) => {
                    interactionSystemRef.current?.handleNPCInteraction(event);
                },
                mapUrl: '/maps/main-map.json',
                currentSave: currentSave,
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
    }, [currentSave]);

    useEffect(() => {
        if (loadingProgress === 100) {
            onNewState(GameState.IN_GAME);

        }
        
        window.setTimeout(() => {
            if (loadingProgress < 100) {
                const progressJump = random({ min: 1, max: 5 }); // Simulate variable loading times for different assets
                setLoadingProgress((prev) => Math.min(prev + progressJump, 100));
            }
        }, MIN_LOADING_DURATION_MS / 100);

        return () => {
            // Cleanup if needed when component unmounts or loadingProgress changes
        };
    }, [loadingProgress, onNewState]);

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
            <BattleInterface {...battle} />
        );
    }

    const handleGameState = () => {
        switch (getState()) {
            case GameState.LOADING:
                return (
                    <aside className="game-loading">
                        <h1>Loading...</h1>
                        <div className="loading-bar">
                            <div className="loading-progress" style={{ width: `${loadingProgress}%` }} />
                        </div>
                    </aside>
                );
            case GameState.IN_GAME:
                return (<>
                    {CONFIGURATION.general.debugHUD && <aside className="hud">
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
                    </aside>}
                    {interactionQueue && interactionQueue.length > 0
                        && (<aside className='event'>{handleInteraction(interactionQueue[0])}</aside>)}
                </>);
        }
    }

    return (
        <div className="app-root">
            <div className="game-canvas" ref={mountRef} />
            {handleGameState()}
        </div>
    )
}
