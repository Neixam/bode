import { ItemService } from "../../service/data_service/collectors/ItemService";
import { RegroupedEquipment } from "../../types/RegroupedEquipment";
import { Equipment } from "../collectors/items/Equipment";
import { ATree, ITree } from "./Tree";

export interface EquipementIds {
    head?: number;
    body?: number;
    legs?: number;
    feet?: number;
    hands?: number;
    weapon?: number;
}

export interface IEquipmentTree extends ITree {
    equipment: {
        unlockLevel: number;
        equipmentIds: EquipementIds;
    }[];
}

export interface EquipmentTreeProps {}
export interface EquipmentTreeServices {
    itemService: ItemService;
}

export class EquipmentTree extends ATree<EquipmentTreeProps, EquipmentTreeServices> implements IEquipmentTree {
    public equipment: {
        unlockLevel: number;
        equipmentIds: EquipementIds;
    }[];
    private allEquipment: Map<number, RegroupedEquipment> = new Map();

    constructor(data: IEquipmentTree, props: EquipmentTreeProps) {
        super(data, props);
        this.equipment = data.equipment;
    }


    async loadAll(services: EquipmentTreeServices): Promise<void> {
        const { itemService } = services;
        for (const { unlockLevel, equipmentIds } of this.equipment) {
            const regroupedEquipment: RegroupedEquipment = {};
            for (const [slot, itemId] of Object.entries(equipmentIds)) {
                if (itemId !== undefined) {
                    const item = await itemService.findByIdAndType<Equipment>(itemId, `equipment/${slot}`, {});
                    if (item) {
                        regroupedEquipment[slot as keyof EquipementIds] = item;
                    }
                }
            }
            this.allEquipment.set(unlockLevel, regroupedEquipment);
        }
    }

    public get AllEquipment(): Map<number, RegroupedEquipment> {
        return this.allEquipment;
    }

    public getEquipmentByLevel(level: number): RegroupedEquipment | undefined {
        let lastEquipment: RegroupedEquipment | undefined;
        this.allEquipment.forEach((equipment, unlockLevel) => {
            if (unlockLevel <= level) {
                lastEquipment = equipment;
            }
        });
        return lastEquipment;
    }
}