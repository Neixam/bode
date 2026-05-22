import { Save } from "../../../data/systems/Save";
import { DataService } from "../../DataService";

export class SaveService extends DataService<Save> {
    constructor() {
        super("systems/saves");
    }
}