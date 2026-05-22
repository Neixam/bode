import { FloorRepository } from "./FloorRepository";
import { NPCRepository } from "./NPCRepository";
import { ObstacleRepository } from "./ObstacleRepository";

export interface InWorldRepositories {
    obstacles: ObstacleRepository;
    floors: FloorRepository;
    npcs: NPCRepository;
}