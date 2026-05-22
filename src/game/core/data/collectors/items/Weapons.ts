import Range from "../../../types/Range";
import { SkillType } from "../skills/Skills";
import { Equipment } from "./Equipment";

export interface Weapon extends Equipment {
    damageType: SkillType;
    element: Element;
    damageRange: Range;
    criticalChance: number;
    criticalMultiplier: number;
}