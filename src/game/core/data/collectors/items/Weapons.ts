import { SkillType } from "../skills/Skills";
import { Equipment } from "./Equipment";

export interface Weapon extends Equipment {
    damageType: SkillType;
    element: Element;
    damageRange: {min: number, max: number};
    criticalChance: number;
    criticalMultiplier: number;
}