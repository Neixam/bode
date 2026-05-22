import { IObstacle } from "../../data/in_world/Obstacle";
import { DataRepository } from "../DataRepository";

export class ObstacleRepository extends DataRepository<IObstacle> {
    constructor() {
        super('in_world/obstacles');
    }

    isBlocking(id: number): boolean {
        const obstacle = this.findByIdCache(id);
        return obstacle ? obstacle.isBlocking : false;
    }
}