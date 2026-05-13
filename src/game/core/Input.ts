/**
 * Tracks keyboard state for continuous input checks.
 */
export class Input {
  private readonly keys = new Set<string>();

  /**
   * Registers keyboard listeners on the provided window target.
   *
   * @param target Window receiving keyboard events.
   */
  constructor(target: Window) {
    target.addEventListener('keydown', this.onKeyDown);
    target.addEventListener('keyup', this.onKeyUp);
    target.addEventListener('blur', this.onBlur);
  }

  /**
   * Returns whether a key is currently pressed.
   *
   * @param key Keyboard key identifier.
   */
  isDown(key: string): boolean {
    return this.keys.has(key.toLowerCase());
  }

  /**
   * Removes listeners and clears tracked key state.
   *
   * @param target Window where listeners were attached.
   */
  dispose(target: Window): void {
    target.removeEventListener('keydown', this.onKeyDown);
    target.removeEventListener('keyup', this.onKeyUp);
    target.removeEventListener('blur', this.onBlur);
    this.keys.clear();
  }

  /**
   * Stores pressed keys in a normalized lowercase form.
   */
  private readonly onKeyDown = (event: KeyboardEvent): void => {
    this.keys.add(event.key.toLowerCase());
  };

  /**
   * Removes released keys from the pressed key set.
   */
  private readonly onKeyUp = (event: KeyboardEvent): void => {
    this.keys.delete(event.key.toLowerCase());
  };

  /**
   * Clears input state when the window loses focus.
   */
  private readonly onBlur = (): void => {
    this.keys.clear();
  };
}
