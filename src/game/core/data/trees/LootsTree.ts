import { ItemService } from "../../service/data_service/collectors/ItemService";
import { Item, ItemType } from "../collectors/items/Item";
import { ITree, ATree } from "./Tree";

export interface Loot {
    itemId: number;
    typeItem: ItemType;
    quantity: number;
}
interface LootNode {
    unlockLevel: number;
    items: Loot[];
}

export interface ILootsTree extends ITree {
    loots: LootNode[];
}

export interface LootsTreeProps {}
export interface LootsTreeServices {
    itemService: ItemService;
}

export class LootsTree extends ATree<LootsTreeProps, LootsTreeServices> implements ILootsTree {
    public loots: LootNode[];
    private lootsInstancied: Map<number, {quantity: number, item: Item}[]> = new Map();

    constructor(data: ILootsTree, props: LootsTreeProps) {
        super(data, props);
        this.loots = data.loots;
    }

    async loadAll(services: LootsTreeServices): Promise<void> {
        const { itemService } = services;
        for (const lootNode of this.loots) {
            const instanciedLoots: {quantity: number, item: Item}[] = [];
            for (const loot of lootNode.items) {
                const item = await itemService.findByIdAndType<Item>(loot.itemId, loot.typeItem, {});
                if (item) {
                    instanciedLoots.push({ quantity: loot.quantity, item });
                }
            }
            this.lootsInstancied.set(lootNode.unlockLevel, instanciedLoots);
        }
    }

    public getLootsByLevel(level: number): {quantity: number, item: Item}[] {
        let lastLoots: {quantity: number, item: Item}[] = [];
        this.lootsInstancied.forEach((loots, unlockLevel) => {
            if (unlockLevel <= level) {
                lastLoots = loots;
            }
        });
        return lastLoots;
    }

    public get AllLoots(): Map<number, {quantity: number, item: Item}[]> {
        return this.lootsInstancied;
    }
}