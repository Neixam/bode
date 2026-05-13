export type LoopUpdate = (deltaSeconds: number, elapsedSeconds: number) => void;

/**
 * Drives a frame-based update loop using requestAnimationFrame.
 */
export class GameLoop {
  private previousTime = 0;
  private elapsed = 0;
  private rafId: number | null = null;

  /**
   * Starts the render loop and invokes the provided callback every frame.
   *
   * @param onUpdate Callback receiving frame delta and total elapsed time in seconds.
   */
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

  /**
   * Stops the active render loop if one is running.
   */
  stop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }
}
