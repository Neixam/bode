import { Tree } from "../../data/trees/Tree";
import { DataTypeService } from "../DataTypeService";

export class TreeService extends DataTypeService<Tree> {
    constructor() {
        super('trees');
    }
}