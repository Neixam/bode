import { useEffect, useState } from "react";
import { SYSTEMS_SERVICES } from "../../game/core/service/InstanceDataService";
import './LoadMenu.css';
import { Save } from "../../game/core/data/systems/Save";

export interface LoadMenuProps {
    onLoad: (save: Save) => void;
}

export default function LoadMenu({ onLoad }: LoadMenuProps) {
    const [currentSave, setCurrentSave] = useState<Save | undefined>(undefined);
    const [loadedSaves, setLoadedSaves] = useState<Save[]>([]);

    useEffect(() => {
        let isMounted = true;
        const loadSaves = async () => {
            const loadedSaves = await Promise.all([1, 2, 3].map(async saveId => 
                await SYSTEMS_SERVICES.saveService.findById(saveId, {})
                    .catch(error => {
                        console.error(`Error fetching save with ID ${saveId}:`, error);
                        return undefined;
                })
            ));

            if (isMounted) {
                setCurrentSave(loadedSaves[0]);
                setLoadedSaves(loadedSaves.filter((save): save is Save => save !== undefined));
            }
        };

        loadSaves();

        return () => {
            isMounted = false;
        };
    }, []);

    const handleSaveClick = (save: Save) => {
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