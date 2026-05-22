import { Tree } from "./Tree";

export interface EquipementIds {
    head?: number;
    body?: number;
    legs?: number;
    feet?: number;
    hands?: number;
    weapon?: number;
}

export interface EquipmentTree extends Tree {
    equipment: {
        unlockLevel: number;
        equipmentIds: EquipementIds;
    }[];
}