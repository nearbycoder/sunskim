package com.nearbycoder.sunskim;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ContentResolver;
import android.content.Intent;
import android.database.Cursor;
import android.net.Uri;
import android.provider.OpenableColumns;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebMessage;
import android.webkit.WebMessagePort;
import android.webkit.WebView;
import android.widget.Toast;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** The only file operations are one-shot grants from Android's document picker. */
final class CampaignFiles extends WebChromeClient {
    private static final int OPEN = 201, CREATE = 202;
    private final GameActivity host;
    private final ExecutorService io = Executors.newSingleThreadExecutor();
    private WebMessagePort channel;
    private ValueCallback<Uri[]> callback;
    private byte[] pending;
    private boolean busy, closed;

    CampaignFiles(GameActivity host) {
        this.host = host;
    }

    void connect(WebView view) {
        if (channel != null) channel.close();
        WebMessagePort[] ports = view.createWebMessageChannel();
        channel = ports[0];
        channel.setWebMessageCallback(new WebMessagePort.WebMessageCallback() {
            @Override public void onMessage(WebMessagePort port, WebMessage message) {
                if (!closed && channel == port && !busy) export(message.getData());
            }
        });
        view.postWebMessage(new WebMessage("sunskim:export", new WebMessagePort[] {ports[1]}),
                            Uri.parse(WebPolicy.ORIGIN));
    }

    @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> result,
                                               FileChooserParams params) {
        if (busy || closed || params.getMode() != FileChooserParams.MODE_OPEN
                || params.isCaptureEnabled() || !WebPolicy.ENTRY.equals(WebPolicy.asset(view.getUrl()))) {
            result.onReceiveValue(null);
            return true;
        }
        // Most document providers do not know the .sunskim extension. Check
        // its name, size and JSON below, including when metadata is missing.
        callback = result;
        busy = true;
        choose(new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("*/*"), OPEN);
        return true;
    }

    private void export(String text) {
        if (text == null || text.length() > Campaign.LIMIT) {
            notifyUser("This campaign is too large to export.");
            return;
        }
        busy = true;
        io.execute(() -> {
            byte[] bytes = text.getBytes(StandardCharsets.UTF_8);
            try {
                Campaign.validate(bytes);
                host.runOnUiThread(() -> {
                    if (closed) return;
                    pending = bytes;
                    choose(new Intent(Intent.ACTION_CREATE_DOCUMENT).setType("application/octet-stream")
                        .putExtra(Intent.EXTRA_TITLE, "SUNSKIM.sunskim"), CREATE);
                });
            } catch (IOException invalid) {
                complete(null, "Could not export this campaign.");
            }
        });
    }

    private void choose(Intent intent, int requestCode) {
        intent.addCategory(Intent.CATEGORY_OPENABLE).putExtra(Intent.EXTRA_LOCAL_ONLY, true);
        try {
            host.startActivityForResult(intent, requestCode);
        } catch (ActivityNotFoundException | SecurityException missing) {
            complete(null, "Android's document picker is unavailable.");
        }
    }

    boolean result(int request, int result, Intent data) {
        if (request != OPEN && request != CREATE) return false;
        if (closed || request == OPEN && callback == null || request == CREATE && pending == null) return true;
        if (result != Activity.RESULT_OK || data == null) {
            complete(null, null);
            return true;
        }
        Uri uri = data.getData();
        if (uri == null || !ContentResolver.SCHEME_CONTENT.equals(uri.getScheme())
                || data.getClipData() != null && data.getClipData().getItemCount() > 1) {
            complete(null, "Select one local document.");
            return true;
        }
        byte[] bytes = pending;
        pending = null;
        io.execute(() -> {
            try {
                ContentResolver provider = host.getContentResolver();
                if (request == OPEN) {
                    checkSelection(provider, uri);
                    // FileReader receives only this system-selected URI. No
                    // persistent grants, path strings or library access.
                    complete(uri, null);
                } else {
                    try (OutputStream file = provider.openOutputStream(uri, "wt")) {
                        if (file == null) throw new IOException("Cannot create file");
                        file.write(bytes);
                    }
                    complete(null, "Campaign exported.");
                }
            } catch (IOException | RuntimeException failed) {
                complete(null, request == OPEN
                    ? "Choose a SUNSKIM 2 campaign (.sunskim or .json, up to 4 MiB)."
                    : "Could not save the campaign. Try another folder.");
            }
        });
        return true;
    }

    private static void checkSelection(ContentResolver provider, Uri uri) throws IOException {
        String[] fields = {OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE};
        try (Cursor info = provider.query(uri, fields, null, null, null)) {
            if (info == null || !info.moveToFirst() || !Campaign.acceptsName(info.getString(0))
                    || !info.isNull(1) && info.getLong(1) > Campaign.LIMIT)
                throw new IOException("Invalid document");
        }
        try (InputStream file = provider.openInputStream(uri)) {
            if (file == null) throw new IOException("Cannot open file");
            Campaign.read(file);
        }
    }

    private void complete(Uri uri, String message) {
        host.runOnUiThread(() -> {
            if (closed) return;
            ValueCallback<Uri[]> result = callback;
            callback = null;
            pending = null;
            busy = false;
            if (result != null) result.onReceiveValue(uri == null ? null : new Uri[] {uri});
            if (message != null) notifyUser(message);
        });
    }

    private void notifyUser(String message) {
        Toast.makeText(host, message, Toast.LENGTH_LONG).show();
    }

    void close() {
        closed = true;
        if (channel != null) channel.close();
        if (callback != null) callback.onReceiveValue(null);
        pending = null;
        callback = null;
        io.shutdown();
    }
}
