import { NPC, NPCProps } from "../../../data/in_world/NPC";
import { NPCRepository } from "../../../repositories/in_world/NPCRepository";
import { DataService, IRepositories } from "../../DataService";

export interface NPCRepositories extends IRepositories {
    npcRepository: NPCRepository;
}

export class NPCService extends DataService<NPC, NPCRepositories, NPCProps> {
    constructor(
        npcRepository: NPCRepository
    ) {
        super({ 
            npcRepository
        }, "npcs");
    }

    async internFindById(id: number, props: NPCProps): Promise<NPC> {
        const npcData = await this.repositories.npcRepository.findById(id);
        if (!npcData) {
            throw new Error(`NPC with id ${id} not found`);
        }
        return NPC.create(npcData, props, {});
    }
}
