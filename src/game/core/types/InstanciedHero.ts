import { Hero, InWorldSprite } from "../data/collectors/Hero";
import { Equipment } from "../data/collectors/items/Equipment";
import { Skill } from "../data/collectors/skills/Skills";
import { EquipementIds } from "../data/trees/EquipmentTree";
import { SkillsTree } from "../data/trees/SkillsTree";
import { ItemService } from "../service/data_service/collectors/ItemService";
import { SkillService } from "../service/data_service/collectors/SkillService";
import { TreeService } from "../service/data_service/TreeService";
import { Direction } from "./Direction";
import { RegroupedEquipment } from "./RegroupedEquipment";
import { Statistics } from "./Statistics";

export class InstanciedHero implements Hero {
    private equipment: RegroupedEquipment = {};
    private statistics?: Statistics;
    private skills: Skill[] = [];    

    private constructor(
        public id: number,
        public name: string,
        public description: string,
        public inWorldSprite: InWorldSprite,
        public battleSprite: string,
        public initialStatistics: Statistics,
        public growthRates: Statistics,
        public skillsTree: number,
        public initialEquipment: EquipementIds,
        public level: number,
        public experience: number
    ) {}

    static fromHero(hero: Hero, level: number, experience: number): InstanciedHero {
        return new InstanciedHero(
            hero.id,
            hero.name,
            hero.description,
            hero.inWorldSprite,
            hero.battleSprite,
            hero.initialStatistics,
            hero.growthRates,
            hero.skillsTree,
            hero.initialEquipment,
            level,
            experience
        );
    }

    static async create(
        hero: Hero, 
        level: number, 
        experience: number,
        treeService: TreeService,
        skillService: SkillService,
        itemService: ItemService
    ): Promise<InstanciedHero> {
        const instanciedHero = InstanciedHero.fromHero(hero, level, experience);
        await instanciedHero.loadAll(treeService, skillService, itemService);
        return instanciedHero;
    }

    async loadEquipment(itemService: ItemService): Promise<void> {
        await Promise.all(Object.entries(this.initialEquipment).map(async ([slot, itemId]) => {
            if (itemId !== undefined) {
                const item = await itemService.findByIdAndType<Equipment>(itemId, `equipment/${slot}`);
                if (item) {
                    this.equipment[slot as keyof EquipementIds] = item;
                }
            }
        }));
    }

    async loadSkills(treeService: TreeService, skillService: SkillService): Promise<void> {
        const skillsTree = await treeService.findByIdAndType<SkillsTree>(this.skillsTree, "skills");
        if (!skillsTree) { return; }
        for (const { skillId, typeSkill, unlockLevel } of skillsTree.skills) {
            if (unlockLevel > this.level) { break; }

            const skill = await skillService.findByIdAndType<Skill>(skillId, typeSkill);
            if (skill) {
                this.skills.push(skill);
            }
        }
    }

    async loadAll(treeService: TreeService, skillService: SkillService, itemService: ItemService): Promise<void> {
        this.statistics = {
            health: this.initialStatistics.health + this.growthRates.health * (this.level - 1),
            attack: this.initialStatistics.attack + this.growthRates.attack * (this.level - 1),
            defense: this.initialStatistics.defense + this.growthRates.defense * (this.level - 1),
            speed: this.initialStatistics.speed + this.growthRates.speed * (this.level - 1)
        };
        await Promise.all([
            this.loadEquipment(itemService),
            this.loadSkills(treeService, skillService)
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