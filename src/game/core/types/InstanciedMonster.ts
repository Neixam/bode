import { Equipment } from "../data/collectors/items/Equipment";
import { Item } from "../data/collectors/items/Item";
import { Skill } from "../data/collectors/skills/Skills";
import { EquipementIds, EquipmentTree } from "../data/trees/EquipmentTree";
import { Loot, LootsTree } from "../data/trees/LootsTree";
import { SkillsTree } from "../data/trees/SkillsTree";
import { ItemService } from "../service/data_service/collectors/ItemService";
import { SkillService } from "../service/data_service/collectors/SkillService";
import { TreeService } from "../service/data_service/TreeService";
import { Monster } from "./../data/collectors/Monster";
import { RegroupedEquipment } from "./RegroupedEquipment";
import { Statistics } from "./Statistics";

export class InstanciedMonster implements Monster {
    private skills: Skill[] = [];
    private statistics?: Statistics;
    private experience?: number;
    private cash?: number;
    private equipment: RegroupedEquipment = {};
    private loots: {quantity: number, item: Item}[] = [];
    private currentHealth: number = 0;

    private constructor(
        public id: number,
        public name: string,
        public description: string,
        public sprite: string,
        public baseStatistics: Statistics,
        public baseExperience: number,
        public lootsTree: number,
        public baseCash: number,
        public equipmentTree: number,
        public morphology: string,
        public abilities: number[],
        public skillsTree: number,
        public level: number
    ) {}

    static fromMonster(monster: Monster, level: number) {
        return new InstanciedMonster(
            monster.id,
            monster.name,
            monster.description,
            monster.sprite,
            monster.baseStatistics,
            monster.baseExperience,
            monster.lootsTree,
            monster.baseCash,
            monster.equipmentTree,
            monster.morphology,
            monster.abilities,
            monster.skillsTree,
            level
        );
    }

    static async create(monster: Monster, level: number, treeService: TreeService, skillService: SkillService, itemService: ItemService) {
        const instanciedMonster = InstanciedMonster.fromMonster(monster, level);
        await instanciedMonster.loadAll(treeService, skillService, itemService);
        return instanciedMonster;
    }

    private async loadSkills(treeService: TreeService, skillService: SkillService) {
        console.log(`Loading skills for monster ${this.name} (Level ${this.level})...`);
        const skillsTree = await treeService.findByIdAndType<SkillsTree>(this.skillsTree, "skills");
        if (!skillsTree) { return; }
        for (const { skillId, typeSkill, unlockLevel } of skillsTree.skills) {
            if (unlockLevel > this.level) { continue; }

            const skill = await skillService.findByIdAndType(skillId, typeSkill);
            if (skill) {
                console.log(`Loaded skill ${skill.name} for monster ${this.name}.`);
                this.skills.push(skill);
            }
        }
        console.log(`Loaded ${this.skills.length} skills for monster ${this.name}.`);
    }

    private async loadEquipment(treeService: TreeService, itemService: ItemService) {
        console.log(`Loading equipment for monster ${this.name} (Level ${this.level})...`);
        const equipmentTree = await treeService.findByIdAndType<EquipmentTree>(this.equipmentTree, "equipment");
        if (!equipmentTree) { return; }
        let lastEquipment: EquipementIds = {};
        for (const { unlockLevel, equipmentIds } of equipmentTree.equipment) {
            if (unlockLevel > this.level) { break; }
            lastEquipment = equipmentIds;
        }
        this.equipment = await Promise.all(Object.entries(lastEquipment).map(async ([slot, itemId]) => {
            if (!itemId) { return [slot, undefined] as const; }
            const item = await itemService.findByIdAndType<Equipment>(itemId, `equipment/${slot}`);
            return [slot, item] as const;
        })).then(entries => Object.fromEntries(entries) as RegroupedEquipment);
        console.log(`Loaded equipment for monster ${this.name}:`, this.equipment);
    }

    private async loadLoots(treeService: TreeService, itemService: ItemService) {
        console.log(`Loading loots for monster ${this.name} (Level ${this.level})...`);
        const lootsTree = await treeService.findByIdAndType<LootsTree>(this.lootsTree, "loots");
        if (!lootsTree) { return; }
        console.log(`Found loots tree for monster ${this.name}:`, lootsTree);
        
        let lastLoots: Loot[] = [];
        for (const { unlockLevel, items } of lootsTree.loots) {
            if (unlockLevel > this.level) { break; }
            lastLoots = items;
        }
        this.loots = await Promise.all(lastLoots.map(async ({ itemId, typeItem, quantity }) => {
            const item = await itemService.findByIdAndType<Item>(itemId, typeItem);
            return { quantity, item };
        }));
        console.log(`Loaded loots for monster ${this.name}:`, this.loots);
    }

    async loadAll(treeService: TreeService, skillService: SkillService, itemService: ItemService) {
        this.cash = this.baseCash + Math.floor(this.baseCash * (this.level - 1) * 0.1);
        this.experience = this.baseExperience + Math.floor(this.baseExperience * (this.level - 1) * 0.1);
        console.log(`Estimated cash for monster ${this.name} at level ${this.level}: ${this.cash}`);
        console.log(`Estimated experience for monster ${this.name} at level ${this.level}: ${this.experience}`);
        this.statistics = {
            health: this.baseStatistics.health + Math.floor(this.baseStatistics.health * (this.level - 1) * 0.1),
            attack: this.baseStatistics.attack + Math.floor(this.baseStatistics.attack * (this.level - 1) * 0.1),
            defense: this.baseStatistics.defense + Math.floor(this.baseStatistics.defense * (this.level - 1) * 0.1),
            speed: this.baseStatistics.speed + Math.floor(this.baseStatistics.speed * (this.level - 1) * 0.1),
        };
        console.log(`Loaded statistics for monster ${this.name}:`, this.statistics);
        this.currentHealth = this.statistics.health;
        await Promise.all([
            this.loadSkills(treeService, skillService),
            this.loadEquipment(treeService, itemService),
            this.loadLoots(treeService, itemService)
        ]);
        console.log(`Finished loading monster ${this.name}.`);
    }

    get Skills() {
        return this.skills;
    }

    get Statistics() {
        return this.statistics;
    }

    get Experience() {
        return this.experience;
    }

    get Cash() {
        return this.cash;
    }

    get Equipment() {
        return this.equipment;
    }

    get Loots() {
        return this.loots;
    }

    get CurrentHealth() {
        return this.currentHealth;
    }
}