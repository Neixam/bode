import { Save, HeroSave } from "../data/systems/Save";
import { HeroService } from "../service/data_service/collectors/HeroService";
import { ItemService } from "../service/data_service/collectors/ItemService";
import { SkillService } from "../service/data_service/collectors/SkillService";
import { TreeService } from "../service/data_service/TreeService";
import { InstanciedHero } from "./InstanciedHero";

export class InstanciedSave implements Save {
    private currentHero?: InstanciedHero;

    private constructor(
        public id: number,
        public name: string,
        public heroes: HeroSave[],
        public currentHeroIndex: number,
        public inventory: {
            items: {
                itemId: number;
                quantity: number;
                itemType: string;
            }[];
            cash: number;
        },
        public progress: {
            completedBattles: number;
        },
        public currentMap: string,
        public position: {
            x: number;
            y: number;
        },
        public resolvedInteractions: {
            interactionId: number;
            interactionType: string;
        }[],
        public timestamp: number,
        public playTime: number
    ) {}

    static fromSave(save: Save): InstanciedSave {
        return new InstanciedSave(
            save.id,
            save.name,
            save.heroes,
            save.currentHeroIndex,
            save.inventory,
            save.progress,
            save.currentMap,
            save.position,
            save.resolvedInteractions,
            save.timestamp,
            save.playTime
        );
    }

    static async create(save: Save, treeService: TreeService, skillService: SkillService, itemService: ItemService, heroService: HeroService): Promise<InstanciedSave> {
        const instanciedSave = InstanciedSave.fromSave(save);
        await instanciedSave.loadAll(treeService, skillService, itemService, heroService);
        return instanciedSave;
    }

    async loadCurrentHero(treeService: TreeService, skillService: SkillService, itemService: ItemService, heroService: HeroService): Promise<void> {
        const heroSave = this.heroes[this.currentHeroIndex];
        const heroData = await heroService.findById(heroSave.heroId);
        if (heroData) {
            this.currentHero = await InstanciedHero.create(
                heroData,
                heroSave.level,
                heroSave.experience,
                treeService,
                skillService,
                itemService
            );
        }
    }

    async loadAll(treeService: TreeService, skillService: SkillService, itemService: ItemService, heroService: HeroService): Promise<void> {
        await this.loadCurrentHero(treeService, skillService, itemService, heroService);
    }

    get CurrentHero(): InstanciedHero | undefined {
        return this.currentHero;
    }

    get CurrentMapPath(): string {
        return `/maps/${this.currentMap}.json`;
    }
}