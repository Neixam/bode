import { IDataServices } from "../../IData";
import { InstanciedData, IProps } from "../../InstanciedData";
import { IItem, AItem } from "./Item";

export interface IConsumable extends IItem {
}

export interface ConsumableProps extends IProps {}
export interface ConsumableServices extends IDataServices {}

export class Consumable extends AItem<ConsumableProps, ConsumableServices> implements IConsumable {
    async loadAll(services: ConsumableServices): Promise<void> {}

    static async create(consumableData: IConsumable, props: ConsumableProps, services: ConsumableServices): Promise<Consumable> {
        return InstanciedData.internCreate<IConsumable, ConsumableProps, ConsumableServices>(
            new Consumable(consumableData, props), services
        ) as Promise<Consumable>;
    }
}