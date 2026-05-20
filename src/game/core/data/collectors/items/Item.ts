export type ItemType = "consumables" | "key" | "salable"
    | "equipment/head" | "equipment/body" | "equipment/legs"
    | "equipment/feet" | "equipment/weapon" | "equipment/hands";

export interface Item {
    id: number;
    name: string;
    description: string;
    sprite: string;
    type: ItemType;
}