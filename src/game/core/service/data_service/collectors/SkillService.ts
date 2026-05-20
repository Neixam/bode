import { Magical } from "../../../data/collectors/skills/Magical";
import { Physical } from "../../../data/collectors/skills/Physical";
import { Skill, SkillType } from "../../../data/collectors/skills/Skills";
import { Status } from "../../../data/collectors/skills/Status";
import { DataTypeService } from "../../DataTypeService";

export class SkillService extends DataTypeService<Skill> {
    constructor() {
        super('collectors/skills');
    }
}

export async function findSkillByIdAndType(id: number, type: SkillType, service: SkillService): Promise<Physical | Magical | Status> {
    switch (type) {
        case "physical":
            return service.findByIdAndType<Physical>(id, type);
        case "magical":
            return service.findByIdAndType<Magical>(id, type);
        case "status":
            return service.findByIdAndType<Status>(id, type);
        default:
            throw new Error(`Unknown skill type: ${type}`);
    }
}