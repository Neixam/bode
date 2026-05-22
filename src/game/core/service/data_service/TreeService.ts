import { ATree, Tree, TreeProps } from "../../data/trees/Tree";
import { TreeRepository } from "../../repositories/TreeRepository";
import { DataTypeService } from "../DataTypeService";
import { COLLECTORS_SERVICES } from "../InstanceDataService";

export interface TreeRepositories {
    treeRepository: TreeRepository;
}

export class TreeService extends DataTypeService<Tree, TreeRepositories, TreeProps> {
    constructor(treeRepository: TreeRepository) {
        super({ treeRepository }, "trees");
    }

    async internFindByIdAndType<U extends Tree>(
        id: number,
        type: string,
        props: TreeProps
    ): Promise<U> {
        const treeData = await this.repositories.treeRepository.findByIdAndType(id, type);
        if (!treeData) {
            throw new Error(`Tree with id ${id} and type ${type} not found`);
        }
        switch (type) {
            case "skills":
                return ATree.create(treeData, props, {
                    skillService: COLLECTORS_SERVICES.skillService,
                }) as Promise<U>;
            case "loots":
                return ATree.create(treeData, props, {
                    itemService: COLLECTORS_SERVICES.itemService,
                }) as Promise<U>;
            case "equipment":
                return ATree.create(treeData, props, {
                    itemService: COLLECTORS_SERVICES.itemService,
                }) as Promise<U>;
            default:
                throw new Error(`Unknown tree type: ${type}`);
        }
    }
}