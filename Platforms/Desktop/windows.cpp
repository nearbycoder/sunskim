// SUNSKIM 2.0.0 | Windows x64, evergreen WebView2 with a statically linked loader.
#define WIN32_LEAN_AND_MEAN
#define NOMINMAX
#include <windows.h>
#include <bcrypt.h>
#include <shellapi.h>
#include <shlobj.h>
#include <shlwapi.h>
#include <wrl.h>
#include <algorithm>
#include <cstdio>
#include <string>
#include <WebView2.h>

#define ORIGIN "https://sunskim.invalid"
#include "bundle.h"

using Microsoft::WRL::Callback;
using Microsoft::WRL::ComPtr;

namespace {
constexpr UINT Toggle = WM_APP + 1, Finish = WM_APP + 2, Failed = WM_APP + 3, Export = WM_APP + 4;
constexpr UINT_PTR CloseTimer = 1;
constexpr wchar_t Title[] = L"SUNSKIM";
constexpr wchar_t RuntimeHelp[] =
    L"SUNSKIM needs the Microsoft Edge WebView2 Evergreen Runtime.\n\n"
    L"Install or update the x64 Runtime and try again. See README.txt for the Microsoft download.";
constexpr wchar_t CampaignError[] =
    L"The offline campaign could not load. Extract the complete download and check for WebView2 updates.";

HWND window;
ComPtr<ICoreWebView2Environment> environment;
ComPtr<ICoreWebView2Controller> controller;
ComPtr<ICoreWebView2> web;
ComPtr<ICoreWebView2DownloadStartingEventArgs> pendingSave;
ComPtr<ICoreWebView2Deferral> saveDeferral;
const BYTE *bundle;
bool closing, borderless, htmlFullscreen;
LONG_PTR previousStyle;
WINDOWPLACEMENT placement{};

#define CHECK(call) do { HRESULT result_ = (call); if (FAILED(result_)) return result_; } while (0)

bool load_bundle() {
    HRSRC resourceId = FindResourceW(nullptr, MAKEINTRESOURCEW(102), RT_RCDATA);
    if (!resourceId || !verify_catalogue(SizeofResource(nullptr, resourceId))) return false;
    bundle = static_cast<const BYTE *>(LockResource(LoadResource(nullptr, resourceId)));
    if (!bundle) return false;
    BCRYPT_ALG_HANDLE algorithm = nullptr;
    if (!BCRYPT_SUCCESS(BCryptOpenAlgorithmProvider(&algorithm, BCRYPT_SHA256_ALGORITHM, nullptr, 0)))
        return false;
    BYTE digest[32];
    auto status = BCryptHash(algorithm, nullptr, 0, const_cast<BYTE *>(bundle), BUNDLE_SIZE,
                             digest, sizeof digest);
    BCryptCloseAlgorithmProvider(algorithm, 0);
    return BCRYPT_SUCCESS(status) && !memcmp(digest, bundle_hash, sizeof digest);
}

ComPtr<IStream> open_asset(const Asset *asset) {
    ComPtr<IStream> stream;
    stream.Attach(SHCreateMemStream(asset ? bundle + asset->offset : nullptr, asset ? asset->size : 0));
    return stream;
}

// Use the executable's real resources and the same stream implementation as WebView2.
// This path runs without creating a window, a WebView2 environment or a player profile.
int verify() {
    if (!load_bundle()) return 1;
    for (const auto &a : assets) {
        auto stream = open_asset(&a);
        if (!stream) return 2;
        BYTE block[16384];
        ULONG pos = 0;
        while (pos < a.size) {
            ULONG read = 0;
            if (FAILED(stream->Read(block, sizeof block, &read)) || !read ||
                read > a.size - pos || memcmp(block, bundle + a.offset + pos, read)) return 3;
            pos += read;
        }
        ULONG read = 1;
        if (FAILED(stream->Read(block, 1, &read)) || read) return 4;
    }
    char report[256];
    const int len = sprintf_s(report, "PASS: %zu assets, routing, COM streams, SHA-256 " BUNDLE_HEX "\n",
                              ASSET_COUNT);
    DWORD written = 0;
    WriteFile(GetStdHandle(STD_OUTPUT_HANDLE), report, static_cast<DWORD>(len), &written, nullptr);
    return 0;
}

struct ComString {
    LPWSTR value = nullptr;
    ~ComString() { CoTaskMemFree(value); }
    std::string ascii(bool filename = false) const {
        std::string result;
        if (!value) return result;
        for (auto p = filename ? PathFindFileNameW(value) : value; *p; ++p) {
            if (*p > 127 || *p < 32 || result.size() >= 4096) return {};
            result += static_cast<char>(*p);
        }
        return result;
    }
};

std::wstring wide(const char *text) {
    return std::wstring(text, text + strlen(text));
}

void external(const std::string &uri, BOOL gesture) {
    if (const char *link = external_link(uri.c_str(), gesture))
        ShellExecuteW(window, L"open", wide(link).c_str(), nullptr, nullptr, SW_SHOWNORMAL);
}

HRESULT serve(ICoreWebView2 *, ICoreWebView2WebResourceRequestedEventArgs *args) {
    ComPtr<ICoreWebView2WebResourceRequest> request;
    ComString url, method;
    const Asset *a = nullptr;
    if (SUCCEEDED(args->get_Request(&request)) && request &&
        SUCCEEDED(request->get_Uri(&url.value)) && SUCCEEDED(request->get_Method(&method.value))) {
        const auto uri = url.ascii();
        // An object URL is local to the web process. Let its download event
        // reach the restricted, explicit save dialog below.
        if (save_blob(uri.c_str()) && method.ascii() == "GET") return S_OK;
        a = resource(uri.c_str(), method.ascii().c_str());
    }
    auto stream = open_asset(a);
    if (!stream) a = nullptr;
    std::wstring headers = L"Cache-Control: no-store\r\nX-Content-Type-Options: nosniff\r\n"
                           L"Cross-Origin-Resource-Policy: same-origin\r\nReferrer-Policy: no-referrer\r\n"
                           L"Content-Type: ";
    headers += a ? wide(a->mime) : L"text/plain";
    if (a && !strncmp(a->mime, "text/", 5)) headers += L"; charset=utf-8";
    headers += L"\r\n";
    ComPtr<ICoreWebView2WebResourceResponse> response;
    CHECK(environment->CreateWebResourceResponse(stream.Get(), a ? 200 : 403, a ? L"OK" : L"Forbidden",
                                                  headers.c_str(), &response));
    return args->put_Response(response.Get());
}

HRESULT navigation(ICoreWebView2 *, ICoreWebView2NavigationStartingEventArgs *args) {
    ComString url;
    args->get_Uri(&url.value);
    auto uri = url.ascii();
    if (is_entry(uri.c_str())) return S_OK;
    CHECK(args->put_Cancel(TRUE));
    BOOL gesture = FALSE;
    args->get_IsUserInitiated(&gesture);
    external(uri, gesture);
    return S_OK;
}

HRESULT new_window(ICoreWebView2 *, ICoreWebView2NewWindowRequestedEventArgs *args) {
    CHECK(args->put_Handled(TRUE));
    ComString url;
    BOOL gesture = FALSE;
    args->get_Uri(&url.value);
    args->get_IsUserInitiated(&gesture);
    external(url.ascii(), gesture);
    return S_OK;
}

// A normal file input opens WebView2's own picker. The campaign checks the
// selected file's length and JSON schema. No filesystem API is exposed to JS.
HRESULT choose_destination(ICoreWebView2DownloadStartingEventArgs *args) {
    ComPtr<IFileSaveDialog> dialog;
    CHECK(CoCreateInstance(CLSID_FileSaveDialog, nullptr, CLSCTX_INPROC_SERVER, IID_PPV_ARGS(&dialog)));
    const COMDLG_FILTERSPEC filters[] = {{L"SUNSKIM save", L"*.sunskim"}};
    CHECK(dialog->SetOptions(FOS_FORCEFILESYSTEM | FOS_OVERWRITEPROMPT | FOS_PATHMUSTEXIST |
                             FOS_NOCHANGEDIR | FOS_DONTADDTORECENT | FOS_STRICTFILETYPES |
                             FOS_NOREADONLYRETURN | FOS_NODEREFERENCELINKS));
    CHECK(dialog->SetTitle(L"Export SUNSKIM save"));
    CHECK(dialog->SetFileTypes(1, filters));
    CHECK(dialog->SetDefaultExtension(L"sunskim"));
    ComString original;
    CHECK(args->get_ResultFilePath(&original.value));
    CHECK(dialog->SetFileName(PathFindFileNameW(original.value)));
    CHECK(dialog->Show(window));
    ComPtr<IShellItem> item;
    CHECK(dialog->GetResult(&item));
    ComString chosen;
    CHECK(item->GetDisplayName(SIGDN_FILESYSPATH, &chosen.value));
    const std::wstring path(chosen.value);
    if (path.size() < 4 || path[1] != L':' || path[2] != L'\\' ||
        path.find(L':', 2) != std::wstring::npos ||
        GetDriveTypeW(path.substr(0, 3).c_str()) == DRIVE_REMOTE ||
        wcscmp(PathFindExtensionW(chosen.value), L".sunskim")) return E_INVALIDARG;
    DWORD attrs = GetFileAttributesW(chosen.value);
    if (attrs != INVALID_FILE_ATTRIBUTES && (attrs & (FILE_ATTRIBUTE_DIRECTORY | FILE_ATTRIBUTE_REPARSE_POINT)))
        return E_INVALIDARG;
    return args->put_ResultFilePath(chosen.value);
}

void complete_export(bool prompt) {
    if (!pendingSave) return;
    auto request = pendingSave;
    auto deferral = saveDeferral;
    pendingSave.Reset();
    HRESULT result = prompt ? choose_destination(request.Get()) : E_ABORT;
    request->put_Cancel(FAILED(result));
    deferral->Complete();
    saveDeferral.Reset();
    if (window && result == E_INVALIDARG)
        MessageBoxW(window, L"Choose a local file with a .sunskim extension.", Title, MB_OK | MB_ICONWARNING);
}

HRESULT download(ICoreWebView2 *sender, ICoreWebView2DownloadStartingEventArgs *args) {
    CHECK(args->put_Handled(TRUE));
    ComPtr<ICoreWebView2DownloadOperation> operation;
    ComString source, uri, mime, path;
    INT64 length = 0;
    if (!window || closing || saveDeferral || FAILED(sender->get_Source(&source.value)) ||
        !is_entry(source.ascii().c_str()) || FAILED(args->get_DownloadOperation(&operation)) ||
        FAILED(operation->get_Uri(&uri.value)) || !save_blob(uri.ascii().c_str()) ||
        FAILED(operation->get_MimeType(&mime.value)) || FAILED(operation->get_TotalBytesToReceive(&length)) ||
        length <= 0 || !save_type(mime.ascii().c_str(), static_cast<uint64_t>(length)) ||
        FAILED(args->get_ResultFilePath(&path.value)) || !path.value ||
        !save_name(path.ascii(true).c_str()) ||
        FAILED(args->GetDeferral(&saveDeferral))) return args->put_Cancel(TRUE);
    // Never run a modal dialog within a WebView2 callback.
    pendingSave = args;
    if (!PostMessageW(window, Export, 0, 0)) complete_export(false);
    return S_OK;
}

void fit_view() {
    if (!controller || !window) return;
    RECT bounds{};
    GetClientRect(window, &bounds);
    controller->put_Bounds(bounds);
}

void fullscreen(bool enter) {
    if (enter == borderless || !window) return;
    if (enter) {
        MONITORINFO monitor{};
        monitor.cbSize = sizeof monitor;
        placement.length = sizeof placement;
        if (!GetWindowPlacement(window, &placement) ||
            !GetMonitorInfoW(MonitorFromWindow(window, MONITOR_DEFAULTTONEAREST), &monitor)) return;
        previousStyle = GetWindowLongPtrW(window, GWL_STYLE);
        SetWindowLongPtrW(window, GWL_STYLE, (previousStyle & ~static_cast<LONG_PTR>(WS_OVERLAPPEDWINDOW)) | WS_POPUP);
        const RECT &r = monitor.rcMonitor;
        SetWindowPos(window, HWND_TOP, r.left, r.top, r.right - r.left, r.bottom - r.top,
                     SWP_FRAMECHANGED | SWP_NOOWNERZORDER);
    } else {
        SetWindowLongPtrW(window, GWL_STYLE, previousStyle);
        SetWindowPlacement(window, &placement);
        SetWindowPos(window, nullptr, 0, 0, 0, 0,
                     SWP_NOMOVE | SWP_NOSIZE | SWP_NOZORDER | SWP_NOOWNERZORDER | SWP_FRAMECHANGED);
    }
    borderless = enter;
    fit_view();
}

HRESULT accelerator(ICoreWebView2Controller *, ICoreWebView2AcceleratorKeyPressedEventArgs *args) {
    UINT key = 0;
    INT bits = 0;
    CHECK(args->get_VirtualKey(&key));
    CHECK(args->get_KeyEventLParam(&bits));
    if (key == VK_F11 || (key == VK_RETURN && (bits & (1 << 29)))) {
        CHECK(args->put_Handled(TRUE));
        if (!(static_cast<UINT>(bits) & 0xc0000000u)) PostMessageW(window, Toggle, 0, 0);
    }
    return S_OK;
}

void report_error(const wchar_t *message) {
    if (window && !closing) PostMessageW(window, Failed, 0, reinterpret_cast<LPARAM>(message));
}

#ifdef SUNSKIM_PLAYTEST
#include "tests/windows.inc"
#endif

HRESULT configure(ICoreWebView2Controller *created) {
    controller = created;
    CHECK(controller->get_CoreWebView2(&web));
    ComPtr<ICoreWebView2Controller4> controls;
    CHECK(controller.As(&controls));
    CHECK(controls->put_DefaultBackgroundColor(COREWEBVIEW2_COLOR{255, 6, 14, 33}));
    CHECK(controls->put_AllowExternalDrop(FALSE));

    ComPtr<ICoreWebView2Settings> base;
    CHECK(web->get_Settings(&base));
    ComPtr<ICoreWebView2Settings6> settings;
    CHECK(base.As(&settings));
    CHECK(settings->put_IsScriptEnabled(TRUE));
    CHECK(settings->put_AreDefaultContextMenusEnabled(FALSE));
    CHECK(settings->put_AreDefaultScriptDialogsEnabled(FALSE));
    CHECK(settings->put_AreDevToolsEnabled(FALSE));
    CHECK(settings->put_IsStatusBarEnabled(FALSE));
    CHECK(settings->put_IsZoomControlEnabled(FALSE));
    CHECK(settings->put_IsPinchZoomEnabled(FALSE));
    CHECK(settings->put_IsSwipeNavigationEnabled(FALSE));
    CHECK(settings->put_AreBrowserAcceleratorKeysEnabled(FALSE));
    CHECK(settings->put_AreHostObjectsAllowed(FALSE));
    CHECK(settings->put_IsWebMessageEnabled(FALSE));
    CHECK(settings->put_IsBuiltInErrorPageEnabled(FALSE));
    CHECK(settings->put_IsPasswordAutosaveEnabled(FALSE));
    CHECK(settings->put_IsGeneralAutofillEnabled(FALSE));

    EventRegistrationToken token{};
    CHECK(controller->add_AcceleratorKeyPressed(
        Callback<ICoreWebView2AcceleratorKeyPressedEventHandler>(accelerator).Get(), &token));
    CHECK(web->add_NavigationStarting(
        Callback<ICoreWebView2NavigationStartingEventHandler>(navigation).Get(), &token));
    CHECK(web->add_NewWindowRequested(
        Callback<ICoreWebView2NewWindowRequestedEventHandler>(new_window).Get(), &token));
    CHECK(web->add_PermissionRequested(Callback<ICoreWebView2PermissionRequestedEventHandler>(
        [](ICoreWebView2 *, ICoreWebView2PermissionRequestedEventArgs *args) -> HRESULT {
            return args->put_State(COREWEBVIEW2_PERMISSION_STATE_DENY);
        }).Get(), &token));
    ComPtr<ICoreWebView2_18> secure;
    CHECK(web.As(&secure));
    CHECK(secure->add_LaunchingExternalUriScheme(Callback<ICoreWebView2LaunchingExternalUriSchemeEventHandler>(
        [](ICoreWebView2 *, ICoreWebView2LaunchingExternalUriSchemeEventArgs *args) -> HRESULT {
            return args->put_Cancel(TRUE);
        }).Get(), &token));
    CHECK(secure->add_DownloadStarting(
        Callback<ICoreWebView2DownloadStartingEventHandler>(download).Get(), &token));
    CHECK(web->add_ContainsFullScreenElementChanged(
        Callback<ICoreWebView2ContainsFullScreenElementChangedEventHandler>(
        [](ICoreWebView2 *sender, IUnknown *) -> HRESULT {
            BOOL active = FALSE;
            CHECK(sender->get_ContainsFullScreenElement(&active));
            htmlFullscreen = active != FALSE;
            fullscreen(htmlFullscreen);
            return S_OK;
        }).Get(), &token));
    CHECK(web->add_NavigationCompleted(Callback<ICoreWebView2NavigationCompletedEventHandler>(
        [](ICoreWebView2 *, ICoreWebView2NavigationCompletedEventArgs *args) -> HRESULT {
            BOOL success = FALSE;
            COREWEBVIEW2_WEB_ERROR_STATUS status{};
            if (SUCCEEDED(args->get_IsSuccess(&success)) && !success &&
                SUCCEEDED(args->get_WebErrorStatus(&status)) &&
                status != COREWEBVIEW2_WEB_ERROR_STATUS_OPERATION_CANCELED) report_error(CampaignError);
            return S_OK;
        }).Get(), &token));
    CHECK(web->add_ProcessFailed(Callback<ICoreWebView2ProcessFailedEventHandler>(
        [](ICoreWebView2 *, ICoreWebView2ProcessFailedEventArgs *args) -> HRESULT {
            COREWEBVIEW2_PROCESS_FAILED_KIND reason{};
            if (SUCCEEDED(args->get_ProcessFailedKind(&reason)) &&
                (reason == COREWEBVIEW2_PROCESS_FAILED_KIND_BROWSER_PROCESS_EXITED ||
                 reason == COREWEBVIEW2_PROCESS_FAILED_KIND_RENDER_PROCESS_EXITED)) report_error(CampaignError);
            return S_OK;
        }).Get(), &token));
    // Intercept every document request. The .invalid origin has no network fallback.
    CHECK(web->AddWebResourceRequestedFilter(L"*", COREWEBVIEW2_WEB_RESOURCE_CONTEXT_ALL));
    CHECK(web->add_WebResourceRequested(
        Callback<ICoreWebView2WebResourceRequestedEventHandler>(serve).Get(), &token));
    fit_view();
    CHECK(controller->put_IsVisible(TRUE));
#ifdef SUNSKIM_PLAYTEST
    CHECK(observe_game());
#else
    controller->MoveFocus(COREWEBVIEW2_MOVE_FOCUS_REASON_PROGRAMMATIC);
#endif
    return web->Navigate(wide(ORIGIN ENTRY_PATH).c_str());
}

HRESULT start_runtime() {
#ifdef SUNSKIM_PLAYTEST
    wchar_t root[MAX_PATH] = {};
    DWORD len = GetCurrentDirectoryW(MAX_PATH, root);
    if (!len || len >= MAX_PATH) return E_FAIL;
    std::wstring userData = std::wstring(root) + L"\\TestView";
#else
    ComString appData;
    CHECK(SHGetKnownFolderPath(FOLDERID_LocalAppData, KF_FLAG_DEFAULT, nullptr, &appData.value));
    std::wstring userData = std::wstring(appData.value) + L"\\Sunskim\\Campaign\\WebView2";
#endif
    return CreateCoreWebView2EnvironmentWithOptions(nullptr, userData.c_str(), nullptr,
        Callback<ICoreWebView2CreateCoreWebView2EnvironmentCompletedHandler>(
        [](HRESULT status, ICoreWebView2Environment *env) -> HRESULT {
            if (!window || closing) return S_OK;
            if (FAILED(status) || !env) {
                report_error(RuntimeHelp);
                return S_OK;
            }
            environment = env;
            auto create = env->CreateCoreWebView2Controller(window,
                Callback<ICoreWebView2CreateCoreWebView2ControllerCompletedHandler>(
                [](HRESULT result, ICoreWebView2Controller *created) -> HRESULT {
                    if (window && !closing && (FAILED(result) || !created || FAILED(configure(created))))
                        report_error(RuntimeHelp);
                    return S_OK;
                }).Get());
            if (FAILED(create)) report_error(RuntimeHelp);
            return S_OK;
        }).Get());
}

LRESULT CALLBACK window_proc(HWND hwnd, UINT message, WPARAM w, LPARAM l) {
    switch (message) {
    case WM_SIZE:
        if (controller) controller->put_IsVisible(w != SIZE_MINIMIZED);
        if (w != SIZE_MINIMIZED) fit_view();
        return 0;
    case WM_MOVE:
        if (controller) controller->NotifyParentWindowPositionChanged();
        return 0;
    case WM_SETFOCUS:
        if (controller) controller->MoveFocus(COREWEBVIEW2_MOVE_FOCUS_REASON_PROGRAMMATIC);
        return 0;
    case WM_DPICHANGED: {
        const auto &r = *reinterpret_cast<RECT *>(l);
        SetWindowPos(hwnd, nullptr, r.left, r.top, r.right - r.left, r.bottom - r.top,
                     SWP_NOACTIVATE | SWP_NOZORDER);
        return 0;
    }
    case Toggle:
        if (htmlFullscreen && web) web->ExecuteScript(L"if(document.fullscreenElement) document.exitFullscreen()", nullptr);
        else fullscreen(!borderless);
        return 0;
    case Export:
        complete_export(!closing);
        return 0;
    case Failed:
        if (!closing) {
            closing = true;
#ifndef SUNSKIM_PLAYTEST
            MessageBoxW(hwnd, reinterpret_cast<LPCWSTR>(l), Title, MB_OK | MB_ICONERROR);
#endif
            DestroyWindow(hwnd);
        }
        return 0;
    case WM_CLOSE:
        if (!closing) {
            closing = true;
            if (web && SetTimer(hwnd, CloseTimer, 1000, nullptr) &&
                SUCCEEDED(web->ExecuteScript(L"window.dispatchEvent(new Event('pagehide'))",
                    Callback<ICoreWebView2ExecuteScriptCompletedHandler>(
                    [](HRESULT, LPCWSTR) -> HRESULT {
                        if (window) PostMessageW(window, Finish, 0, 0);
                        return S_OK;
                    }).Get()))) return 0;
            DestroyWindow(hwnd);
        }
        return 0;
    case WM_TIMER:
        if (w != CloseTimer) break;
        [[fallthrough]];
    case Finish:
        DestroyWindow(hwnd);
        return 0;
    case WM_DESTROY:
        window = nullptr;
        complete_export(false);
        if (controller) controller->Close();
        web.Reset();
        controller.Reset();
        environment.Reset();
        PostQuitMessage(0);
        return 0;
    }
    return DefWindowProcW(hwnd, message, w, l);
}

int run_app(HINSTANCE instance, int show) {
    WNDCLASSEXW wc{};
    wc.cbSize = sizeof wc;
    wc.hInstance = instance;
    wc.lpfnWndProc = window_proc;
    wc.lpszClassName = L"SunskimCampaignWindow";
    wc.hIcon = LoadIconW(instance, MAKEINTRESOURCEW(101));
    wc.hIconSm = static_cast<HICON>(LoadImageW(instance, MAKEINTRESOURCEW(101), IMAGE_ICON,
                                              GetSystemMetrics(SM_CXSMICON), GetSystemMetrics(SM_CYSMICON), 0));
    wc.hCursor = LoadCursorW(nullptr, IDC_ARROW);
    wc.hbrBackground = CreateSolidBrush(RGB(6, 14, 33));
    if (!RegisterClassExW(&wc)) return 1;
    RECT area{};
    SystemParametersInfoW(SPI_GETWORKAREA, 0, &area, 0);
    const LONG width = std::min((area.right - area.left) * 9 / 10, (area.bottom - area.top) * 8 / 5);
    RECT frame{0, 0, width, width * 9 / 16};
    constexpr DWORD style = WS_OVERLAPPEDWINDOW | WS_CLIPCHILDREN;
    AdjustWindowRectExForDpi(&frame, style, FALSE, 0, GetDpiForSystem());
    LONG dx = frame.right - frame.left, dy = frame.bottom - frame.top;
    window = CreateWindowExW(0, wc.lpszClassName, Title, style, (area.left + area.right - dx) / 2,
                             (area.top + area.bottom - dy) / 2, dx, dy, nullptr, nullptr, instance, nullptr);
    if (!window) return 1;
    ShowWindow(window, show);
    if (FAILED(start_runtime())) report_error(RuntimeHelp);
    MSG message{};
    while (GetMessageW(&message, nullptr, 0, 0) > 0) {
        TranslateMessage(&message);
        DispatchMessageW(&message);
    }
    return static_cast<int>(message.wParam);
}
}  // namespace

