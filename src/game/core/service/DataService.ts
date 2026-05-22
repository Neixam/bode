import { IProps } from "../data/InstanciedData";

export interface IRepositories {
    [key: string]: any;
}

export abstract class DataService<T, Repositories extends IRepositories, Props extends IProps> {
    private cache: Map<string, Map<number, T>> = new Map();
    private propsCache: Map<string, Props> = new Map();
    
    protected constructor(
        protected repositories: Repositories,
        private path: string
    ) {}

    async findById(id: number, props: Props): Promise<T> {
        if (this.findByIdCache(id, props)) {
            return Promise.resolve(this.findByIdCache(id, props)!);
        }
        const result = await this.internFindById(id, props);
        this.registerCache(id, result, props);
        return result;
    }

    protected abstract internFindById(id: number, props: Props): Promise<T>

    protected registerCache(id: number, data: T, props: Props, type: string = this.path) {
        if (!this.cache.has(type)) {
            this.cache.set(type, new Map());
        }
        this.cache.get(type)!.set(id, data);
        this.propsCache.set(`${type}/${id}`, props);
    }

    findByIdCache(id: number, props: Props, type: string = this.path): T | undefined {
        if (this.cache.has(type) && this.cache.get(type)!.has(id) && JSON.stringify(this.propsCache.get(`${type}/${id}`)) === JSON.stringify(props)) {
            return this.cache.get(type)!.get(id);
        }
        return undefined;
    }
}