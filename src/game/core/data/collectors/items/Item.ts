import { IDataServices, ITypedData } from "../../IData";
import { IProps } from "../../InstanciedData";
import { TypedInstanciedData } from "../../TypedInstanciedData";
import type { Consumable, ConsumableProps, ConsumableServices, IConsumable } from "./Consumable";
import type { Equipment, EquipmentProps, EquipmentServices, IEquipment } from "./Equipment";
import type { IKeyItem, KeyItem, KeyItemProps, KeyItemServices } from "./KeyItem";
import type { ISalable, Salable, SalableProps, SalableServices } from "./Salable";
import type { IWeapon, Weapon } from "./Weapons";

export type ItemType = "consumables" | "key" | "salable"
    | "equipment/head" | "equipment/body" | "equipment/legs"
    | "equipment/feet" | "equipment/weapon" | "equipment/hands";

export interface IItem extends ITypedData {
    name: string;
    description: string;
    sprite: string;
    type: ItemType;
}

type ItemServices = ConsumableServices | KeyItemServices | SalableServices | EquipmentServices;
export type ItemProps = ConsumableProps | KeyItemProps | SalableProps | EquipmentProps;

export abstract class AItem<Props extends IProps, Services extends IDataServices> extends TypedInstanciedData<ItemType, Props, Services> implements IItem {
    public name: string;
    public description: string;
    public sprite: string;

    constructor(data: IItem, props: Props) {
        super(data, props);
        this.name = data.name;
        this.description = data.description;
        this.sprite = data.sprite;
    }

    static async create(
        data: IItem,
        props: ItemProps,
        services: ItemServices
    ): Promise<Item> {
        return new Promise(async (resolve, reject) => {
            try {
                let item: Item;
                switch (data.type) {
                    case "consumables": {
                        const { Consumable } = await import("./Consumable");
                        item = new Consumable(data as IConsumable, props as ConsumableProps);
                        await item.loadAll(services as ConsumableServices);
                        break;
                    }
                    case "key": {
                        const { KeyItem } = await import("./KeyItem");
                        item = new KeyItem(data as IKeyItem, props as KeyItemProps);
                        await item.loadAll(services as KeyItemServices);
                        break;
                    }
                    case "salable": {
                        const { Salable } = await import("./Salable");
                        item = new Salable(data as ISalable, props as SalableProps);
                        await item.loadAll(services as SalableServices);
                        break;
                    }
                    case "equipment/weapon": {
                        const { Weapon } = await import("./Weapons");
                        item = new Weapon(data as IWeapon, props as EquipmentProps);
                        await item.loadAll(services as EquipmentServices);
                        break;
                    }
                    case "equipment/head":
                    case "equipment/body":
                    case "equipment/legs":
                    case "equipment/feet":
                    case "equipment/hands": {
                        const { Equipment } = await import("./Equipment");
                        item = new Equipment(data as IEquipment, props as EquipmentProps);
                        await item.loadAll(services as EquipmentServices);
                        break;
                    }
                    default:
                        throw new Error(`Unknown item type: ${data.type}`);
                }
                resolve(item);
            } catch (error) {
                reject(error);
            }
        });
    }
}

export type Item = Consumable | KeyItem | Salable | Equipment | Weapon;