import { INPC } from "../../data/in_world/NPC";
import { DataRepository } from "../DataRepository";

export class NPCRepository extends DataRepository<INPC> {
    constructor() {
        super('in_world/npcs');
    }
}
