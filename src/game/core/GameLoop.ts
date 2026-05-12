export type LoopUpdate = (deltaSeconds: number, elapsedSeconds: number) => void;

export class GameLoop {
  private previousTime = 0;
  private elapsed = 0;
  private rafId: number | null = null;

  start(onUpdate: LoopUpdate): void {
    if (this.rafId !== null) {
      return;
    }

    this.previousTime = performance.now();

    const frame = (time: number): void => {
      const rawDelta = (time - this.previousTime) / 1000;
      // Clamp huge delta spikes to keep gameplay stable when tab was hidden.
      const delta = Math.min(rawDelta, 0.05);
      this.previousTime = time;
      this.elapsed += delta;

      onUpdate(delta, this.elapsed);
      this.rafId = requestAnimationFrame(frame);
    };

    this.rafId = requestAnimationFrame(frame);
  }

  stop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }
}
