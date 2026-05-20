export interface NPC {
    id: number;
    name: string;
    sprite: string; // Path to the npc's sprite image
    description: string;
    floors: number[]; // List of floor IDs where this npc can appear
    dialogId?: number; // Optional dialog ID for interactions
    battleId?: number; // Optional battle ID for interactions
    storeId?: number; // Optional store ID for interactions
}