int WINAPI wWinMain(HINSTANCE instance, HINSTANCE, LPWSTR args, int show) {
    SetDllDirectoryW(L"");
    if (!wcscmp(args, L"--verify")) return verify();
    if (*args) return 64;
    if (!load_bundle()) {
#ifndef SUNSKIM_PLAYTEST
        MessageBoxW(nullptr, CampaignError, Title, MB_OK | MB_ICONERROR);
#endif
        return 1;
    }
    // Prevent inherited developer switches or a shared data location from
    // changing the security boundary of the game process.
    SetEnvironmentVariableW(L"WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS", nullptr);
    SetEnvironmentVariableW(L"WEBVIEW2_USER_DATA_FOLDER", nullptr);
    SetEnvironmentVariableW(L"WEBVIEW2_BROWSER_EXECUTABLE_FOLDER", nullptr);
    SetEnvironmentVariableW(L"WEBVIEW2_WAIT_FOR_SCRIPT_DEBUGGER", nullptr);
#ifdef SUNSKIM_PLAYTEST
    show = SW_HIDE;
    SetEnvironmentVariableW(L"WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS",
        L"--mute-audio --disable-background-networking --disable-background-timer-throttling --disable-renderer-backgrounding --disable-backgrounding-occluded-windows");
#endif
    if (FAILED(CoInitializeEx(nullptr, COINIT_APARTMENTTHREADED))) return 1;
    int result = run_app(instance, show);
    CoUninitialize();
#ifdef SUNSKIM_PLAYTEST
    if (!result) result = testResult;
#endif
    return result;
}
