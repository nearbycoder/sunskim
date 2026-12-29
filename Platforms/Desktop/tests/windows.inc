// Compiled only for the isolated WebView2 test binary.
#include "playtest.h"
int testResult = 1;
HRESULT observe_game() {
    EventRegistrationToken token{};
    CHECK(web->add_DocumentTitleChanged(Callback<ICoreWebView2DocumentTitleChangedEventHandler>(
        [](ICoreWebView2 *sender, IUnknown *) -> HRESULT {
            ComString value;
            CHECK(sender->get_DocumentTitle(&value.value));
            const std::string report = value.ascii() + "\n";
            if (report.rfind("SUNTEST ", 0) != 0) return S_OK;
            DWORD written = 0;
            WriteFile(GetStdHandle(STD_OUTPUT_HANDLE), report.data(), static_cast<DWORD>(report.size()), &written, nullptr);
            const bool passed = report.rfind("SUNTEST PASS", 0) == 0;
            if (passed || report.rfind("SUNTEST FAIL", 0) == 0) {
                testResult = passed ? 0 : 1;
                PostMessageW(window, WM_CLOSE, 0, 0);
            }
            return S_OK;
        }).Get(), &token));
    return web->add_NavigationCompleted(Callback<ICoreWebView2NavigationCompletedEventHandler>(
        [](ICoreWebView2 *sender, ICoreWebView2NavigationCompletedEventArgs *args) -> HRESULT {
            BOOL success = FALSE;
            CHECK(args->get_IsSuccess(&success));
            return success ? sender->ExecuteScript(wide(gameProbe).c_str(), nullptr) : E_FAIL;
        }).Get(), &token);
}
