import { Monster } from "../../../data/collectors/Monster";
import { DataService } from "../../DataService";

export class MonsterService extends DataService<Monster> {
    constructor() {
        super('collectors/monsters');
    }
}