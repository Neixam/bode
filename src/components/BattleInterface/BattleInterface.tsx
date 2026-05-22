import { useState, useEffect } from "react";
import './BattleInterface.css';
import { Battle } from "../../game/core/data/systems/Battle";
import { random } from "../../game/core/types/Range";
import { InstanciedMonster } from "../../game/core/types/InstanciedMonster";
import { COLLECTORS_SERVICES } from "../../game/core/service/InstanceDataService";
import { DATA_SERVICES } from "../../game/core/service/InstanceDataService";

export const BattleInterface: React.FC<Battle> = ({
    monsters,
    background,
    battleMusic
}) => {
    const [isLoading, setIsLoading] = useState(true);

    const [monsterData, setMonsterData] = useState<InstanciedMonster[]>([]);

    useEffect(() => {
        const fetchMonsters = async () => {
            const data = await Promise.all(monsters.map(async ({monsterId, levelRange}) => {
                const monster = await COLLECTORS_SERVICES.monsterService.findById(monsterId);
                return await InstanciedMonster.create(
                    monster, 
                    random(levelRange), 
                    DATA_SERVICES.treeService, 
                    COLLECTORS_SERVICES.skillService, 
                    COLLECTORS_SERVICES.itemService
                );
            }));

            setMonsterData(data);
            setIsLoading(false);
        };
        fetchMonsters();
    }, [monsters]);

    return (
        <div className="battle-interface" style={{ backgroundImage: `url(/backgrounds/battle/${background})` }}>
            {isLoading ? (
                <div className="loading">Loading...</div>
            ) : (
                <>
                    <div className="monsters">
                        {monsterData.map((monster) => (
                            <div key={monster.id} className="monster">
                                <img src={`/sprites/npcs/${monster.sprite}`} alt={monster.name} className="monster-image" />
                                <div className="monster-info">
                                    <div className="monster-info-head">
                                        <span className="monster-name">{monster.name}</span>
                                        <span className="monster-level">Lv. {monster.level}</span>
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
                </>
            )}
        </div>
    );
}