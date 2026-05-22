import { ASkill, ISkill } from "./Skills";

export interface IStatus extends ISkill {
    type: "status";
    effect: string;
    duration: number;
}

export interface StatusProps {}
export interface StatusServices {}

export class Status extends ASkill<StatusProps, StatusServices> implements IStatus {
    public type: "status" = "status";
    public effect: string;
    public duration: number;

    constructor(data: IStatus, props: StatusProps) {
        super(data, props);
        this.effect = data.effect;
        this.duration = data.duration;
    }

    async loadAll(services: StatusServices): Promise<void> {
        throw new Error("Method not implemented.");
    }
}