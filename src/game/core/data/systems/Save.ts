import { HeroService } from "../../service/data_service/collectors/HeroService";
import { Hero } from "../collectors/Hero";
import { IData } from "../IData";
import { InstanciedData } from "../InstanciedData";
import { EquipementIds } from "../trees/EquipmentTree";

export interface HeroSave {
    heroId: number;
    level: number;
    experience: number;
    equipment: EquipementIds;
}

export interface ISave extends IData {
    name: string;
    heroes: HeroSave[];
    currentHeroIndex: number;
    inventory: {
        items: {
            itemId: number;
            quantity: number;
            itemType: string;
        }[];
        cash: number;
    };
    progress: {
        completedBattles: number;
    };
    currentMap: string;
    position: {
        x: number;
        y: number;
    };
    resolvedInteractions: {
        interactionId: number;
        interactionType: string;
    }[];
    timestamp: number;
    playTime: number;
}

export interface SaveProps {}
export interface SaveServices {
    heroService: HeroService;
}

export class Save extends InstanciedData<ISave, SaveProps, SaveServices> implements ISave {
    private currentHero?: Hero;
    public name: string;
    public heroes: HeroSave[];
    public currentHeroIndex: number;
    public inventory: {
        items: {
            itemId: number;
            quantity: number;
            itemType: string;
        }[];
        cash: number;
    };
    public progress: {
        completedBattles: number;
    };
    public currentMap: string;
    public position: {
        x: number;
        y: number;
    };
    public resolvedInteractions: {
        interactionId: number;
        interactionType: string;
    }[];
    public timestamp: number;
    public playTime: number;


    private constructor(
        save: ISave,
        props: SaveProps
    ) {
        super(save, props);
        this.name = save.name;
        this.heroes = save.heroes;
        this.currentHeroIndex = save.currentHeroIndex;
        this.inventory = save.inventory;
        this.progress = save.progress;
        this.currentMap = save.currentMap;
        this.position = save.position;
        this.resolvedInteractions = save.resolvedInteractions;
        this.timestamp = save.timestamp;
        this.playTime = save.playTime;
    }

    static async create(
        save: ISave,
        props: SaveProps,
        saveServices: SaveServices
    ): Promise<Save> {
        return InstanciedData.internCreate<ISave, SaveProps, SaveServices>(
            new Save(save, props), saveServices
        ) as Promise<Save>;
    }

    async loadCurrentHero(heroService: HeroService): Promise<void> {
        const heroSave = this.heroes[this.currentHeroIndex];
        this.currentHero = await heroService.findById(heroSave.heroId, { level: heroSave.level, experience: heroSave.experience });
    }

    async loadAll(saveServices: SaveServices): Promise<void> {
        await this.loadCurrentHero(saveServices.heroService);
    }

    get CurrentHero(): Hero | undefined {
        return this.currentHero;
    }

    get CurrentMapPath(): string {
        return `/maps/${this.currentMap}.json`;
    }
}