import { MonsterService } from "../../service/data_service/collectors/MonsterService";
import Range, { random } from "../../types/Range";
import { Monster } from "../collectors/Monster";
import { IData } from "../IData";
import { InstanciedData } from "../InstanciedData";

export interface MonsterInBattle {
    monsterId: number;
    levelRange: Range;
}

export interface IBattle extends IData {
    monsters: MonsterInBattle[];
    background: string;
    battleMusic: string;
    conditionalRewards?: {
        itemsId: number[];
        experience: number;
    };
}

export interface BattleProps {}
export interface BattleServices {
    monsterService: MonsterService;
}

export class Battle extends InstanciedData<IBattle, BattleProps, BattleServices> implements IBattle {
    public monsters: MonsterInBattle[];
    public background: string;
    public battleMusic: string;
    public conditionalRewards?: { itemsId: number[]; experience: number; };
    private monstersInstancied: Monster[] = [];

    constructor(data: IBattle, props: BattleProps) {
        super(data, props);
        this.monsters = data.monsters;
        this.background = data.background;
        this.battleMusic = data.battleMusic;
        this.conditionalRewards = data.conditionalRewards;
    }

    async loadMonsters(services: BattleServices): Promise<void> {
        for (const {monsterId, levelRange} of this.monsters) {
            const level = random(levelRange);
            const monster = await services.monsterService.findById(monsterId, { level });
            if (monster) {
                this.monstersInstancied.push(monster);
            }
        }
    }

    async loadAll(services: BattleServices): Promise<void> {
        await this.loadMonsters(services);
    }

    static async create(
        battleData: IBattle, 
        props: BattleProps,
        services: BattleServices
    ): Promise<Battle> {
        return InstanciedData.internCreate<IBattle, BattleProps, BattleServices>(
            new Battle(battleData, props), services
        ) as Promise<Battle>;
    }

    get Monsters(): Monster[] {
        return this.monstersInstancied;
    }
}