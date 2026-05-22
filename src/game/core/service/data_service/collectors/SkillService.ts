import type { Magical } from "../../../data/collectors/skills/Magical";
import type { Physical } from "../../../data/collectors/skills/Physical";
import { ASkill, Skill, SkillProps, SkillType } from "../../../data/collectors/skills/Skills";
import type { Status } from "../../../data/collectors/skills/Status";
import { SkillRepository } from "../../../repositories/collectors/SkillRepository";
import { IRepositories } from "../../DataService";
import { DataTypeService } from "../../DataTypeService";

export interface SkillRepositories extends IRepositories {
    skillRepository: SkillRepository;
}

export class SkillService extends DataTypeService<Skill, SkillRepositories, SkillProps> {
    constructor(
        skillRepository: SkillRepository
    ) {
        super({ 
            skillRepository
        }, "skills");
    }

    async internFindByIdAndType<U extends Skill>(
        id: number, 
        type: SkillType, 
        props: SkillProps
    ): Promise<U> {
        const skillData = await this.repositories.skillRepository.findByIdAndType<U>(id, type);
        if (!skillData) {
            throw new Error(`Skill with id ${id} and type ${type} not found`);
        }
        return ASkill.create(skillData, props, {}) as Promise<U>;
    }
}

export async function findSkillByIdAndType(id: number, type: SkillType, service: SkillService): Promise<Physical | Magical | Status> {
    switch (type) {
        case "physical":
            return service.findByIdAndType<Physical>(id, type, {});
        case "magical":
            return service.findByIdAndType<Magical>(id, type, {});
        case "status":
            return service.findByIdAndType<Status>(id, type, {});
        default:
            throw new Error(`Unknown skill type: ${type}`);
    }
}