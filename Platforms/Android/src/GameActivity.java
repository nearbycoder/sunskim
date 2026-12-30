package com.nearbycoder.sunskim;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.content.res.Configuration;
import android.graphics.Insets;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.DisplayCutout;
import android.view.KeyEvent;
import android.view.MotionEvent;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.CookieManager;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.widget.FrameLayout;
import android.widget.Toast;
import android.window.OnBackInvokedDispatcher;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;

@SuppressWarnings("deprecation")
public final class GameActivity extends Activity {
    private WebView game;
    private FrameLayout frame;
    private Controller controller;
    private CampaignFiles documents;
    private boolean resumed;
    private boolean waitingForBack;
    private int densityDpi;
    private String gestureInsets = "insets(0,0,0,0)";

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        densityDpi = getResources().getConfiguration().densityDpi;
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
        Window window = getWindow();
        if (Build.VERSION.SDK_INT >= 30) window.setDecorFitsSystemWindows(false);
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams attrs = window.getAttributes();
            attrs.layoutInDisplayCutoutMode = Build.VERSION.SDK_INT >= 30
                ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS
                : WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            window.setAttributes(attrs);
        }
        frame = new FrameLayout(this);
        frame.setBackgroundColor(getColor(R.color.night));
        frame.setOnApplyWindowInsetsListener(this::protectControls);
        setContentView(frame);
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::goBack);
        }
        try {
            game = new WebView(this);
        } catch (RuntimeException unavailable) {
            recovery("Enable or update Android System WebView to run SUNSKIM.");
            return;
        }
        WebView.setWebContentsDebuggingEnabled(false);
        WebSettings settings = game.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setBlockNetworkLoads(true);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setGeolocationEnabled(false);
        settings.setSupportMultipleWindows(false);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setSupportZoom(false);
        settings.setUseWideViewPort(true);
        settings.setTextZoom(100);
        // Controller input also unlocks the game's own gesture-gated Web Audio.
        settings.setMediaPlaybackRequiresUserGesture(false);
        CookieManager.getInstance().setAcceptThirdPartyCookies(game, false);
        game.setDownloadListener((url, userAgent, disposition, mime, size) -> {});
        game.setWebViewClient(new OfflineClient(this));
        documents = new CampaignFiles(this);
        game.setWebChromeClient(documents);
        game.setBackgroundColor(getColor(R.color.night));
        game.setOverScrollMode(View.OVER_SCROLL_NEVER);
        game.setHorizontalScrollBarEnabled(false);
        game.setVerticalScrollBarEnabled(false);
        game.setKeepScreenOn(true);
        game.setFocusableInTouchMode(true);
        game.setLongClickable(false);
        frame.addView(game);
        game.requestFocus();
        controller = new Controller(this);
        game.loadUrl(WebPolicy.START);
    }

    @Override public void onConfigurationChanged(Configuration config) {
        super.onConfigurationChanged(config);
        if (densityDpi == config.densityDpi) return;
        densityDpi = config.densityDpi;
        if (game == null) return;
        if (resumed) suspendGame();
        game.postOnAnimation(this::refreshViewport);
    }

    // A display-size change can alter devicePixelRatio without changing
    // the window's physical bounds. WebView can then retain the old CSS
    // width until its next size notification. Relayout in one frame so
    // the renderer keeps its campaign, pending saves and controller.
    private void refreshViewport() {
        WebView view = game;
        if (view == null || view.getHeight() < 2) return;
        int left = view.getLeft(), top = view.getTop();
        int right = view.getRight(), bottom = view.getBottom();
        view.layout(left, top, right, bottom - 1);
        view.layout(left, top, right, bottom);
        view.requestApplyInsets();
    }

    // Keep actual cutouts outside WebView even on versions without CSS safe
    // areas. The scene can fill gesture areas, but keep the HUD clear of them.
    private WindowInsets protectControls(View view, WindowInsets insets) {
        if (Build.VERSION.SDK_INT >= 28) {
            DisplayCutout cut = insets.getDisplayCutout();
            int left = cut == null ? 0 : cut.getSafeInsetLeft();
            int top = cut == null ? 0 : cut.getSafeInsetTop();
            int right = cut == null ? 0 : cut.getSafeInsetRight();
            int bottom = cut == null ? 0 : cut.getSafeInsetBottom();
            view.setPadding(left, top, right, bottom);
            if (Build.VERSION.SDK_INT >= 29) {
                Insets safe = Build.VERSION.SDK_INT >= 30
                    ? insets.getInsets(WindowInsets.Type.mandatorySystemGestures())
                    : insets.getMandatorySystemGestureInsets();
                String next = "insets(" + Math.max(0, safe.left - left) + ","
                    + Math.max(0, safe.top - top) + "," + Math.max(0, safe.right - right)
                    + "," + Math.max(0, safe.bottom - bottom) + ")";
                if (!next.equals(gestureInsets)) {
                    gestureInsets = next;
                    hostCall(gestureInsets);
                }
            }
            if (Build.VERSION.SDK_INT >= 30) return WindowInsets.CONSUMED;
            return insets.consumeDisplayCutout().consumeSystemWindowInsets();
        }
        return insets;
    }

    private void immersive() {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController bars = getWindow().getInsetsController();
            if (bars != null) {
                bars.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                bars.hide(WindowInsets.Type.systemBars());
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
    }

    void pageReady(WebView view) {
        if (view != game) return;
        StringBuilder script = new StringBuilder();
        try (InputStream stream = getResources().openRawResource(R.raw.shell);
             InputStreamReader reader = new InputStreamReader(stream, "UTF-8")) {
            char[] chunk = new char[2048];
            for (int n; (n = reader.read(chunk)) != -1;) script.append(chunk, 0, n);
        } catch (IOException missing) {
            recovery("The Android controls could not load. Reinstall SUNSKIM if this continues.");
            return;
        }
        view.evaluateJavascript(script.toString(), result -> {
            if (view == game) {
                hostCall(gestureInsets);
                documents.connect(view);
            }
        });
        if (!resumed) suspendGame();
    }

    // The page never gets a Java object or a JavaScript interface. Only fixed
    // code and numeric input or inset state pass from the host to the game.
    void hostCall(String command) {
        if (game != null) game.evaluateJavascript("window.sunskimAndroid && sunskimAndroid." + command, null);
    }

    @Override public void onBackPressed() { goBack(); }

    @Override protected void onActivityResult(int request, int result, Intent data) {
        if (documents == null || !documents.result(request, result, data))
            super.onActivityResult(request, result, data);
    }

    private void goBack() {
        if (game == null) {
            finish();
        } else if (!waitingForBack) {
            waitingForBack = true;
            game.evaluateJavascript("window.sunskimAndroid && sunskimAndroid.back()", handled -> {
                waitingForBack = false;
                if (!"true".equals(handled)) finish();
            });
        }
    }

    void browse(Uri destination) {
        // Resolve a neutral https URL first so App Links cannot route a tap to a
        // native GitHub client. Never use intent extras or packages from HTML.
        Intent link = new Intent(Intent.ACTION_VIEW, Uri.parse("https://example.invalid/"))
            .addCategory(Intent.CATEGORY_BROWSABLE);
        ResolveInfo handler = getPackageManager().resolveActivity(link, PackageManager.MATCH_DEFAULT_ONLY);
        if (handler != null && handler.activityInfo != null
                && !"android".equals(handler.activityInfo.packageName)) {
            try {
                startActivity(link.setData(destination).setPackage(handler.activityInfo.packageName));
                return;
            } catch (ActivityNotFoundException | SecurityException ignored) {
                // The browser may have been disabled while resolving the link.
            }
        }
        Toast.makeText(this, "Set a default browser to open this link.", Toast.LENGTH_SHORT).show();
    }

    @Override public boolean dispatchKeyEvent(KeyEvent event) {
        if (resumed && controller != null && controller.key(event)) return true;
        return super.dispatchKeyEvent(event);
    }

    @Override public boolean dispatchGenericMotionEvent(MotionEvent event) {
        if (resumed && controller != null && controller.motion(event)) return true;
        return super.dispatchGenericMotionEvent(event);
    }

    private void suspendGame() {
        if (controller != null) controller.reset();
        // Blur invokes the game's existing input reset, save, pause and
        // AudioContext.suspend handlers before the WebView itself is paused.
        hostCall("suspend()");
    }

    @Override public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused) immersive();
        else if (resumed) suspendGame();
    }

    @Override protected void onPause() {
        resumed = false;
        if (game != null) {
            suspendGame();
            game.onPause();
            game.pauseTimers();
        }
        super.onPause();
    }

    @Override protected void onResume() {
        super.onResume();
        resumed = true;
        immersive();
        if (game != null) {
            game.resumeTimers();
            game.onResume();
        }
    }

    void rendererStopped(WebView view) {
        if (view == game) {
            disposeGame();
            if (!isFinishing() && !isDestroyed()) {
                recovery("Android closed the game view. Reopen SUNSKIM to continue from your last save.");
            }
        }
    }

    private void recovery(String message) {
        new AlertDialog.Builder(this).setTitle("SUNSKIM").setMessage(message)
            .setPositiveButton("Reopen", (dialog, which) -> recreate())
            .setNegativeButton("Close", (dialog, which) -> finish())
            .setOnCancelListener(dialog -> finish()).show();
    }

    private void disposeGame() {
        if (documents != null) {
            documents.close();
            documents = null;
        }
        if (controller != null) {
            controller.close();
            controller = null;
        }
        if (game != null) {
            WebView old = game;
            game = null;
            frame.removeView(old);
            old.destroy();
        }
    }

    @Override protected void onDestroy() {
        disposeGame();
        super.onDestroy();
    }
}
