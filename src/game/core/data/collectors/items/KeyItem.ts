import { IDataServices } from "../../IData";
import { IProps } from "../../InstanciedData";
import { AItem, IItem } from "./Item";

export interface IKeyItem extends IItem {
}

export interface KeyItemProps extends IProps {}
export interface KeyItemServices extends IDataServices {}

export class KeyItem extends AItem<KeyItemProps, KeyItemServices> implements IKeyItem {
    constructor(data: IKeyItem, props: KeyItemProps) {
        super(data, props);
    }
    
    async loadAll(services: KeyItemServices): Promise<void> {}
}