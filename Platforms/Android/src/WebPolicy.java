package com.nearbycoder.sunskim;

import java.net.URI;
import java.net.URISyntaxException;
import java.util.Locale;
import java.util.regex.Pattern;

/** Shared by the WebView and the host-side tests. All URLs start out untrusted. */
final class WebPolicy {
    static final String ORIGIN = "https://appassets.androidplatform.net";
    static final String ENTRY = "play/index.html";
    static final String START = ORIGIN + "/" + ENTRY;
    static final String CSP = "default-src 'none'; script-src 'self'; "
            + "style-src 'self' 'unsafe-inline'; connect-src 'self'; "
            + "font-src 'self'; img-src 'self' data: blob:; media-src 'self' blob:; "
            + "base-uri 'none'; object-src 'none'; frame-ancestors 'none'; "
            + "frame-src 'none'; worker-src 'none'; form-action 'none'";
    private static final Pattern PART = Pattern.compile("[a-zA-Z0-9_][a-zA-Z0-9_.-]*");

    private WebPolicy() {}

    static String asset(String url) {
        // Keep path octets encoded. Rejecting '%' also excludes encoded slashes
        // and dot segments. Query strings on versioned CSS and JS are harmless.
        if (url == null || !url.startsWith(ORIGIN + "/")) return null;
        try {
            String path = new URI(url).getRawPath().substring(1);
            if ("play/".equals(path)) return ENTRY;
            if (!path.startsWith("play/") && !path.startsWith("assets/")) return null;
            for (String segment : path.split("/", -1)) {
                if (!PART.matcher(segment).matches()) return null;
            }
            return mime(path) == null ? null : path;
        } catch (URISyntaxException e) {
            return null;
        }
    }

    static boolean mayBrowse(String url, boolean mainFrame, boolean gesture, boolean redirect) {
        return mainFrame && gesture && !redirect
            && ("https://nearbycoder.github.io/sunskim/".equals(url)
                || "https://github.com/nearbycoder/sunskim".equals(url));
    }

    static String mime(String path) {
        if (ENTRY.equals(path)) return "text/html";
        switch (path.substring(path.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT)) {
            case "js": case "mjs": return "text/javascript";
            case "css": return "text/css";
            case "txt": return "text/plain";
            case "json": return "application/json";
            case "bin": return "application/octet-stream";
            case "glb": return "model/gltf-binary";
            case "gltf": return "model/gltf+json";
            case "wasm": return "application/wasm";
            case "woff": return "font/woff";
            case "woff2": return "font/woff2";
            case "ttf": return "font/ttf";
            case "otf": return "font/otf";
            case "png": return "image/png";
            case "jpg": case "jpeg": return "image/jpeg";
            case "webp": return "image/webp";
            case "avif": return "image/avif";
            case "svg": return "image/svg+xml";
            case "ico": return "image/x-icon";
            case "mp3": return "audio/mpeg";
            case "m4a": return "audio/mp4";
            case "ogg": case "opus": return "audio/ogg";
            case "wav": return "audio/wav";
            case "mp4": return "video/mp4";
            case "webm": return "video/webm";
            default: return null;
        }
    }
}
