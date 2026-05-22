import { IBattle } from "../../data/systems/Battle";
import { DataRepository } from "../DataRepository";

export class BattleRepository extends DataRepository<IBattle> {
    constructor() {
        super('systems/battles');
    }
}