import { useState, useEffect } from "react";
import { Monster } from "../../game/core/data/collectors/Monster";
import { MonsterService } from "../../game/core/service/data_service/collectors/MonsterService";
import './BattleInterface.css';

export interface BattleProps {
    monsters: number[];
}

export const BattleInterface: React.FC<BattleProps> = ({
    monsters,
}) => {
    const monsterService = new MonsterService();
    const [monsterData, setMonsterData] = useState<Monster[]>([]);

    useEffect(() => {
        const fetchMonsters = async () => {
            const data = await Promise.all(monsters.map(id => monsterService.findById(id)));
            setMonsterData(data);
        };
        fetchMonsters();
    }, [monsters]);

    return (
        <div className="battle-interface">
            {monsterData.map(monster => (
                <div key={monster.id} className="monster">
                    <img src={`/sprites/npcs/${monster.sprite}`} alt={monster.name} className="monster-image" />
                    <span className="monster-name">{monster.name}</span>
                </div>
            ))}
            <div className="battle-actions">

            </div>
        </div>
    );
}