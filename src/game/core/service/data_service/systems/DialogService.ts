import { Dialog } from "../../../data/systems/Dialog";
import { DataService } from "../../DataService";

export class DialogService extends DataService<Dialog> {
    constructor() {
        super('systems/dialogs');
    }
}