import { Direction } from "../../types/Direction";
import { Statistics } from "../../types/Statistics";
import { EquipementIds } from "../trees/EquipmentTree";

export interface Animation {
    direction: Direction;
    frames: string[];
}

export interface InWorldSprite {
    idle: Animation[];
    walk: Animation[];
}

export interface Hero {
    id: number;
    name: string;
    description: string;
    inWorldSprite: InWorldSprite;
    battleSprite: string;
    initialStatistics: Statistics;
    growthRates: Statistics;
    skillsTree: number;
    initialEquipment: EquipementIds;
}