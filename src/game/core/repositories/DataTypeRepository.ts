import { DataRepository } from "./DataRepository";

export abstract class DataTypeRepository<T> extends DataRepository<T> {
    async findByIdAndType<U extends T>(id: number, type: string): Promise<U> {
        this.changeSpecialPath(type);
        return this.findById(id) as Promise<U>;
    }
}
