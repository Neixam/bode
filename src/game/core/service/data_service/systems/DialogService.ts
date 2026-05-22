import { Dialog, DialogProps } from "../../../data/systems/Dialog";
import { DialogRepository } from "../../../repositories/systems/DialogRepository";
import { DataService, IRepositories } from "../../DataService";

export interface DialogRepositories extends IRepositories {
    dialogRepository: DialogRepository;
}

export class DialogService extends DataService<Dialog, DialogRepositories, DialogProps> {
    constructor(dialogRepository: DialogRepository) {
        super({ dialogRepository }, "systems/dialogs");
    }

    async internFindById(id: number, props: DialogProps): Promise<Dialog> {
        const dialogData = await this.repositories.dialogRepository.findById(id);
        if (!dialogData) {
            throw new Error(`Dialog with id ${id} not found`);
        }
        return Dialog.create(dialogData, props, this.repositories);
    }
}