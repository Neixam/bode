import { HeroRepository } from "./collectors/HeroRepository";
import { ItemRepository } from "./collectors/ItemRepository";
import { MonsterRepository } from "./collectors/MonsterRepository";
import { SkillRepository } from "./collectors/SkillRepository";
import { FloorRepository } from "./in_world/FloorRepository";
import { NPCRepository } from "./in_world/NPCRepository";
import { ObstacleRepository } from "./in_world/ObstacleRepository";
import { BattleRepository } from "./systems/BattleRepository";
import { DialogRepository } from "./systems/DialogRepository";
import { SaveRepository } from "./systems/SaveRepository";
import { TreeRepository } from "./TreeRepository";


const COLLECTORS_REPOSITORIES = {
    monsterRepository: new MonsterRepository(),
    itemRepository: new ItemRepository(),
    skillRepository: new SkillRepository(),
    heroRepository: new HeroRepository()
};

const IN_WORLD_REPOSITORIES = {
    floorRepository: new FloorRepository(),
    npcRepository: new NPCRepository(),
    obstacleRepository: new ObstacleRepository()
};

const SYSTEMS_REPOSITORIES = {
    battleRepository: new BattleRepository(),
    dialogRepository: new DialogRepository(),
    saveRepository: new SaveRepository()
};

const DATA_REPOSITORIES = {
    treeRepository: new TreeRepository()
};

Object.freeze(COLLECTORS_REPOSITORIES);
Object.freeze(IN_WORLD_REPOSITORIES);
Object.freeze(SYSTEMS_REPOSITORIES);
Object.freeze(DATA_REPOSITORIES);

export { COLLECTORS_REPOSITORIES, IN_WORLD_REPOSITORIES, SYSTEMS_REPOSITORIES, DATA_REPOSITORIES };