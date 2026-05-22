import { IData } from "../IData";
import { InstanciedData } from "../InstanciedData";

export interface IFloor extends IData {
    name: string;
    sprite: string; // Path to the floor's sprite image
    isWalkable: boolean; // Indique si le sol est praticable ou s'il bloque le passage
}

export interface FloorProps {}
export interface FloorServices {}

export class Floor extends InstanciedData<IFloor, FloorProps, FloorServices> implements IFloor {
    public name: string;
    public sprite: string;
    public isWalkable: boolean;

    constructor(data: IFloor, props: FloorProps) {
        super(data, props);
        this.name = data.name;
        this.sprite = data.sprite;
        this.isWalkable = data.isWalkable;
    }

    async loadAll(services: FloorServices): Promise<void> {}

    static async create(floorData: IFloor, props: FloorProps, services: FloorServices): Promise<Floor> {
       return InstanciedData.internCreate<IFloor, FloorProps, FloorServices>(
            new Floor(floorData, props), services
        ) as Promise<Floor>;
    }
}
