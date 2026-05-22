import { DataService } from "../service/DataService";
import { IData, IDataServices } from "./IData";

export interface IProps {
    [key: string]: any;
}

export abstract class InstanciedData<T extends IData, Props extends IProps, Services extends IDataServices> implements IData {
    public id: number;

    protected constructor(
        data: T,
        public props: Props
    ) {
        this.id = data.id;
        this.props = props;
        Object.assign(this, data);
    }

    protected static async internCreate<T extends IData, Props extends IProps, Services extends IDataServices>(
        instance: InstanciedData<T, Props, Services>,
        services: Services
    ): Promise<InstanciedData<T, Props, Services>> {
        await instance.loadAll(services);
        return instance;
    }

    protected abstract loadAll(services: Services): Promise<void>;
}