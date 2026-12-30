package com.nearbycoder.sunskim;

import android.hardware.input.InputManager;
import android.view.InputDevice;
import android.view.KeyEvent;
import android.view.MotionEvent;
import java.util.Arrays;

/** One local player. Expose Android pad events in the W3C standard layout. */
final class Controller implements InputManager.InputDeviceListener {
    private final GameActivity host;
    private final InputManager input;
    private int device = -1;
    private int keys;
    private final PadMotion motion = new PadMotion();
    private boolean pending;
    private final Runnable flush = this::send;

    Controller(GameActivity host) {
        this.host = host;
        input = host.getSystemService(InputManager.class);
        input.registerInputDeviceListener(this, null);
    }

    void close() {
        reset();
        input.unregisterInputDeviceListener(this);
    }

    void reset() {
        device = -1;
        keys = 0;
        motion.reset();
        cancelMotion();
    }

    private void cancelMotion() {
        if (pending) host.getWindow().getDecorView().removeCallbacks(flush);
        pending = false;
    }

    private void send() {
        cancelMotion();
        // Only numbers from InputEvent, never a device name or other text.
        host.hostCall("pad(" + (keys | motion.hat) + "," + Arrays.toString(motion.axes) + ")");
    }

    private static int button(int code) {
        switch (code) {
            case KeyEvent.KEYCODE_BUTTON_A: return 0;
            case KeyEvent.KEYCODE_BUTTON_B: return 1;
            case KeyEvent.KEYCODE_BUTTON_X: return 2;
            case KeyEvent.KEYCODE_BUTTON_Y: return 3;
            case KeyEvent.KEYCODE_BUTTON_L1: return 4;
            case KeyEvent.KEYCODE_BUTTON_R1: return 5;
            case KeyEvent.KEYCODE_BUTTON_L2: return 6;
            case KeyEvent.KEYCODE_BUTTON_R2: return 7;
            case KeyEvent.KEYCODE_BUTTON_SELECT: return 8;
            case KeyEvent.KEYCODE_BUTTON_START: return 9;
            case KeyEvent.KEYCODE_BUTTON_THUMBL: return 10;
            case KeyEvent.KEYCODE_BUTTON_THUMBR: return 11;
            case KeyEvent.KEYCODE_DPAD_UP: return 12;
            case KeyEvent.KEYCODE_DPAD_DOWN: return 13;
            case KeyEvent.KEYCODE_DPAD_LEFT: return 14;
            case KeyEvent.KEYCODE_DPAD_RIGHT: return 15;
            default: return -1;
        }
    }

    boolean key(KeyEvent event) {
        int index = button(event.getKeyCode());
        if (index < 0) return false;
        InputDevice pad = event.getDevice();
        if (pad == null || (!pad.supportsSource(InputDevice.SOURCE_GAMEPAD)
                          && !pad.supportsSource(InputDevice.SOURCE_JOYSTICK))) return false;
        if (device != -1 && event.getDeviceId() != device) return true;
        int bit = 1 << index;
        int next = event.getAction() == KeyEvent.ACTION_DOWN ? keys | bit : keys & ~bit;
        if (next != keys) {
            device = event.getDeviceId();
            keys = next;
            send();
        }
        return true;
    }

    private static int axis(MotionEvent event, int axis, int sample) {
        float value = sample < 0 ? event.getAxisValue(axis) : event.getHistoricalAxisValue(axis, sample);
        return Math.round(Math.max(-1f, Math.min(1f, value)) * 1000);
    }

    boolean motion(MotionEvent event) {
        if (!event.isFromSource(InputDevice.SOURCE_JOYSTICK)
                || event.getActionMasked() != MotionEvent.ACTION_MOVE) return false;
        if (device != -1 && event.getDeviceId() != device) return true;
        InputDevice pad = event.getDevice();
        if (pad == null) return false;
        boolean standard = pad.getMotionRange(MotionEvent.AXIS_Z) != null
                        && pad.getMotionRange(MotionEvent.AXIS_RZ) != null;
        device = event.getDeviceId();
        // A quick tap can start and finish inside the history of one event.
        // Send trigger and hat changes immediately. Only the latest stick
        // position needs to cross the bridge on the next display frame.
        int history = event.getHistorySize();
        for (int i = 0; i <= history; i++) {
            int p = i == history ? -1 : i;
            boolean edge = motion.sample(
                    axis(event, MotionEvent.AXIS_X, p), axis(event, MotionEvent.AXIS_Y, p),
                    axis(event, standard ? MotionEvent.AXIS_Z : MotionEvent.AXIS_RX, p),
                    axis(event, standard ? MotionEvent.AXIS_RZ : MotionEvent.AXIS_RY, p),
                    Math.max(axis(event, MotionEvent.AXIS_LTRIGGER, p), axis(event, MotionEvent.AXIS_BRAKE, p)),
                    Math.max(axis(event, MotionEvent.AXIS_RTRIGGER, p), axis(event, MotionEvent.AXIS_GAS, p)),
                    axis(event, MotionEvent.AXIS_HAT_X, p), axis(event, MotionEvent.AXIS_HAT_Y, p));
            if (edge) send();
            else if (i == history && !pending) {
                pending = true;
                host.getWindow().getDecorView().postOnAnimation(flush);
            }
        }
        return true;
    }

    @Override public void onInputDeviceAdded(int id) {}
    @Override public void onInputDeviceChanged(int id) {}
    @Override public void onInputDeviceRemoved(int id) {
        if (id == device) {
            reset();
            host.hostCall("disconnect()");
        }
    }
}
