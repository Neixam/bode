import { Floor } from "../../../data/in_world/Floor";
import { DataService } from "../../DataService";

export class FloorService extends DataService<Floor> {
    constructor() {
        super('in_world/floors');
    }

    isWalkable(id: number): boolean {
        const floor = this.findByIdCache(id);
        return floor ? floor.isWalkable : false;
    }
}