import { IData } from "../IData";
import { InstanciedData } from "../InstanciedData";

export interface IObstacle extends IData {
    name: string;
    description: string;
    sprite: string; // Path to the obstacle's sprite image
    floors: number[]; // List of floor IDs
    isBlocking: boolean; // Indicates if the obstacle blocks movement
}

export interface ObstacleProps {}
export interface ObstacleServices {}

export class Obstacle extends InstanciedData<IObstacle, ObstacleProps, ObstacleServices> implements IObstacle {
    public name: string;
    public description: string;
    public sprite: string;
    public floors: number[];
    public isBlocking: boolean;

    constructor(data: IObstacle, props: ObstacleProps) {
        super(data, props);
        this.name = data.name;
        this.description = data.description;
        this.sprite = data.sprite;
        this.floors = data.floors;
        this.isBlocking = data.isBlocking;
    }

    async loadAll(services: ObstacleServices): Promise<void> {}

    static async create(obstacleData: IObstacle, props: ObstacleProps, services: ObstacleServices): Promise<Obstacle> {
        return InstanciedData.internCreate<IObstacle, ObstacleProps, ObstacleServices>(
            new Obstacle(obstacleData, props), services
        ) as Promise<Obstacle>;
    }
}
