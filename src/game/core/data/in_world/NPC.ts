import { IData } from "../IData";
import { InstanciedData } from "../InstanciedData";

export interface INPC extends IData {
    name: string;
    sprite: string; // Path to the npc's sprite image
    description: string;
    floors: number[]; // List of floor IDs where this npc can appear
    dialogId?: number; // Optional dialog ID for interactions
    battleId?: number; // Optional battle ID for interactions
    storeId?: number; // Optional store ID for interactions
}

export interface NPCProps {}
export interface NPCServices {}

export class NPC extends InstanciedData<INPC, NPCProps, NPCServices> implements INPC {
    public name: string;
    public sprite: string;
    public description: string;
    public floors: number[];
    public dialogId?: number;
    public battleId?: number;
    public storeId?: number;

    constructor(data: INPC, props: NPCProps) {
        super(data, props);
        this.name = data.name;
        this.sprite = data.sprite;
        this.description = data.description;
        this.floors = data.floors;
        this.dialogId = data.dialogId;
        this.battleId = data.battleId;
        this.storeId = data.storeId;
    }

    async loadAll(services: NPCServices): Promise<void> {}

    static async create(npcData: INPC, props: NPCProps, services: NPCServices): Promise<NPC> {
        return InstanciedData.internCreate<INPC, NPCProps, NPCServices>(
            new NPC(npcData, props), services
        ) as Promise<NPC>;
    }
}