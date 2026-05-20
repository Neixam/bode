import { Skill } from "./Skills";

export interface Status extends Skill {
    type: "status";
    effect: string;
    duration: number;
}