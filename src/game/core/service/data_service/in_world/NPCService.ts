import { NPC } from "../../../data/in_world/NPC";
import { DataService } from "../../DataService";

export class NPCService extends DataService<NPC> {
    constructor() {
        super('in_world/npcs');
    }
}
