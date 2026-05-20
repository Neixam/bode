import { SkillType } from "../collectors/skills/Skills";
import { Tree } from "./Tree";

export interface SkillsTree extends Tree {
    skills: {
        unlockLevel: number;
        typeSkill: SkillType;
        skillId: number;
    }[];
}