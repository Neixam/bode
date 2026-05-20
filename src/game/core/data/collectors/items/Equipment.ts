import { ItemStatistics } from "../../../types/Statistics";
import { Item } from "./Item";

export interface Equipment extends Item {
    statistics: ItemStatistics;
    effects?: string[];
    requiredLevel: number;
    rarity: "common" | "uncommon" | "rare" | "epic" | "legendary";
}