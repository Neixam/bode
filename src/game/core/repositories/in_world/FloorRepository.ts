import { IFloor } from "../../data/in_world/Floor";
import { DataRepository } from "../DataRepository";

export class FloorRepository extends DataRepository<IFloor> {
    constructor() {
        super('in_world/floors');
    }

    isWalkable(id: number): boolean {
        const floor = this.findByIdCache(id);
        return floor ? floor.isWalkable : false;
    }
}