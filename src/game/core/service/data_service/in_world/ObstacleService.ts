import { Obstacle } from "../../../data/in_world/Obstacle";
import { DataService } from "../../DataService";

export class ObstacleService extends DataService<Obstacle> {
    constructor() {
        super('in_world/obstacles');
    }

    isBlocking(id: number): boolean {
        const obstacle = this.findByIdCache(id);
        return obstacle ? obstacle.isBlocking : false;
    }
}