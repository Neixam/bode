import { IHero } from "../../data/collectors/Hero";
import { DataRepository } from "../DataRepository";

export class HeroRepository extends DataRepository<IHero> {
    constructor() {
        super("collectors/heroes");
    }
}