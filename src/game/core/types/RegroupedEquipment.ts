import { Equipment } from "../data/collectors/items/Equipment";

export interface RegroupedEquipment {
    head?: Equipment;
    body?: Equipment;
    legs?: Equipment;
    feet?: Equipment;
    weapon?: Equipment;
    hands?: Equipment;
}