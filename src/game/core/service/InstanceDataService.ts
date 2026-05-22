import { ItemService } from "./data_service/collectors/ItemService";
import { MonsterService } from "./data_service/collectors/MonsterService";
import { TreeService } from "./data_service/TreeService";
import { SkillService } from "./data_service/collectors/SkillService";
import { FloorService } from "./data_service/in_world/FloorService";
import { NPCService } from "./data_service/in_world/NPCService";
import { ObstacleService } from "./data_service/in_world/ObstacleService";
import { BattleService } from "./data_service/systems/BattleService";
import { DialogService } from "./data_service/systems/DialogService";
import { HeroService } from "./data_service/collectors/HeroService";
import { SaveService } from "./data_service/systems/SaveService";
import { COLLECTORS_REPOSITORIES, DATA_REPOSITORIES, IN_WORLD_REPOSITORIES, SYSTEMS_REPOSITORIES } from "../repositories/InstanceDataRepositories";

const COLLECTORS_SERVICES = {
    monsterService: new MonsterService(COLLECTORS_REPOSITORIES.monsterRepository),
    itemService: new ItemService(COLLECTORS_REPOSITORIES.itemRepository),
    skillService: new SkillService(COLLECTORS_REPOSITORIES.skillRepository),
    heroService: new HeroService(COLLECTORS_REPOSITORIES.heroRepository)
};

const IN_WORLD_SERVICES = {
    floorService: new FloorService(IN_WORLD_REPOSITORIES.floorRepository),
    npcService: new NPCService(IN_WORLD_REPOSITORIES.npcRepository),
    obstacleService: new ObstacleService(IN_WORLD_REPOSITORIES.obstacleRepository)
};

const SYSTEMS_SERVICES = {
    battleService: new BattleService(SYSTEMS_REPOSITORIES.battleRepository),
    dialogService: new DialogService(SYSTEMS_REPOSITORIES.dialogRepository),
    saveService: new SaveService(SYSTEMS_REPOSITORIES.saveRepository)
};

const DATA_SERVICES = {
    treeService: new TreeService(DATA_REPOSITORIES.treeRepository)
};

Object.freeze(COLLECTORS_SERVICES);
Object.freeze(IN_WORLD_SERVICES);
Object.freeze(SYSTEMS_SERVICES);
Object.freeze(DATA_SERVICES);

export { COLLECTORS_SERVICES, IN_WORLD_SERVICES, SYSTEMS_SERVICES, DATA_SERVICES };