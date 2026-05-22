import { IProps } from "../data/InstanciedData";
import { DataService, IRepositories } from "./DataService";

export abstract class DataTypeService<T, Repositories extends IRepositories, Props extends IProps> 
    extends DataService<T, Repositories, Props> {
    constructor(repositories: Repositories, private pathTyped: string) {
        super(repositories, pathTyped);
    }

    async findByIdAndType<U extends T>(id: number, type: string, props: Props): Promise<U> {
        if (this.findByIdCache(id, props, `${this.pathTyped}/${type}`)) {
            return Promise.resolve(this.findByIdCache(id, props, `${this.pathTyped}/${type}`) as U);
        }
        const result = await this.internFindByIdAndType<U>(id, type, props);
        this.registerCache(id, result, props, `${this.pathTyped}/${type}`);
        return result;
    }
    
    protected abstract internFindByIdAndType<U extends T>(id: number, type: string, props: Props): Promise<U>;
   
    async internFindById(id: number, props: Props): Promise<T> {
        throw new Error("Use findByIdAndType method instead");
    }
}
