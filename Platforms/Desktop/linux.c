// SUNSKIM 2.1.2 | Linux x86-64, GTK 3 and the distribution's sandboxed WebKit.
#include <dlfcn.h>
#include <stdio.h>
#include <glib/gstdio.h>
#include <webkit2/webkit2.h>

#define SCHEME "sunskim"
#define ORIGIN SCHEME "://campaign"
#include "bundle.h"

extern const unsigned char campaign_start[], campaign_end[];

// Both GTK 3 WebKit ABIs export these functions. No Soup objects cross the
// boundary, so an updated 4.0 runtime is also usable on older distributions.
#define WEBKIT_API_LIST(X) \
    X(get_major_version) X(get_minor_version) X(get_micro_version) \
    X(website_data_manager_new) X(web_context_new_with_website_data_manager) \
    X(web_context_set_sandbox_enabled) X(web_context_get_sandbox_enabled) \
    X(web_context_get_security_manager) X(web_context_register_uri_scheme) \
    X(security_manager_register_uri_scheme_as_secure) \
    X(security_manager_register_uri_scheme_as_cors_enabled) \
    X(security_manager_register_uri_scheme_as_display_isolated) \
    X(web_view_new_with_context) X(web_view_get_settings) X(web_view_load_uri) \
    X(web_view_evaluate_javascript) X(web_view_get_uri) \
    X(uri_scheme_request_get_uri) X(uri_scheme_request_get_http_method) \
    X(uri_scheme_response_new) X(uri_scheme_response_set_status) \
    X(uri_scheme_response_set_content_type) X(uri_scheme_request_finish_with_response) \
    X(navigation_policy_decision_get_navigation_action) \
    X(navigation_action_get_request) X(navigation_action_is_user_gesture) \
    X(navigation_action_get_navigation_type) X(uri_request_get_uri) \
    X(policy_decision_ignore) X(policy_decision_use) X(policy_decision_download) \
    X(pointer_lock_permission_request_get_type) X(permission_request_allow) \
    X(permission_request_deny) X(file_chooser_request_cancel) \
    X(file_chooser_request_get_select_multiple) X(file_chooser_request_select_files) \
    X(download_get_request) X(download_get_response) X(download_get_web_view) \
    X(download_set_destination) X(download_set_allow_overwrite) X(download_cancel) \
    X(uri_response_get_content_length) X(uri_response_get_mime_type)

#define DECLARE(name) __typeof__(&webkit_##name) name;
static struct { WEBKIT_API_LIST(DECLARE) } wk;
#undef DECLARE

