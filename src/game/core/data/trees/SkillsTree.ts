import { SkillService } from "../../service/data_service/collectors/SkillService";
import { Skill, SkillType } from "../collectors/skills/Skills";
import { IDataServices } from "../IData";
import { IProps } from "../InstanciedData";
import { ITree, ATree } from "./Tree";

export interface ISkillsTree extends ITree {
    skills: {
        unlockLevel: number;
        typeSkill: SkillType;
        skillId: number;
    }[];
}

export interface SkillsTreeProps extends IProps {}
export interface SkillsTreeServices extends IDataServices {
    skillService: SkillService;
}

export class SkillsTree extends ATree<SkillsTreeProps, SkillsTreeServices> implements ISkillsTree {
    public skills: {
        unlockLevel: number;
        typeSkill: SkillType;
        skillId: number;
    }[];
    private skillsInstancied: Map<number, Skill> = new Map();

    constructor(data: ISkillsTree, props: SkillsTreeProps) {
        super(data, props);
        this.skills = data.skills;
    }

    async loadAll(services: SkillsTreeServices): Promise<void> {
        const { skillService } = services;
        for (const skillNode of this.skills) {
            const skill = await skillService.findByIdAndType<Skill>(skillNode.skillId, skillNode.typeSkill, {});
            if (skill) {
                this.skillsInstancied.set(skillNode.unlockLevel, skill);
            }
        }
    }

    public getAllSkillsByLevel(level: number): Skill[] {
        let result: Skill[] = [];

        this.skillsInstancied.forEach((skill, unlockLevel) => {
            if (unlockLevel <= level) {
                result.push(skill);
            }
        });
        return result;
    }

    public get AllSkills(): Map<number, Skill> {
        return this.skillsInstancied;
    }
}