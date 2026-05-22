import { ItemType } from "../collectors/items/Item";
import { Tree } from "./Tree";

export interface Loot {
    itemId: number;
    typeItem: ItemType;
    quantity: number;
}
interface LootNode {
    unlockLevel: number;
    items: Loot[];
}

export interface LootsTree extends Tree {
    loots: LootNode[];
}