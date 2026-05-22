import { Save, SaveProps } from "../../../data/systems/Save";
import { SaveRepository } from "../../../repositories/systems/SaveRepository";
import { DataService, IRepositories } from "../../DataService";
import { COLLECTORS_SERVICES } from "../../InstanceDataService";

export interface SaveRepositories extends IRepositories {
    saveRepository: SaveRepository;
}

export class SaveService extends DataService<Save, SaveRepositories, SaveProps> {
    constructor(saveRepository: SaveRepository) {
        super({ saveRepository }, "systems/saves");
    }

    async internFindById(id: number, props: SaveProps): Promise<Save> {
        const saveData = await this.repositories.saveRepository.findById(id);
        if (!saveData) {
            throw new Error(`Save with id ${id} not found`);
        }
        return Save.create(saveData, props, {
            heroService: COLLECTORS_SERVICES.heroService,
        });
    }
}