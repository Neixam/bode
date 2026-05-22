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

const COLLECTORS_SERVICES = {
    monsterService: new MonsterService(),
    itemService: new ItemService(),
    skillService: new SkillService(),
    heroService: new HeroService()
};

const IN_WORLD_SERVICES = {
    floorService: new FloorService(),
    npcService: new NPCService(),
    obstacleService: new ObstacleService()
};

const SYSTEMS_SERVICES = {
    battleService: new BattleService(),
    dialogService: new DialogService(),
    saveService: new SaveService()
};

const DATA_SERVICES = {
    treeService: new TreeService()
};

Object.freeze(COLLECTORS_SERVICES);
Object.freeze(IN_WORLD_SERVICES);
Object.freeze(SYSTEMS_SERVICES);
Object.freeze(DATA_SERVICES);

export { COLLECTORS_SERVICES, IN_WORLD_SERVICES, SYSTEMS_SERVICES, DATA_SERVICES };