package com.nearbycoder.sunskim;

import java.util.Arrays;

public final class PadMotionTest {
    private static void check(boolean ok) {
        if (!ok) throw new AssertionError("Unexpected controller transition");
    }

    private static boolean sample(PadMotion pad, int side, int value) {
        return pad.sample(-1, 2, -3, 4, side == 0 ? value : 0, side == 1 ? value : 0, 0, 0);
    }

    public static void main(String[] args) {
        PadMotion pad = new PadMotion();
        int pairs = 0;
        for (int side = 0; side < 2; side++) {
            pad.reset();
            for (int from = 0; from <= 1000; from++) {
                for (int to = 0; to <= 1000; to++) {
                    sample(pad, side, from);
                    // Compare the effect on both a held and a resting input.
                    boolean press = (from > 290) != (to > 290);
                    boolean release = (from <= 160) != (to <= 160);
                    check(sample(pad, side, to) == (press || release));
                    check(pad.axes[4 + side] == to);
                    pairs++;
                }
            }
        }
        pad.reset();
        check(!pad.sample(100, -10, 300, 400, 0, 0, -500, 500));
        check(Arrays.equals(pad.axes, new int[]{100, -10, 300, 400, 0, 0}));
        check(pad.sample(0, 0, 0, 0, 0, 0, -501, 501));
        check(pad.hat == ((1 << 14) | (1 << 13)));
        check(!pad.sample(990, -999, 200, 810, 0, 0, -900, 900));
        check(pad.sample(0, 0, 0, 0, 0, 0, 501, -501));
        check(pad.hat == ((1 << 15) | (1 << 12)));
        pad.reset();
        check(pad.hat == 0 && Arrays.equals(pad.axes, new int[6]));
        System.out.println("PASS " + pairs + " Android trigger pairs, D-pad, stick and reset");
    }
}
