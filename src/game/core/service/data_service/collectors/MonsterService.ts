import { Monster, MonsterProps } from "../../../data/collectors/Monster";
import { MonsterRepository } from "../../../repositories/collectors/MonsterRepository";
import { DataService, IRepositories } from "../../DataService";
import { COLLECTORS_SERVICES, DATA_SERVICES } from "../../InstanceDataService";

export interface MonsterRepositories extends IRepositories {
    monsterRepository: MonsterRepository;
}

export class MonsterService extends DataService<Monster, MonsterRepositories, MonsterProps> {
    constructor(
        monsterRepository: MonsterRepository
    ) {
        super({ 
            monsterRepository
        }, "monsters");
    }

    async internFindById(id: number, props: MonsterProps): Promise<Monster> {
        const monsterData = await this.repositories.monsterRepository.findById(id);
        if (!monsterData) {
            throw new Error(`Monster with id ${id} not found`);
        }

        return Monster.create(monsterData, props, {
            treeService: DATA_SERVICES.treeService,
            skillService: COLLECTORS_SERVICES.skillService,
            itemService: COLLECTORS_SERVICES.itemService,
        });
    }
}