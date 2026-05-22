import { IDataServices, ITypedData } from "./IData";
import { InstanciedData, IProps } from "./InstanciedData";

type UnionValueOf<T extends string> = T;

export abstract class TypedInstanciedData<Type extends string, Props extends IProps, Services extends IDataServices> 
    extends InstanciedData<ITypedData, Props, Services> implements ITypedData {
    public type: UnionValueOf<Type>;

    constructor(data: ITypedData, props: Props) {
        super(data, props);
        this.type = data.type as UnionValueOf<Type>;
    }
}