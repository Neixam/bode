import Range from "../../../types/Range";

export type Element = "neutral" | "fire" | "ice" 
    | "electric" | "poison" | "psychic" | "ground"
    | "flying" | "water" | "light" | "dark";
export type SkillType = "physical" | "magical" | "status";

export interface Skill {
    id: number;
    name: string;
    description: string;
    sprite: string;
    element: Element;
    type: SkillType;
    damageRange: Range;
    criticalChance: number;
    criticalMultiplier: number;
}