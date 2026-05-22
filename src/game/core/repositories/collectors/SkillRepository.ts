import { IMagical } from "../../data/collectors/skills/Magical";
import { IPhysical } from "../../data/collectors/skills/Physical";
import { ISkill, SkillType } from "../../data/collectors/skills/Skills";
import { IStatus } from "../../data/collectors/skills/Status";
import { DataTypeRepository } from "../DataTypeRepository";

export class SkillRepository extends DataTypeRepository<ISkill> {
    constructor() {
        super('collectors/skills');
    }
}

export async function findSkillByIdAndType(id: number, type: SkillType, repository: SkillRepository): Promise<IPhysical | IMagical | IStatus> {
    switch (type) {
        case "physical":
            return repository.findByIdAndType<IPhysical>(id, type);
        case "magical":
            return repository.findByIdAndType<IMagical>(id, type);
        case "status":
            return repository.findByIdAndType<IStatus>(id, type);
        default:
            throw new Error(`Unknown skill type: ${type}`);
    }
}