package com.nearbycoder.sunskim;

import java.util.Arrays;

/** Keep button edges when Android batches several joystick samples into one frame. */
final class PadMotion {
    final int[] axes = new int[6];
    int hat;

    void reset() {
        Arrays.fill(axes, 0);
        hat = 0;
    }

    // Match both thresholds in Web/src/input.js and res/raw/shell.js.
    private static int triggerBand(int value) {
        return value > 290 ? 2 : value > 160 ? 1 : 0;
    }

    boolean sample(int x, int y, int rx, int ry, int left, int right, int hx, int hy) {
        int next = (hx < -500 ? 1 << 14 : hx > 500 ? 1 << 15 : 0)
                 | (hy < -500 ? 1 << 12 : hy > 500 ? 1 << 13 : 0);
        boolean edge = hat != next || triggerBand(left) != triggerBand(axes[4])
                || triggerBand(right) != triggerBand(axes[5]);
        hat = next;
        axes[0] = x;
        axes[1] = y;
        axes[2] = rx;
        axes[3] = ry;
        axes[4] = left;
        axes[5] = right;
        return edge;
    }
}
