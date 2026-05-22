import { Hero } from "../../../data/collectors/Hero";
import { DataService } from "../../DataService";

export class HeroService extends DataService<Hero> {
    constructor() {
        super("collectors/heroes");
    }
}