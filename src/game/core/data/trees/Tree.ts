import { IDataServices, ITypedData } from "../IData";
import { IProps } from "../InstanciedData";
import { TypedInstanciedData } from "../TypedInstanciedData";
import type { EquipmentTree, EquipmentTreeProps, EquipmentTreeServices, IEquipmentTree } from "./EquipmentTree";
import type { ILootsTree, LootsTree, LootsTreeProps, LootsTreeServices } from "./LootsTree";
import type { ISkillsTree, SkillsTree, SkillsTreeProps, SkillsTreeServices } from "./SkillsTree";

export type TreeType = "skills" | "equipment" | "loots";

export interface ITree extends ITypedData {
    name: string;
    type: TreeType;
}

type TreeServices = SkillsTreeServices | EquipmentTreeServices | LootsTreeServices;
export type TreeProps = SkillsTreeProps | EquipmentTreeProps | LootsTreeProps;

export abstract class ATree<Props extends IProps, Services extends IDataServices> 
    extends TypedInstanciedData<TreeType, Props, Services> 
    implements ITree {
    public name: string;

    constructor(data: ITree, props: Props) {
        super(data, props);
        this.name = data.name;
    }

    static async create(
        data: ITree, 
        props: TreeProps, 
        services: TreeServices
    ): Promise<Tree> {
        return new Promise(async (resolve, reject) => {
            try {
                let tree: Tree;
                switch (data.type) {
                    case "skills": {
                        const { SkillsTree } = await import("./SkillsTree");
                        tree = new SkillsTree(data as ISkillsTree, props as SkillsTreeProps);
                        await tree.loadAll(services as SkillsTreeServices);
                        break;
                    }
                    case "equipment": {
                        const { EquipmentTree } = await import("./EquipmentTree");
                        tree = new EquipmentTree(data as IEquipmentTree, props as EquipmentTreeProps);
                        await tree.loadAll(services as EquipmentTreeServices);
                        break;
                    }
                    case "loots": {
                        const { LootsTree } = await import("./LootsTree");
                        tree = new LootsTree(data as ILootsTree, props as LootsTreeProps);
                        await tree.loadAll(services as LootsTreeServices);
                        break;
                    }
                    default:
                        throw new Error(`Unknown tree type: ${data.type}`);
                }
                resolve(tree);
            } catch (error) {
                reject(error);
            }
        });
    }
}

export type Tree = SkillsTree | EquipmentTree | LootsTree;