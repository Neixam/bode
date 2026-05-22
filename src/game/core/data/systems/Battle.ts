import Range from "../../types/Range";

export interface MonsterInBattle {
    monsterId: number;
    levelRange: Range;
}

export interface Battle {
    id: number;
    monsters: MonsterInBattle[];
    background: string;
    battleMusic: string;
    conditionalRewards?: {
        itemsId: number[];
        experience: number;
    };
}