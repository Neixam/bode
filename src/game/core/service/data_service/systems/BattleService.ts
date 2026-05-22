import { Battle, BattleProps } from "../../../data/systems/Battle";
import { BattleRepository } from "../../../repositories/systems/BattleRepository";
import { DataService, IRepositories } from "../../DataService";
import { COLLECTORS_SERVICES } from "../../InstanceDataService";

export interface BattleRepositories extends IRepositories {
    battleRepository: BattleRepository;
}

export class BattleService extends DataService<Battle, BattleRepositories, BattleProps> {
    constructor(
        battleRepository: BattleRepository
    ) {
        super({ 
            battleRepository
        }, "battles");
    }

    async internFindById(id: number, props: BattleProps): Promise<Battle> {
        const battleData = await this.repositories.battleRepository.findById(id);
        if (!battleData) {
            throw new Error(`Battle with id ${id} not found`);
        }
        return Battle.create(battleData, props, {
            monsterService: COLLECTORS_SERVICES.monsterService,
        });
    }
}