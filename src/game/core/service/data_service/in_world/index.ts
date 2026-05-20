import { FloorService } from "./FloorService";
import { NPCService } from "./NPCService";
import { ObstacleService } from "./ObstacleService";


export interface InWorldServices {
    obstacles: ObstacleService;
    floors: FloorService;
    npcs: NPCService;
}