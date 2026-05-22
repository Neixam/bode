import { Floor, FloorProps } from "../../../data/in_world/Floor";
import { FloorRepository } from "../../../repositories/in_world/FloorRepository";
import { DataService, IRepositories } from "../../DataService";

export interface FloorRepositories extends IRepositories {
    floorRepository: FloorRepository;
}

export class FloorService extends DataService<Floor, FloorRepositories, FloorProps> {
    constructor(floorRepository: FloorRepository) {
        super({ floorRepository }, "floors");
    }

    async internFindById(id: number, props: FloorProps): Promise<Floor> {
        const floorData = await this.repositories.floorRepository.findById(id);
        if (!floorData) {
            throw new Error(`Floor with id ${id} not found`);
        }
        return Floor.create(floorData, props, {});
    }

    isWalkable(id: number): boolean {
        const floor = this.findByIdCache(id, {});
        return floor ? floor.isWalkable : false;
    }
}