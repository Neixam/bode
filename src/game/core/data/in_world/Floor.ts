export interface Floor {
    id: number;
    name: string;
    sprite: string; // Path to the floor's sprite image
    isWalkable: boolean; // Indique si le sol est praticable ou s'il bloque le passage
}