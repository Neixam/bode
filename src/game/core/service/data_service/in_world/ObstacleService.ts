import { Obstacle, ObstacleProps } from "../../../data/in_world/Obstacle";
import { ObstacleRepository } from "../../../repositories/in_world/ObstacleRepository";
import { DataService } from "../../DataService";

export interface ObstacleRepositories {
    obstacleRepository: ObstacleRepository;
}

export class ObstacleService extends DataService<Obstacle, ObstacleRepositories, ObstacleProps> {
    constructor(
        obstacleRepository: ObstacleRepository
    ) {
        super({ 
            obstacleRepository
        }, "obstacles");
    }

    isBlocking(id: number): boolean {
        const obstacle = this.findByIdCache(id, {});
        return obstacle ? obstacle.isBlocking : false;
    }

    async internFindById(id: number, props: ObstacleProps): Promise<Obstacle> {
        const obstacleData = await this.repositories.obstacleRepository.findById(id);
        if (!obstacleData) {
            throw new Error(`Obstacle with id ${id} not found`);
        }
        return Obstacle.create(obstacleData, props, {});
    }
}