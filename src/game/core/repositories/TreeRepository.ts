import { ITree } from "../data/trees/Tree";
import { DataTypeRepository } from "./DataTypeRepository";

export class TreeRepository extends DataTypeRepository<ITree> {
    constructor() {
        super('trees');
    }
}