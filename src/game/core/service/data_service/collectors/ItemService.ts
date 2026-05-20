import { Consumable } from "../../../data/collectors/items/Consumable";
import { Equipment } from "../../../data/collectors/items/Equipment";
import { Item, ItemType } from "../../../data/collectors/items/Item";
import { KeyItem } from "../../../data/collectors/items/KeyItem";
import { Salable } from "../../../data/collectors/items/Salable";
import { Weapon } from "../../../data/collectors/items/Weapons";
import { DataTypeService } from "../../DataTypeService";

export class ItemService extends DataTypeService<Item> {
    constructor() {
        super('collectors/items');
    }
}

export async function findItemByIdAndType(id: number, type: ItemType, service: ItemService): Promise<Consumable | KeyItem | Salable | Equipment | Weapon> {
    switch (type) {
        case "consumables":
            return service.findByIdAndType<Consumable>(id, type);
        case "key":
            return service.findByIdAndType<KeyItem>(id, type);
        case "salable":
            return service.findByIdAndType<Salable>(id, type);
        case "equipment/weapon":
            return service.findByIdAndType<Weapon>(id, type);
        case "equipment/head":
        case "equipment/body":
        case "equipment/legs":
        case "equipment/feet":
        case "equipment/hands":
            return service.findByIdAndType<Equipment>(id, type);
        default:
            throw new Error(`Unknown item type: ${type}`);
    }
}