import { Tween } from './Tween';

/**
 * Master clock and scheduler managing active tweens, sequences,
 * and parallel animation promises.
 */
export class Timeline {
  public readonly activeTweens = new Set<Tween>();
  public isPaused = false;
  public timeScale = 1.0;

  public update(dt: number): void {
    if (this.isPaused) return;
    const scaledDt = dt * this.timeScale;

    for (const tween of Array.from(this.activeTweens)) {
      tween.update(scaledDt);
      if (tween.isComplete) {
        this.activeTweens.delete(tween);
      }
    }
  }

  public add(tween: Tween): Tween {
    this.activeTweens.add(tween);
    return tween;
  }

  public remove(tween: Tween): boolean {
    return this.activeTweens.delete(tween);
  }

  public clear(): void {
    this.activeTweens.clear();
  }

  /**
   * Plays multiple animations in parallel.
   * Returns a promise that resolves when all animations finish.
   */
  public play(...tweens: Tween[]): Promise<void[]> {
    for (const tween of tweens) {
      this.add(tween);
    }
    return Promise.all(tweens.map((t) => t.finished));
  }

  /**
   * Plays animations one after another sequentially.
   * Returns a promise that resolves when the final animation finishes.
   */
  public async sequence(...tweens: Tween[]): Promise<void> {
    for (const tween of tweens) {
      this.add(tween);
      await tween.finished;
    }
  }

  /**
   * Waits for a duration in seconds.
   */
  public wait(seconds: number): Promise<void> {
    return new Promise((resolve) => {
      this.add(
        new Tween(() => {}, {
          duration: seconds,
          onComplete: resolve
        })
      );
    });
  }
}
