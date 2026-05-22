import { EquipementIds } from "../trees/EquipmentTree";

export interface HeroSave {
    heroId: number;
    level: number;
    experience: number;
    equipment: EquipementIds;
}

export interface Save {
    id: number;
    name: string;
    heroes: HeroSave[];
    currentHeroIndex: number;
    inventory: {
        items: {
            itemId: number;
            quantity: number;
            itemType: string;
        }[];
        cash: number;
    };
    progress: {
        completedBattles: number;
    };
    currentMap: string;
    position: {
        x: number;
        y: number;
    };
    resolvedInteractions: {
        interactionId: number;
        interactionType: string;
    }[];
    timestamp: number;
    playTime: number;
}