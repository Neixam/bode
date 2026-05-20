import { Skill } from "./Skills";

export interface Physical extends Skill {
    type: "physical";
    cooldown: number;
}