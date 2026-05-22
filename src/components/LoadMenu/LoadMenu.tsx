import { useEffect, useState } from "react";
import { COLLECTORS_SERVICES, DATA_SERVICES, SYSTEMS_SERVICES } from "../../game/core/service/InstanceDataService";
import { InstanciedSave } from "../../game/core/types/InstanciedSave";
import './LoadMenu.css';

export interface LoadMenuProps {
    onLoad: (save: InstanciedSave) => void;
}

export default function LoadMenu({ onLoad }: LoadMenuProps) {
    const [currentSave, setCurrentSave] = useState<InstanciedSave | undefined>(undefined);
    const [loadedSaves, setLoadedSaves] = useState<InstanciedSave[]>([]);

    useEffect(() => {
        const loadSaves = async () => {
            const loadedSaves = await Promise.all([1, 2, 3].map(async saveId => 
                await SYSTEMS_SERVICES.saveService.findById(saveId)
                    .then(save => InstanciedSave.create(save, DATA_SERVICES.treeService, COLLECTORS_SERVICES.skillService, COLLECTORS_SERVICES.itemService, COLLECTORS_SERVICES.heroService))
                    .catch(error => {
                        console.error(`Error fetching save with ID ${saveId}:`, error);
                        return undefined;
                })
            ));

            setCurrentSave(loadedSaves[0]);
            setLoadedSaves(loadedSaves.filter((save): save is InstanciedSave => save !== undefined));
        };

        loadSaves();

    }, []);

    const handleSaveClick = (save: InstanciedSave) => {
        onLoad(save);
    }

    return (
        <div className="load-menu">
            <h1>Load Menu</h1>
            <p>Here you can load your saved games.</p>
            <div className="saves">
                {loadedSaves.map(save => (
                    <div key={save.id} onClick={() => handleSaveClick(save)} onMouseEnter={() => setCurrentSave(save)} onBlur={() => setCurrentSave(undefined)} className={`save-container${currentSave?.id === save.id ? " selected" : ""}`}>
                        <span className="save-name">{save.name}</span>
                        <span className="save-timestamp">{new Date(save.timestamp).toLocaleString()}</span>
                        <span className="save-playtime">{Math.floor(save.playTime / 60)}h {save.playTime % 60}m</span>
                    </div>
                ))}
            </div>
        </div>
    );
}