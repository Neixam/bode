import { ISkill, ASkill } from "./Skills";

export interface IPhysical extends ISkill {
    type: "physical";
    cooldown: number;
}

export interface PhysicalProps {}

export interface PhysicalServices {}

export class Physical extends ASkill<PhysicalProps, PhysicalServices> implements IPhysical {
    public type: "physical" = "physical";
    public cooldown: number;

    constructor(data: IPhysical, props: PhysicalProps) {
        super(data, props);
        this.cooldown = data.cooldown;
    }

    async loadAll(services: PhysicalServices): Promise<void> {}
}