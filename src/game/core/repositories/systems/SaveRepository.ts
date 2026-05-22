import { ISave } from "../../data/systems/Save";
import { DataRepository } from "../DataRepository";

export class SaveRepository extends DataRepository<ISave> {
    constructor() {
        super("systems/saves");
    }
}