export class DataRepository<T> {
    private cache: Map<string, Map<number, T>> = new Map();
    private specialPath: string | undefined;
    protected constructor(private basePath: string) {}

    async findById(id: number): Promise<T> {
        const startUrl = `/data/${this.basePath}${this.specialPath ? `/${this.specialPath}` : ''}`;
        console.log(`Looking for data with ID ${id} in cache for path ${startUrl}...`);
        if (this.cache.has(startUrl) && this.cache.get(startUrl)!.has(id)) {
            console.log(`Data with ID ${id} found in cache for path ${startUrl}.`);
            return this.cache.get(startUrl)!.get(id)!;
        }
        const url = `${startUrl}/${id}.json`;
        console.log(`Fetching data from ${url}...`);
        const response = await fetch(url);
        console.log(`Received response from ${url}:`, response);
        if (!response.ok) {
            return Promise.reject(new Error(`Failed to fetch data with ID ${id} from ${url}: ${response.statusText}`));
        }
        try {
            const data: T = await response.json();
            console.log(`Data with ID ${id} fetched from ${url}.`);
            if (!this.cache.has(startUrl)) {
                this.cache.set(startUrl, new Map());
            }
            this.cache.get(startUrl)!.set(id, data);
            return data;
        } catch (error) {
            return Promise.reject(new Error(`Failed to parse JSON for data with ID ${id} from ${url}: ${error instanceof Error ? error.message : String(error)}`));
        }
    }

    findByIdCache(id: number): T | undefined {
        const startUrl = `/data/${this.basePath}${this.specialPath ? `/${this.specialPath}` : ''}`;
        return this.cache.get(startUrl)?.get(id);
    }

    changeSpecialPath(path: string) {
        this.specialPath = path;
    }
}