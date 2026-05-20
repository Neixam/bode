export interface Obstacle {
    id: number;
    name: string;
    description: string;
    sprite: string; // Path to the obstacle's sprite image
    floors: number[]; // List of floor IDs
    isBlocking: boolean; // Indicates if the obstacle blocks movement
}