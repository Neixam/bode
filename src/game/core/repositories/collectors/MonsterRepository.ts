import { IMonster } from "../../data/collectors/Monster";
import { DataRepository } from "../DataRepository";

export class MonsterRepository extends DataRepository<IMonster> {
    constructor() {
        super('collectors/monsters');
    }
}