export class DataService<T> {
    private cache: Map<string, Map<number, T>> = new Map();
    private specialPath: string | undefined;
    protected constructor(private basePath: string) {}

    async findById(id: number): Promise<T> {
        const startUrl = `/data/${this.basePath}${this.specialPath ? `/${this.specialPath}` : ''}`;
        if (this.cache.has(startUrl) && this.cache.get(startUrl)!.has(id)) {
            return this.cache.get(startUrl)!.get(id)!;
        }
        const url = `${startUrl}/${id}.json`;
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Failed to load data from ${url}: ${response.statusText}`);
        }
        const data: T = await response.json();
        if (!this.cache.has(startUrl)) {
            this.cache.set(startUrl, new Map());
        }
        this.cache.get(startUrl)!.set(id, data);
        return data;
    }

    findByIdCache(id: number): T | undefined {
        const startUrl = `/data/${this.basePath}${this.specialPath ? `/${this.specialPath}` : ''}`;
        return this.cache.get(startUrl)?.get(id);
    }

    changeSpecialPath(path: string) {
        this.specialPath = path;
    }
}