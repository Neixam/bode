import { Hero, HeroProps } from "../../../data/collectors/Hero";
import { HeroRepository } from "../../../repositories/collectors/HeroRepository";
import { DataService, IRepositories } from "../../DataService";
import { COLLECTORS_SERVICES, DATA_SERVICES } from "../../InstanceDataService";

export interface HeroRepositories extends IRepositories {
    heroRepository: HeroRepository;
}

export class HeroService extends DataService<Hero, HeroRepositories, HeroProps> {
    constructor(
        heroRepository: HeroRepository
    ) {
        super({ 
            heroRepository 
        }, "hero");
    }

    async internFindById(id: number, props: HeroProps): Promise<Hero> {
        const heroData = await this.repositories.heroRepository.findById(id);
        if (!heroData) {
            throw new Error(`Hero with id ${id} not found`);
        }
   
        return Hero.create(heroData, props, {
            treeService: DATA_SERVICES.treeService,
            skillService: COLLECTORS_SERVICES.skillService,
            itemService: COLLECTORS_SERVICES.itemService,
        });
    }
}