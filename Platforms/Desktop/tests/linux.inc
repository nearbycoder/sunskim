// Compiled only for the isolated WebKitGTK test binary.
#include "playtest.h"
static int test_result = 1;
static void test_title(WebKitWebView *wv, GParamSpec *pspec, gpointer data) {
    gchar *title = NULL;
    g_object_get(wv, "title", &title, NULL);
    if (title && g_str_has_prefix(title, "SUNTEST ")) {
        g_print("%s\n", title);
        if (g_str_has_prefix(title, "SUNTEST PASS") || g_str_has_prefix(title, "SUNTEST FAIL")) {
            test_result = g_str_has_prefix(title, "SUNTEST PASS") ? 0 : 1;
            gtk_main_quit();
        }
    }
    g_free(title);
}
static void test_ready(WebKitWebView *wv, WebKitLoadEvent event, gpointer data) {
    if (event == WEBKIT_LOAD_FINISHED)
        wk.web_view_evaluate_javascript(wv, gameProbe, -1, NULL, NULL, NULL, NULL, NULL);
}
