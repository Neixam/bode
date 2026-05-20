import { DataService } from "./DataService";

export abstract class DataTypeService<T> extends DataService<T> {
    async findByIdAndType<U extends T>(id: number, type: string): Promise<U> {
        this.changeSpecialPath(type);
        return this.findById(id) as Promise<U>;
    }
}
