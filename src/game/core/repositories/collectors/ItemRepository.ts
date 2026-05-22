import { IConsumable } from "../../data/collectors/items/Consumable";
import { IEquipment } from "../../data/collectors/items/Equipment";
import { IItem, ItemType } from "../../data/collectors/items/Item";
import { IKeyItem } from "../../data/collectors/items/KeyItem";
import { ISalable } from "../../data/collectors/items/Salable";
import { IWeapon } from "../../data/collectors/items/Weapons";
import { DataTypeRepository } from "../DataTypeRepository";

export class ItemRepository extends DataTypeRepository<IItem> {
    constructor() {
        super('collectors/items');
    }
}

export async function findItemByIdAndType(id: number, type: ItemType, repository: ItemRepository): Promise<IConsumable | IKeyItem | ISalable | IEquipment | IWeapon> {
    switch (type) {
        case "consumables":
            return repository.findByIdAndType<IConsumable>(id, type);
        case "key":
            return repository.findByIdAndType<IKeyItem>(id, type);
        case "salable":
            return repository.findByIdAndType<ISalable>(id, type);
        case "equipment/weapon":
            return repository.findByIdAndType<IWeapon>(id, type);
        case "equipment/head":
        case "equipment/body":
        case "equipment/legs":
        case "equipment/feet":
        case "equipment/hands":
            return repository.findByIdAndType<IEquipment>(id, type);
        default:
            throw new Error(`Unknown item type: ${type}`);
    }
}