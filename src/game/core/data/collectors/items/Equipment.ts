import { ItemStatistics } from "../../../types/Statistics";
import { IDataServices } from "../../IData";
import { InstanciedData, IProps } from "../../InstanciedData";
import { AItem, IItem } from "./Item";

export interface IEquipment extends IItem {
    statistics: ItemStatistics;
    effects?: string[];
    requiredLevel: number;
    rarity: "common" | "uncommon" | "rare" | "epic" | "legendary";
}

export interface EquipmentProps extends IProps {}
export interface EquipmentServices extends IDataServices {}

export class Equipment extends AItem<EquipmentProps, EquipmentServices> implements IEquipment {
    public statistics: ItemStatistics;
    public effects?: string[]
    public requiredLevel: number;
    public rarity: "common" | "uncommon" | "rare" | "epic" | "legendary";

    constructor(data: IEquipment, props: EquipmentProps) {
        super(data, props);
        this.statistics = data.statistics;
        this.effects = data.effects;
        this.requiredLevel = data.requiredLevel;
        this.rarity = data.rarity;
    }

    async loadAll(services: EquipmentServices): Promise<void> {}

    static async create(equipmentData: IEquipment, props: EquipmentProps, services: EquipmentServices): Promise<Equipment> {
        return InstanciedData.internCreate<IEquipment, EquipmentProps, EquipmentServices>(
            new Equipment(equipmentData, props), services
        ) as Promise<Equipment>;
    }
}