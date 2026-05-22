import { IDialog } from "../../data/systems/Dialog";
import { DataRepository } from "../DataRepository";

export class DialogRepository extends DataRepository<IDialog> {
    constructor() {
        super('systems/dialogs');
    }
}