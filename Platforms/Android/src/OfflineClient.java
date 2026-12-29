package com.nearbycoder.sunskim;

import android.content.res.AssetManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;

final class OfflineClient extends WebViewClient {
    private final GameActivity host;
    private final AssetManager assets;

    OfflineClient(GameActivity host) {
        this.host = host;
        assets = host.getAssets();
    }

    @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
        if (!"GET".equals(request.getMethod())) return true;
        String url = request.getUrl().toString();
        if (request.isForMainFrame() && WebPolicy.ENTRY.equals(WebPolicy.asset(url))) return false;
        if (WebPolicy.mayBrowse(url, request.isForMainFrame(), request.hasGesture(), request.isRedirect())) {
            host.browse(request.getUrl());
        }
        return true;
    }

    @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
        // WebView runs this callback on worker threads. Never return null, which
        // would let WebView attempt a real network or file load.
        String path = WebPolicy.asset(request.getUrl().toString());
        if ("GET".equals(request.getMethod()) && path != null
                && request.isForMainFrame() == WebPolicy.ENTRY.equals(path)) {
            try {
                // The WebView stream reader handles Range and closes the stream.
                InputStream source = assets.open("www/" + path, AssetManager.ACCESS_STREAMING);
                return response(WebPolicy.mime(path), 200, "OK", source);
            } catch (IOException missing) {
                return response("text/plain", 404, "Not Found", new ByteArrayInputStream(new byte[0]));
            }
        }
        return response("text/plain", 403, "Forbidden", new ByteArrayInputStream(new byte[0]));
    }

    private static WebResourceResponse response(String mime, int code, String reason, InputStream stream) {
        Map<String, String> headers = new HashMap<>();
        headers.put("Content-Security-Policy", WebPolicy.CSP);
        headers.put("X-Content-Type-Options", "nosniff");
        headers.put("Referrer-Policy", "no-referrer");
        headers.put("Cache-Control", "no-store");
        String encoding = mime.startsWith("text/") || "application/json".equals(mime) ? "UTF-8" : null;
        return new WebResourceResponse(mime, encoding, code, reason, headers, stream);
    }

    @Override public void onPageFinished(WebView view, String url) {
        if (WebPolicy.ENTRY.equals(WebPolicy.asset(url))) host.pageReady(view);
    }

    @Override public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
        host.rendererStopped(view);
        return true;
    }
}
