import { IDataServices } from "../../IData";
import { InstanciedData, IProps } from "../../InstanciedData";
import { IItem, AItem } from "./Item";

export interface ISalable extends IItem {}

export interface SalableProps extends IProps {}
export interface SalableServices extends IDataServices {}

export class Salable extends AItem<SalableProps, SalableServices> implements ISalable {
    constructor(data: ISalable, props: SalableProps) {
        super(data, props);
    }

    async loadAll(services: SalableServices): Promise<void> {}

    static async create(salableData: ISalable, props: SalableProps, services: SalableServices): Promise<Salable> {
        return InstanciedData.internCreate<ISalable, SalableProps, SalableServices>(
            new Salable(salableData, props), services
        ) as Promise<Salable>;
    }
}
