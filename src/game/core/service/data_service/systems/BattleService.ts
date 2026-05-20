import { Battle } from "../../../data/systems/Battle";
import { DataService } from "../../DataService";

export class BattleService extends DataService<Battle> {
    constructor() {
        super('systems/battles');
    }
}