package com.nearbycoder.sunskim;

import java.io.IOException;
import java.util.Objects;
import java.util.zip.ZipFile;

public final class WebPolicyTest {
    private static void check(boolean result, String name) {
        if (!result) throw new AssertionError(name);
    }

    private static void path(String url, String expected) {
        check(Objects.equals(WebPolicy.asset(url), expected), url);
    }

    public static void main(String[] args) throws IOException {
        String origin = WebPolicy.ORIGIN;
        path(WebPolicy.START, WebPolicy.ENTRY);
        path(origin + "/play/", WebPolicy.ENTRY);
        path(origin + "/play/game.js?v=2#ignored", "play/game.js");
        path(origin + "/play/assets/fleet.bin", "play/assets/fleet.bin");
        path(origin + "/assets/Barlow-SemiBold.woff2", "assets/Barlow-SemiBold.woff2");
        path(null, null);
        for (String url : new String[] {
                "file:///android_asset/www/play/index.html", "content://example/asset",
                "javascript:void(0)", "http://appassets.androidplatform.net/play/index.html",
                "https://user@appassets.androidplatform.net/play/index.html",
                origin + ".invalid/play/index.html", origin + ":443/play/index.html",
                origin + "/private/key.p12", origin + "/play/../secret.txt",
                origin + "/play/..\\secret.txt", origin + "/play/.secret.txt",
                origin + "/play/%2e%2e/assets/x.png", origin + "/play/%252fpasswd.txt",
                origin + "/play/abc%2fx.txt", origin + "/play/\t.txt", origin + "/assets//x.png",
                origin + "/play/test.html", origin + "/play/test.apk",
                origin + "/assets/", origin + "/play/assets/x.foo", origin + "/play/assets/#x.png"
        }) {
            path(url, null);
            check(!WebPolicy.mayBrowse(url, true, true, false), url);
        }
        check(!WebPolicy.mayBrowse(origin + "/play/", true, true, false), "retry stays in WebView");

        for (String url : new String[] {
            "https://nearbycoder.github.io/sunskim/", "https://github.com/nearbycoder/sunskim"
        }) {
            check(WebPolicy.mayBrowse(url, true, true, false), "explicit tap");
            check(!WebPolicy.mayBrowse(url, false, true, false), "iframe");
            check(!WebPolicy.mayBrowse(url, true, false, false), "script");
            check(!WebPolicy.mayBrowse(url, true, true, true), "redirect");
            check(!WebPolicy.mayBrowse(url + "?url=other", true, true, false), "unexpected query");
            check(!WebPolicy.mayBrowse(url + "/other", true, true, false), "unexpected path");
            path(url, null);
        }
        check("font/woff2".equals(WebPolicy.mime("title.woff2")), "WOFF2");
        check("text/javascript".equals(WebPolicy.mime("game.js")), "JS");
        check("application/octet-stream".equals(WebPolicy.mime("fleet.bin")), "model pack");
        check("audio/mpeg".equals(WebPolicy.mime("music.mp3")), "MP3");
        check("image/webp".equals(WebPolicy.mime("sky.webp")), "WebP");
        check("text/css".equals(WebPolicy.mime("game.css")), "CSS");
        check("text/html".equals(WebPolicy.mime(WebPolicy.ENTRY)), "HTML");
        check(WebPolicy.CSP.contains("script-src 'self'") && WebPolicy.CSP.contains("connect-src 'self'"),
              "network isolation");
        try (ZipFile apk = new ZipFile(args[0])) {
            String prefix = "assets/www/";
            long count = apk.stream().filter(file -> file.getName().startsWith(prefix)).peek(file -> {
                String asset = file.getName().substring(prefix.length());
                path(origin + "/" + asset, asset);
            }).count();
            check(count > 0, "APK contains no game files");
            System.out.println("Policy tests passed. All " + count + " game files have valid local URLs and MIME types.");
        }
    }
}
