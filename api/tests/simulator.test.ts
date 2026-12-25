import { afterEach, describe, expect, it, vi } from 'vitest';
import { randomDelivery } from '../src/cricket/sim';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('cricket simulator', () => {
  it('uses the injected random generator for wicket selection', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const values = [0.99, 0.99];
    const rng = vi.fn(() => values.shift() ?? 0);

    expect(randomDelivery(rng)).toEqual({
      runs: 0,
      extraType: null,
      wicketType: 'run out',
    });
    expect(rng).toHaveBeenCalledTimes(2);
  });
});
