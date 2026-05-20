import { Skill } from "./Skills";

export interface Magical extends Skill {
    type: "magical";
    manaCost: number;
}