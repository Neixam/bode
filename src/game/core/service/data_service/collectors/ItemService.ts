import type { Consumable } from "../../../data/collectors/items/Consumable";
import type { Equipment } from "../../../data/collectors/items/Equipment";
import { AItem, Item, ItemProps, ItemType } from "../../../data/collectors/items/Item";
import type { KeyItem } from "../../../data/collectors/items/KeyItem";
import type { Salable } from "../../../data/collectors/items/Salable";
import type { Weapon } from "../../../data/collectors/items/Weapons";
import { ItemRepository } from "../../../repositories/collectors/ItemRepository";
import { IRepositories } from "../../DataService";
import { DataTypeService } from "../../DataTypeService";

export interface ItemRepositories extends IRepositories {
    itemRepository: ItemRepository;
}

export class ItemService extends DataTypeService<Item, ItemRepositories, ItemProps> {
    constructor(
        itemRepository: ItemRepository
    ) {
        super({ 
            itemRepository
        }, "items");
    }

    async internFindByIdAndType<U extends Item>(
        id: number, 
        type: ItemType, 
        props: ItemProps
    ): Promise<U> {
        const itemData = await this.repositories.itemRepository.findByIdAndType<U>(id, type);
        if (!itemData) {
            throw new Error(`Item with id ${id} and type ${type} not found`);
        }
        return AItem.create(itemData, props, this.repositories) as Promise<U>;
    }
}

export async function findItemByIdAndType(id: number, type: ItemType, service: ItemService): Promise<Item> {
    switch (type) {
        case "consumables":
            return service.findByIdAndType<Consumable>(id, type, {});
        case "key":
            return service.findByIdAndType<KeyItem>(id, type, {});
        case "salable":
            return service.findByIdAndType<Salable>(id, type, {});
        case "equipment/weapon":
            return service.findByIdAndType<Weapon>(id, type, {});
        case "equipment/head":
        case "equipment/body":
        case "equipment/legs":
        case "equipment/feet":
        case "equipment/hands":
            return service.findByIdAndType<Equipment>(id, type, {});
        default:
            throw new Error(`Unknown item type: ${type}`);
    }
}