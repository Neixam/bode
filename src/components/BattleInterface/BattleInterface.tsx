import { useMemo } from "react";
import './BattleInterface.css';
import { Battle } from "../../game/core/data/systems/Battle";

export interface BattleInterfaceProps {
    battle: Battle;
}

export const BattleInterface: React.FC<BattleInterfaceProps> = ({
    battle
}) => {
    const monsters = useMemo(() => {
        return battle.Monsters;
    }, [battle]);

    return (
        <div className="battle-interface" style={{ backgroundImage: `url(/backgrounds/battle/${battle.background})` }}>
            <div className="monsters">
                {monsters.map((monster) => (
                    <div key={monster.id * monster.props.level * Math.random()} className="monster">
                        <img src={`/sprites/npcs/${monster.sprite}`} alt={monster.name} className="monster-image" />
                        <div className="monster-info">
                            <div className="monster-info-head">
                                <span className="monster-name">{monster.name}</span>
                                <span className="monster-level">Lv. {monster.props.level}</span>
                            </div>
                            <div className="monster-health-bar">
                                <div className="monster-health-bar-fill" style={{ width: `${(monster.CurrentHealth || 0) / monster.Statistics?.health! * 100}%` }}></div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            <div className="battle-actions">
                <button className="action-button">Attack</button>
                <button className="action-button">Defend</button>
                <button className="action-button">Item</button>
                <button className="action-button">Run</button>
            </div>
        </div>
    );
}