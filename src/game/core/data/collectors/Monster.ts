import { ItemService } from "../../service/data_service/collectors/ItemService";
import { SkillService } from "../../service/data_service/collectors/SkillService";
import { TreeService } from "../../service/data_service/TreeService";
import { RegroupedEquipment } from "../../types/RegroupedEquipment";
import { Statistics } from "../../types/Statistics";
import { InstanciedData } from "../InstanciedData";
import { EquipmentTree } from "../trees/EquipmentTree";
import { LootsTree } from "../trees/LootsTree";
import { SkillsTree } from "../trees/SkillsTree";
import { Item } from "./items/Item";
import { Skill } from "./skills/Skills";

export interface IMonster {
    id: number;
    name: string;
    description: string;
    sprite: string;
    baseStatistics: Statistics;
    baseExperience: number;
    lootsTree: number;
    baseCash: number;
    equipmentTree: number;
    morphology: string;
    abilities: number[];
    skillsTree: number;
}

export interface MonsterServices {
    treeService: TreeService;
    skillService: SkillService;
    itemService: ItemService;
}

export interface MonsterProps {
    level: number;
}

export class Monster extends InstanciedData<IMonster, MonsterProps, MonsterServices> implements IMonster {
    private skills: Skill[] = [];
    private statistics?: Statistics;
    private experience?: number;
    private cash?: number;
    private equipment: RegroupedEquipment = {};
    private loots: {quantity: number, item: Item}[] = [];
    private currentHealth: number = 0;
    public name: string;
    public description: string;
    public sprite: string;
    public baseStatistics: Statistics;
    public baseExperience: number;
    public lootsTree: number;
    public baseCash: number;
    public equipmentTree: number;
    public morphology: string;
    public abilities: number[];
    public skillsTree: number;

    constructor(data: IMonster, props: MonsterProps) {
        super(data, props);
        this.name = data.name;
        this.description = data.description;
        this.sprite = data.sprite;
        this.baseStatistics = data.baseStatistics;
        this.baseExperience = data.baseExperience;
        this.lootsTree = data.lootsTree;
        this.baseCash = data.baseCash;
        this.equipmentTree = data.equipmentTree;
        this.morphology = data.morphology;
        this.abilities = data.abilities;
        this.skillsTree = data.skillsTree;
    }

    static async create(
        monster: IMonster, 
        props: MonsterProps, 
        services: MonsterServices
    ): Promise<Monster> {
        return InstanciedData.internCreate<IMonster, MonsterProps, MonsterServices>(
            new Monster(monster, props), services
        ) as Promise<Monster>;
    }

    private async loadSkills(treeService: TreeService, skillService: SkillService) {
        console.log(`Loading skills for monster ${this.name} (Level ${this.props.level})...`);
        const skillsTree = await treeService.findByIdAndType<SkillsTree>(this.skillsTree, "skills", {});
        if (!skillsTree) { return; }
        for (const { skillId, typeSkill, unlockLevel } of skillsTree.skills) {
            if (unlockLevel > this.props.level) { continue; }

            const skill = await skillService.findByIdAndType<Skill>(skillId, typeSkill, {});
            if (skill) {
                console.log(`Loaded skill ${skill.name} for monster ${this.name}.`);
                this.skills.push(skill);
            }
        }
        console.log(`Loaded ${this.skills.length} skills for monster ${this.name}.`);
    }

    private async loadEquipment(treeService: TreeService, itemService: ItemService) {
        console.log(`Loading equipment for monster ${this.name} (Level ${this.props.level})...`);
        const equipmentTree = await treeService.findByIdAndType<EquipmentTree>(this.equipmentTree, "equipment", {});
        if (!equipmentTree) { return; }
        console.log(`Found equipment tree for monster ${this.name}:`, equipmentTree);
        this.equipment = equipmentTree.getEquipmentByLevel(this.props.level) || {};
        console.log(`Loaded equipment for monster ${this.name}:`, this.equipment);
    }

    private async loadLoots(treeService: TreeService, itemService: ItemService) {
        console.log(`Loading loots for monster ${this.name} (Level ${this.props.level})...`);
        const lootsTree = await treeService.findByIdAndType<LootsTree>(this.lootsTree, "loots", {});
        if (!lootsTree) { return; }
        console.log(`Found loots tree for monster ${this.name}:`, lootsTree);
        
        this.loots = lootsTree.getLootsByLevel(this.props.level);
        console.log(`Loots for monster ${this.name} at level ${this.props.level}:`, this.loots);
    }

    async loadAll(services: MonsterServices): Promise<void> {
        const { treeService, skillService, itemService } = services;
        this.cash = this.baseCash + Math.floor((this.baseCash * ((this.props.level - 1) * 0.1)));
        this.experience = this.baseExperience + Math.floor((this.baseExperience * ((this.props.level - 1) * 0.1)));
        console.log(`Estimated cash for monster ${this.name} at level ${this.props.level}: ${this.cash}`);
        console.log(`Estimated experience for monster ${this.name} at level ${this.props.level}: ${this.experience}`);
        this.statistics = {
            health: this.baseStatistics.health + Math.floor((this.baseStatistics.health * ((this.props.level - 1) * 0.1))),
            attack: this.baseStatistics.attack + Math.floor((this.baseStatistics.attack * ((this.props.level - 1) * 0.1))),
            defense: this.baseStatistics.defense + Math.floor((this.baseStatistics.defense * ((this.props.level - 1) * 0.1))),
            speed: this.baseStatistics.speed + Math.floor((this.baseStatistics.speed * ((this.props.level - 1) * 0.1))),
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