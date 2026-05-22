export default interface Range {
    min: number;
    max: number;
}

export function random(range: Range): number {
    return Math.floor(Math.random() * (range.max - range.min + 1)) + range.min;
}