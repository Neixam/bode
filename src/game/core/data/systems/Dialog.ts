import { IData } from "../IData";
import { InstanciedData } from "../InstanciedData";

export interface IDialog extends IData {
    name: string;
    sprite: string;
    texts: string[];
    options?: string[];
}

export interface DialogProps {}
export interface DialogServices {}

export class Dialog extends InstanciedData<IDialog, DialogProps, DialogServices> implements IDialog {
    public name: string;
    public sprite: string;
    public texts: string[];
    public options?: string[];

    constructor(data: IDialog, props: DialogProps) {
        super(data, props);
        this.name = data.name;
        this.sprite = data.sprite;
        this.texts = data.texts;
        this.options = data.options;
    }

    async loadAll(services: DialogServices): Promise<void> {}

    static async create(dialogData: IDialog, props: DialogProps, services: DialogServices): Promise<Dialog> {
        return InstanciedData.internCreate<IDialog, DialogProps, DialogServices>(
            new Dialog(dialogData, props), services
        ) as Promise<Dialog>;
    }
}