static gboolean load_webkit(void) {
    void *lib = dlopen("libwebkit2gtk-4.1.so.0", RTLD_NOW | RTLD_LOCAL);
    if (!lib) lib = dlopen("libwebkit2gtk-4.0.so.37", RTLD_NOW | RTLD_LOCAL);
    if (!lib) {
        g_printerr("WebKitGTK could not be loaded: %s\n", dlerror());
        return FALSE;
    }
#define RESOLVE(name) \
    wk.name = dlsym(lib, "webkit_" #name); \
    if (!wk.name) { g_printerr("Missing WebKitGTK function: %s\n", #name); return FALSE; }
    WEBKIT_API_LIST(RESOLVE)
#undef RESOLVE
    return wk.get_major_version() == 2 && wk.get_minor_version() >= 40;
}

static gboolean digest_ok(void) {
    size_t size = (uintptr_t)campaign_end - (uintptr_t)campaign_start;
    if (!verify_catalogue(size)) return FALSE;
    GChecksum *sum = g_checksum_new(G_CHECKSUM_SHA256);
    g_checksum_update(sum, campaign_start, size);
    guchar digest[32];
    gsize len = sizeof digest;
    g_checksum_get_digest(sum, digest, &len);
    g_checksum_free(sum);
    return len == sizeof digest && !memcmp(digest, bundle_hash, len);
}

static GInputStream *open_asset(const Asset *a) {
    return g_memory_input_stream_new_from_data(a ? campaign_start + a->offset :
                                              (const guint8 *)"", a ? a->size : 0, NULL);
}

static WebKitURISchemeResponse *make_response(GInputStream *stream, const Asset *a) {
    WebKitURISchemeResponse *response = wk.uri_scheme_response_new(stream, a ? a->size : 0);
    if (!response) return NULL;
    wk.uri_scheme_response_set_status(response, a ? 200 : 404, a ? "OK" : "Not found");
    wk.uri_scheme_response_set_content_type(response, a ? a->mime : "text/plain");
    return response;
}

// No display, web process, player data or network needed for the archive test.
static int verify(gboolean runtime) {
    if (!digest_ok()) return 1;
    if (runtime) {
        if (!load_webkit()) return 2;
        g_print("WebKitGTK %u.%u.%u\n", wk.get_major_version(),
                wk.get_minor_version(), wk.get_micro_version());
    }
    for (size_t i = 0; i < ASSET_COUNT; i++) {
        const Asset *a = assets + i;
        GInputStream *stream = open_asset(a);
        if (runtime) {
            WebKitURISchemeResponse *response = make_response(stream, a);
            if (!response) return 5;
            g_object_unref(response);
        }
        unsigned char block[16384];
        size_t pos = 0;
        while (pos < a->size) {
            gssize n = g_input_stream_read(stream, block, sizeof block, NULL, NULL);
            if (n <= 0 || (size_t)n > a->size - pos ||
                memcmp(block, campaign_start + a->offset + pos, n)) return 3;
            pos += n;
        }
        if (g_input_stream_read(stream, block, 1, NULL, NULL) != 0) return 4;
        g_object_unref(stream);
    }
    g_print("PASS: %zu assets, routing, GIO streams, SHA-256 " BUNDLE_HEX "\n", ASSET_COUNT);
    return 0;
}

static void serve(WebKitURISchemeRequest *request, gpointer user_data) {
    const Asset *a = resource(wk.uri_scheme_request_get_uri(request),
                              wk.uri_scheme_request_get_http_method(request));
    GInputStream *stream = open_asset(a);
    WebKitURISchemeResponse *response = make_response(stream, a);
    wk.uri_scheme_request_finish_with_response(request, response);
    g_object_unref(response);
    g_object_unref(stream);
}

static GtkWidget *window;
static WebKitWebView *view;
static gboolean html_fullscreen, key_down, closing;

#ifdef SUNSKIM_PLAYTEST
#include "tests/linux.inc"
#endif

static int error_box(const char *detail) {
    g_printerr("SUNSKIM: %s\n", detail);
#ifndef SUNSKIM_PLAYTEST
    GtkWidget *dialog = gtk_message_dialog_new(window ? GTK_WINDOW(window) : NULL,
        GTK_DIALOG_MODAL, GTK_MESSAGE_ERROR, GTK_BUTTONS_CLOSE, "%s", detail);
    gtk_window_set_title(GTK_WINDOW(dialog), "SUNSKIM");
    gtk_dialog_run(GTK_DIALOG(dialog));
    gtk_widget_destroy(dialog);
#endif
    return 1;
}

static gboolean policy(WebKitWebView *webview, WebKitPolicyDecision *decision,
                       WebKitPolicyDecisionType type, gpointer data) {
    if (type == WEBKIT_POLICY_DECISION_TYPE_RESPONSE) return FALSE;
    if (type != WEBKIT_POLICY_DECISION_TYPE_NAVIGATION_ACTION &&
        type != WEBKIT_POLICY_DECISION_TYPE_NEW_WINDOW_ACTION) {
        wk.policy_decision_ignore(decision);
        return TRUE;
    }
    WebKitNavigationAction *action = wk.navigation_policy_decision_get_navigation_action(
        (WebKitNavigationPolicyDecision *)decision);
    const char *uri = wk.uri_request_get_uri(wk.navigation_action_get_request(action));
    if (type == WEBKIT_POLICY_DECISION_TYPE_NAVIGATION_ACTION && is_entry(uri)) {
        wk.policy_decision_use(decision);
    } else if (type == WEBKIT_POLICY_DECISION_TYPE_NAVIGATION_ACTION &&
               is_entry(wk.web_view_get_uri(webview)) && save_blob(uri) &&
               wk.navigation_action_is_user_gesture(action)) {
        wk.policy_decision_download(decision);
    } else {
        const char *external = external_link(uri, wk.navigation_action_is_user_gesture(action) &&
            wk.navigation_action_get_navigation_type(action) == WEBKIT_NAVIGATION_TYPE_LINK_CLICKED);
        if (external) gtk_show_uri_on_window(GTK_WINDOW(window), external, GDK_CURRENT_TIME, NULL);
        wk.policy_decision_ignore(decision);
    }
    return TRUE;
}

static gboolean permission(WebKitWebView *webview, WebKitPermissionRequest *request, gpointer data) {
    if (G_TYPE_CHECK_INSTANCE_TYPE(request, wk.pointer_lock_permission_request_get_type()) &&
        is_entry(wk.web_view_get_uri(webview))) wk.permission_request_allow(request);
    else wk.permission_request_deny(request);
    return TRUE;
}

// Only user-selected saves are passed to the sandbox. The campaign validates
// the JSON game, version and complete save state before accepting an import.
static gchar *choose_save(const char *suggestion) {
    const gboolean exporting = suggestion != NULL;
    GtkFileChooserNative *dialog = gtk_file_chooser_native_new(
        exporting ? "Export SUNSKIM save" : "Import SUNSKIM save", GTK_WINDOW(window),
        exporting ? GTK_FILE_CHOOSER_ACTION_SAVE : GTK_FILE_CHOOSER_ACTION_OPEN,
        exporting ? "_Save" : "_Open", "_Cancel");
    GtkFileChooser *chooser = GTK_FILE_CHOOSER(dialog);
    gtk_file_chooser_set_local_only(chooser, TRUE);
    GtkFileFilter *filter = gtk_file_filter_new();
    gtk_file_filter_set_name(filter, "SUNSKIM saves");
    gtk_file_filter_add_pattern(filter, "*.sunskim");
    if (exporting) {
        gtk_file_chooser_set_current_name(chooser, suggestion);
        gtk_file_chooser_set_do_overwrite_confirmation(chooser, TRUE);
    } else {
        gtk_file_filter_add_pattern(filter, "*.json");
    }
    gtk_file_chooser_add_filter(chooser, filter);
    gchar *path = NULL;
    if (gtk_native_dialog_run(GTK_NATIVE_DIALOG(dialog)) == GTK_RESPONSE_ACCEPT)
        path = gtk_file_chooser_get_filename(chooser);
    g_object_unref(dialog);
    return path;
}

static gboolean file_request(WebKitWebView *webview, WebKitFileChooserRequest *request, gpointer data) {
    gchar *path = NULL;
    if (is_entry(wk.web_view_get_uri(webview)) && !wk.file_chooser_request_get_select_multiple(request))
        path = choose_save(NULL);
    GStatBuf st;
    if (path && (g_str_has_suffix(path, ".sunskim") || g_str_has_suffix(path, ".json")) &&
        !g_lstat(path, &st) && S_ISREG(st.st_mode) && st.st_size > 0 && st.st_size <= SAVE_LIMIT) {
        const gchar *files[] = {path, NULL};
        wk.file_chooser_request_select_files(request, files);
    } else {
        wk.file_chooser_request_cancel(request);
        if (path) error_box("Choose a regular .sunskim or .json save file up to 4 MiB.");
    }
    g_free(path);
    return TRUE;
}

static gboolean destination(WebKitDownload *request, const gchar *suggestion, gpointer data) {
    WebKitURIResponse *response = wk.download_get_response(request);
    if (!response || !save_name(suggestion) || !save_type(wk.uri_response_get_mime_type(response),
                                                         wk.uri_response_get_content_length(response))) {
        wk.download_cancel(request);
        return TRUE;
    }
    gchar *path = choose_save(suggestion);
    gchar *uri = NULL;
    if (path && g_str_has_suffix(path, ".sunskim") && !g_file_test(path, G_FILE_TEST_IS_SYMLINK))
        uri = g_filename_to_uri(path, NULL, NULL);
    if (uri) {
        wk.download_set_allow_overwrite(request, TRUE);
        wk.download_set_destination(request, uri);
    } else {
        wk.download_cancel(request);
        if (path) error_box("Choose a local file with a .sunskim extension.");
    }
    g_free(uri);
    g_free(path);
    return TRUE;
}

static void download(WebKitWebContext *context, WebKitDownload *request, gpointer data) {
    WebKitURIRequest *source = wk.download_get_request(request);
    if (!source || wk.download_get_web_view(request) != view || !is_entry(wk.web_view_get_uri(view)) ||
        !save_blob(wk.uri_request_get_uri(source))) {
        wk.download_cancel(request);
        return;
    }
    g_signal_connect(request, "decide-destination", G_CALLBACK(destination), NULL);
}

static gboolean page_fullscreen(WebKitWebView *webview, gpointer enabled) {
    html_fullscreen = GPOINTER_TO_INT(enabled);
    // WebKit's default handler tracks the pre-existing window state and
    // completes the DOM transition when the window manager acknowledges it.
    return FALSE;
}

static gboolean key(GtkWidget *widget, GdkEventKey *event, gpointer data) {
    if (event->type == GDK_KEY_RELEASE) {
        if (event->keyval == GDK_KEY_F11 || event->keyval == GDK_KEY_Return ||
            event->keyval == GDK_KEY_KP_Enter) key_down = FALSE;
        return FALSE;
    }
    if (event->keyval != GDK_KEY_F11 && !((event->state & GDK_MOD1_MASK) &&
        (event->keyval == GDK_KEY_Return || event->keyval == GDK_KEY_KP_Enter))) return FALSE;
    if (!key_down) {
        if (html_fullscreen) wk.web_view_evaluate_javascript(view,
            "if(document.fullscreenElement) document.exitFullscreen()", -1, NULL, NULL, NULL, NULL, NULL);
        else if (gdk_window_get_state(gtk_widget_get_window(window)) & GDK_WINDOW_STATE_FULLSCREEN)
            gtk_window_unfullscreen(GTK_WINDOW(window));
        else gtk_window_fullscreen(GTK_WINDOW(window));
    }
    key_down = TRUE;
    return TRUE;
}

static void finish_close(GObject *source, GAsyncResult *result, gpointer data) {
    if (window) gtk_widget_destroy(window);
}

static gboolean close_timeout(gpointer data) {
    finish_close(NULL, NULL, NULL);
    return G_SOURCE_REMOVE;
}

static gboolean on_delete(GtkWidget *widget, GdkEvent *event, gpointer data) {
    if (!closing) {
        closing = TRUE;
        // Give the campaign's existing pagehide save handler a turn to run.
        g_timeout_add(1000, close_timeout, NULL);
        wk.web_view_evaluate_javascript(view, "window.dispatchEvent(new Event('pagehide'))",
                                        -1, NULL, NULL, NULL, finish_close, NULL);
    }
    return TRUE;
}

static void destroyed(GtkWidget *widget, gpointer data) {
    window = NULL;
    gtk_main_quit();
}

static void terminated(WebKitWebView *webview, WebKitWebProcessTerminationReason reason, gpointer data) {
    if (!closing) {
        closing = TRUE;
        error_box("The game renderer stopped. Check your graphics driver and WebKitGTK updates, then restart SUNSKIM.");
    }
    if (window) gtk_widget_destroy(window);
}

static gboolean failed(WebKitWebView *webview, WebKitLoadEvent event, const gchar *uri,
                       GError *error, gpointer data) {
    if (!closing && is_entry(uri) && !g_error_matches(error, G_IO_ERROR, G_IO_ERROR_CANCELLED)) {
        error_box("The offline campaign could not load. Install an up-to-date WebKitGTK runtime and try again.");
    }
    return TRUE;
}

static void set_icon(void) {
    const Asset *a = resource(ORIGIN "/assets/emblem.png", "GET");
    if (!a) return;
    GInputStream *stream = open_asset(a);
    GdkPixbuf *icon = gdk_pixbuf_new_from_stream(stream, NULL, NULL);
    if (icon) {
        gtk_window_set_icon(GTK_WINDOW(window), icon);
        g_object_unref(icon);
    }
    g_object_unref(stream);
}

int main(int argc, char **argv) {
    if (argc == 2 && !strcmp(argv[1], "--verify")) return verify(FALSE);
    if (argc == 2 && !strcmp(argv[1], "--verify-webkit")) return verify(TRUE);
    if (argc != 1) return 64;

    g_set_prgname("sunskim");
    g_set_application_name("SUNSKIM");
    g_unsetenv("WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS");
    g_unsetenv("WEBKIT_INSPECTOR_SERVER");
    g_unsetenv("WEBKIT_INSPECTOR_HTTP_SERVER");
    if (!gtk_init_check(NULL, NULL)) {
        g_printerr("SUNSKIM requires a graphical Wayland or X11 session.\n");
        return 1;
    }
    if (!digest_ok()) return error_box("The campaign is damaged. Extract SUNSKIM again from the original download.");
    if (!load_webkit()) return error_box(
        "SUNSKIM needs WebKitGTK 2.40 or later. Install libwebkit2gtk-4.1-0 on Ubuntu or Debian. See README.txt.");

    gchar *data = g_build_filename(g_get_user_data_dir(), "sunskim", "campaign", NULL);
    gchar *cache = g_build_filename(g_get_user_cache_dir(), "sunskim", "campaign", NULL);
    if (g_mkdir_with_parents(data, 0700) || g_mkdir_with_parents(cache, 0700))
        return error_box("SUNSKIM could not create its save folder. Check your local data and cache permissions.");
    WebKitWebsiteDataManager *storage = wk.website_data_manager_new(
        "base-data-directory", data, "base-cache-directory", cache, NULL);
    g_free(data);
    g_free(cache);
    WebKitWebContext *context = wk.web_context_new_with_website_data_manager(storage);
    g_object_unref(storage);
    wk.web_context_set_sandbox_enabled(context, TRUE);
    if (!wk.web_context_get_sandbox_enabled(context)) return error_box(
        "The WebKitGTK process sandbox is unavailable. Check the distribution's WebKitGTK and bubblewrap packages.");
    WebKitSecurityManager *security = wk.web_context_get_security_manager(context);
    wk.security_manager_register_uri_scheme_as_secure(security, SCHEME);
    wk.security_manager_register_uri_scheme_as_cors_enabled(security, SCHEME);
    wk.security_manager_register_uri_scheme_as_display_isolated(security, SCHEME);
    wk.web_context_register_uri_scheme(context, SCHEME, serve, NULL, NULL);
    g_signal_connect(context, "download-started", G_CALLBACK(download), NULL);

    window = gtk_window_new(GTK_WINDOW_TOPLEVEL);
    gtk_window_set_title(GTK_WINDOW(window), "SUNSKIM");
    set_icon();
    GdkDisplay *display = gtk_widget_get_display(window);
    GdkMonitor *monitor = gdk_display_get_primary_monitor(display);
    if (!monitor) monitor = gdk_display_get_monitor(display, 0);
    GdkRectangle area = {0, 0, 1280, 720};
    if (monitor) gdk_monitor_get_workarea(monitor, &area);
    int width = MIN(1600, MIN(area.width * 9 / 10, area.height * 8 / 5));
    gtk_window_set_default_size(GTK_WINDOW(window), width, width * 9 / 16);
    gtk_window_set_position(GTK_WINDOW(window), GTK_WIN_POS_CENTER);

    GtkWidget *widget = wk.web_view_new_with_context(context);
    view = (WebKitWebView *)widget;
    g_object_set(wk.web_view_get_settings(view),
        "enable-javascript", TRUE, "enable-webgl", TRUE, "enable-webaudio", TRUE,
        "enable-html5-local-storage", TRUE, "enable-fullscreen", TRUE,
        "enable-developer-extras", FALSE, "javascript-can-open-windows-automatically", FALSE,
        "allow-universal-access-from-file-urls", FALSE, "allow-file-access-from-file-urls", FALSE,
        "hardware-acceleration-policy", WEBKIT_HARDWARE_ACCELERATION_POLICY_ALWAYS, NULL);
    gtk_drag_dest_unset(widget);
    g_signal_connect(view, "decide-policy", G_CALLBACK(policy), NULL);
    g_signal_connect(view, "permission-request", G_CALLBACK(permission), NULL);
    g_signal_connect(view, "run-file-chooser", G_CALLBACK(file_request), NULL);
    g_signal_connect(view, "context-menu", G_CALLBACK(gtk_true), NULL);
    g_signal_connect(view, "enter-fullscreen", G_CALLBACK(page_fullscreen), GINT_TO_POINTER(TRUE));
    g_signal_connect(view, "leave-fullscreen", G_CALLBACK(page_fullscreen), GINT_TO_POINTER(FALSE));
    g_signal_connect(view, "key-press-event", G_CALLBACK(key), NULL);
    g_signal_connect(view, "key-release-event", G_CALLBACK(key), NULL);
    g_signal_connect(view, "web-process-terminated", G_CALLBACK(terminated), NULL);
    g_signal_connect(view, "load-failed", G_CALLBACK(failed), NULL);
    g_signal_connect(window, "delete-event", G_CALLBACK(on_delete), NULL);
    g_signal_connect(window, "destroy", G_CALLBACK(destroyed), NULL);
    gtk_container_add(GTK_CONTAINER(window), widget);
#ifdef SUNSKIM_PLAYTEST
    g_signal_connect(view, "notify::title", G_CALLBACK(test_title), NULL);
    g_signal_connect(view, "load-changed", G_CALLBACK(test_ready), NULL);
#endif
    wk.web_view_load_uri(view, ORIGIN ENTRY_PATH);
    gtk_widget_show_all(window);
    gtk_widget_grab_focus(widget);
    gtk_main();
    g_object_unref(context);
#ifdef SUNSKIM_PLAYTEST
    return test_result;
#else
    return 0;
#endif
}
