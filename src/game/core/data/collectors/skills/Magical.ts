import { ISkill, ASkill } from "./Skills";

export interface IMagical extends ISkill {
    type: "magical";
    manaCost: number;
}

export interface MagicalProps {}
export interface MagicalServices {}

export class Magical extends ASkill<MagicalProps, MagicalServices> implements IMagical {
    public type: "magical" = "magical";
    public manaCost: number;

    constructor(data: IMagical, props: MagicalProps) {
        super(data, props);
        this.manaCost = data.manaCost;
    }

    async loadAll(services: MagicalServices): Promise<void> {}
}