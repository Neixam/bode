import { Tree } from "./Tree";

export interface EquipmentTree extends Tree {
    equipment: {
        unlockLevel: number;
        head?: number;
        body?: number;
        legs?: number;
        feet?: number;
        hands?: number;
        weapon?: number;
    }[];
}