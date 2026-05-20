import { Statistics } from "../../types/Statistics";

export interface Monster {
    id: number;
    name: string;
    description: string;
    sprite: string;
    baseStatistics: Statistics;
    baseExperience: number;
    lootsTree: number;
    baseCash: number;
    equipmentTree: number;
    morphology: string;
    abilities: number[];
    skillsTree: number;
}