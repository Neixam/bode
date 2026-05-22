import Range from "../../../types/Range";
import { SkillType } from "../skills/Skills";
import { Equipment, EquipmentProps, IEquipment } from "./Equipment";

export interface IWeapon extends IEquipment {
    damageType: SkillType;
    element: Element;
    damageRange: Range;
    criticalChance: number;
    criticalMultiplier: number;
}

export class Weapon extends Equipment implements IWeapon {
    public damageType: SkillType;
    public element: Element;
    public damageRange: Range;
    public criticalChance: number;
    public criticalMultiplier: number;

    constructor(data: IWeapon, props: EquipmentProps) {
        super(data, props);
        this.damageType = data.damageType;
        this.element = data.element;
        this.damageRange = data.damageRange;
        this.criticalChance = data.criticalChance;
        this.criticalMultiplier = data.criticalMultiplier;
    }
}