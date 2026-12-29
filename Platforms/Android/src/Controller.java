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
    private int keys, hat;
    private final int[] axes = new int[6];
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
        keys = hat = 0;
        Arrays.fill(axes, 0);
        cancelMotion();
    }

    private void cancelMotion() {
        if (pending) host.getWindow().getDecorView().removeCallbacks(flush);
        pending = false;
    }

    private void send() {
        cancelMotion();
        // Only numbers from InputEvent, never a device name or other text.
        host.hostCall("pad(" + (keys | hat) + "," + Arrays.toString(axes) + ")");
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

    private static int axis(MotionEvent event, int axis) {
        return Math.round(Math.max(-1f, Math.min(1f, event.getAxisValue(axis))) * 1000);
    }

    boolean motion(MotionEvent event) {
        if (!event.isFromSource(InputDevice.SOURCE_JOYSTICK)
                || event.getActionMasked() != MotionEvent.ACTION_MOVE) return false;
        if (device != -1 && event.getDeviceId() != device) return true;
        InputDevice pad = event.getDevice();
        if (pad == null) return false;
        int x = axis(event, MotionEvent.AXIS_HAT_X);
        int y = axis(event, MotionEvent.AXIS_HAT_Y);
        int next = (x < -500 ? 1 << 14 : x > 500 ? 1 << 15 : 0)
                 | (y < -500 ? 1 << 12 : y > 500 ? 1 << 13 : 0);
        boolean standard = pad.getMotionRange(MotionEvent.AXIS_Z) != null
                        && pad.getMotionRange(MotionEvent.AXIS_RZ) != null;
        axes[0] = axis(event, MotionEvent.AXIS_X);
        axes[1] = axis(event, MotionEvent.AXIS_Y);
        axes[2] = axis(event, standard ? MotionEvent.AXIS_Z : MotionEvent.AXIS_RX);
        axes[3] = axis(event, standard ? MotionEvent.AXIS_RZ : MotionEvent.AXIS_RY);
        axes[4] = Math.max(axis(event, MotionEvent.AXIS_LTRIGGER), axis(event, MotionEvent.AXIS_BRAKE));
        axes[5] = Math.max(axis(event, MotionEvent.AXIS_RTRIGGER), axis(event, MotionEvent.AXIS_GAS));
        device = event.getDeviceId();
        if (hat != next) {
            hat = next;
            send();
        } else if (!pending) {
            // Limit joystick traffic to one bridge call per display frame.
            pending = true;
            host.getWindow().getDecorView().postOnAnimation(flush);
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
