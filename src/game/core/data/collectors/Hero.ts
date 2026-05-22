import { ItemService } from "../../service/data_service/collectors/ItemService";
import { SkillService } from "../../service/data_service/collectors/SkillService";
import { TreeService } from "../../service/data_service/TreeService";
import { Direction } from "../../types/Direction";
import { RegroupedEquipment } from "../../types/RegroupedEquipment";
import { Statistics } from "../../types/Statistics";
import { IDataServices } from "../IData";
import { InstanciedData, IProps } from "../InstanciedData";
import { EquipementIds } from "../trees/EquipmentTree";
import { SkillsTree } from "../trees/SkillsTree";
import { Equipment } from "./items/Equipment";
import { Skill } from "./skills/Skills";

export interface Animation {
    direction: Direction;
    frames: string[];
}

export interface InWorldSprite {
    idle: Animation[];
    walk: Animation[];
}

export interface IHero {
    id: number;
    name: string;
    description: string;
    inWorldSprite: InWorldSprite;
    battleSprite: string;
    initialStatistics: Statistics;
    growthRates: Statistics;
    skillsTree: number;
    initialEquipment: EquipementIds;
}

export interface HeroProps extends IProps {
    level: number;
    experience: number;
}

export interface HeroServices extends IDataServices {
    treeService: TreeService;
    skillService: SkillService;
    itemService: ItemService;
}

export class Hero extends InstanciedData<IHero, HeroProps, HeroServices> implements IHero {
    private equipment: RegroupedEquipment = {};
    private statistics?: Statistics;
    private skills: Skill[] = [];
    public name: string;
    public description: string;
    public inWorldSprite: InWorldSprite;
    public battleSprite: string;
    public initialStatistics: Statistics;
    public growthRates: Statistics;
    public skillsTree: number;
    public initialEquipment: EquipementIds;

    constructor(data: IHero, props: HeroProps) {
        super(data, props);
        this.name = data.name;
        this.description = data.description;
        this.inWorldSprite = data.inWorldSprite;
        this.battleSprite = data.battleSprite;
        this.initialStatistics = data.initialStatistics;
        this.growthRates = data.growthRates;
        this.skillsTree = data.skillsTree;
        this.initialEquipment = data.initialEquipment;
    }

    static async create(
        heroData: IHero, 
        props: HeroProps,
        services: HeroServices
    ): Promise<Hero> {
        return InstanciedData.internCreate<IHero, HeroProps, HeroServices>(
            new Hero(heroData, props), services
        ) as Promise<Hero>;
    }

    async loadEquipment(itemService: ItemService): Promise<void> {
        await Promise.all(Object.entries(this.initialEquipment).map(async ([slot, itemId]) => {
            if (itemId !== undefined) {
                const item = await itemService.findByIdAndType<Equipment>(itemId, `equipment/${slot}`, {});
                if (item) {
                    this.equipment[slot as keyof EquipementIds] = item;
                }
            }
        }));
    }

    async loadSkills(treeService: TreeService, skillService: SkillService): Promise<void> {
        const skillsTree = await treeService.findByIdAndType<SkillsTree>(this.skillsTree, "skills", {});
        if (!skillsTree) { return; }
        for (const { skillId, typeSkill, unlockLevel } of skillsTree.skills) {
            if (unlockLevel > this.props.level) { break; }

            const skill = await skillService.findByIdAndType<Skill>(skillId, typeSkill, {});
            if (skill) {
                this.skills.push(skill);
            }
        }
    }

    protected async loadAll(
        services: HeroServices
    ): Promise<void> {
        console.log(`Loading hero ${this.name} (Level ${this.props.level})...`);
        console.log(this);
        this.statistics = {
            health: this.initialStatistics.health + this.growthRates.health * (this.props.level - 1),
            attack: this.initialStatistics.attack + this.growthRates.attack * (this.props.level - 1),
            defense: this.initialStatistics.defense + this.growthRates.defense * (this.props.level - 1),
            speed: this.initialStatistics.speed + this.growthRates.speed * (this.props.level - 1)
        };
        await Promise.all([
            this.loadEquipment(services.itemService),
            this.loadSkills(services.treeService, services.skillService)
        ]);
    }


    get Statistics() {
        return this.statistics;
    }

    get Skills() {
        return this.skills;
    }

    get Equipment() {
        return this.equipment;
    }

    framesLength(status: "idle" | "walk", direction: Direction): number {
        const animations = this.inWorldSprite[status];
        const animation = animations.find(anim => anim.direction === direction);
        return animation ? animation.frames.length : 0;
    }

    frame(status: "idle" | "walk", direction: Direction, frameIndex: number): string {
        const animations = this.inWorldSprite[status];
        const animation = animations.find(anim => anim.direction === direction);
        if (!animation) {
            return "";
        }
        return `sprites/heroes/${this.name}/${status}/${direction}/${animation.frames[frameIndex % animation.frames.length]}`;
    }
}