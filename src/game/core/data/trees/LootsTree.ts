import { ItemType } from "../collectors/items/Item";
import { Tree } from "./Tree";

export interface LootsTree extends Tree {
    loots: {
        unlockLevel: number;
        items: { itemId: number; typeItem: ItemType }[];
    }[];
}