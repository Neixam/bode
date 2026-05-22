import Range from "../../../types/Range";
import { IDataServices, ITypedData } from "../../IData";
import { IProps } from "../../InstanciedData";
import { TypedInstanciedData } from "../../TypedInstanciedData";
import type { Magical, IMagical, MagicalProps, MagicalServices } from "./Magical";
import type { Physical, IPhysical, PhysicalProps, PhysicalServices } from "./Physical";
import type { Status, IStatus, StatusProps, StatusServices } from "./Status";

export type Element = "neutral" | "fire" | "ice" 
    | "electric" | "poison" | "psychic" | "ground"
    | "flying" | "water" | "light" | "dark";
export type SkillType = "physical" | "magical" | "status";

export interface ISkill extends ITypedData {
    name: string;
    description: string;
    sprite: string;
    element: Element;
    type: SkillType;
    damageRange: Range;
    criticalChance: number;
    criticalMultiplier: number;
}

type SkillServices = PhysicalServices | MagicalServices | StatusServices;
export type SkillProps = PhysicalProps | MagicalProps | StatusProps;

export abstract class ASkill<Props extends IProps, Services extends IDataServices> extends TypedInstanciedData<SkillType, Props, Services> implements ISkill {
    public name: string;
    public description: string;
    public sprite: string;
    public element: Element;
    public type: SkillType;
    public damageRange: Range;
    public criticalChance: number;
    public criticalMultiplier: number;
    
    constructor(data: ISkill, props: Props) {
        super(data, props);
        this.name = data.name;
        this.description = data.description;
        this.sprite = data.sprite;
        this.element = data.element;
        this.type = data.type;
        this.damageRange = data.damageRange;
        this.criticalChance = data.criticalChance;
        this.criticalMultiplier = data.criticalMultiplier;
    }

    static async create(
        data: ISkill, 
        props: SkillProps, 
        services: SkillServices
    ): Promise<Skill> {
        return new Promise(async (resolve, reject) => {
            try {
                let skill: Skill;
                switch (data.type) {
                    case "physical": {
                        const { Physical } = await import("./Physical");
                        skill = new Physical(data as IPhysical, props as PhysicalProps);
                        await skill.loadAll(services as PhysicalServices);
                        break;
                    }
                    case "magical": {
                        const { Magical } = await import("./Magical");
                        skill = new Magical(data as IMagical, props as MagicalProps);
                        await skill.loadAll(services as MagicalServices);
                        break;
                    }
                    case "status": {
                        const { Status } = await import("./Status");
                        skill = new Status(data as IStatus, props as StatusProps);
                        await skill.loadAll(services as StatusServices);
                        break;
                    }
                    default:
                        throw new Error(`Unknown skill type: ${data.type}`);
                }
                resolve(skill);
            } catch (error) {
                reject(error);
            }
        });
    }
}

export type Skill = Magical | Physical | Status;