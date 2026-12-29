#if SK_PORTABLE
#import "AppleABI.h"
#else
#import <Foundation/Foundation.h>
#if SK_IOS
#import <UIKit/UIKit.h>
#else
#import <AppKit/AppKit.h>
#import <UniformTypeIdentifiers/UniformTypeIdentifiers.h>
#endif
#import <WebKit/WebKit.h>
#import <GameController/GameController.h>
#endif
#import "Request.h"

static NSString *const Entry = @"sunskim://game/play/index.html";
static NSString *const Website = @"https://nearbycoder.github.io/sunskim/";
static NSString *const SaveName = @"SUNSKIM.sunskim";
enum { MaxSaveBytes = 4 * 1024 * 1024 };

static NSString *BundlePath(NSURL *url) {
    if (!url || ![url.absoluteString hasPrefix:@"sunskim://game/"]) return nil;
    NSURLComponents *parts = [NSURLComponents componentsWithURL:url resolvingAgainstBaseURL:NO];
    if (![parts.scheme isEqualToString:@"sunskim"] || ![parts.host isEqualToString:@"game"] ||
        parts.user || parts.password || parts.port) return nil;
    NSString *raw = parts.percentEncodedPath.lowercaseString;
    if ([raw containsString:@"%2f"] || [raw containsString:@"%5c"] || [raw containsString:@"%00"]) return nil;
    NSString *path = parts.percentEncodedPath.stringByRemovingPercentEncoding;
    if ([path containsString:@"/../"] || [path containsString:@"/./"] || [path containsString:@"\\"]) return nil;
    if ([path isEqualToString:@"/play/"] || [path isEqualToString:@"/play"]) return @"/play/index.html";
    return path;
}

static BOOL IsGame(NSURL *url) {
    return [BundlePath(url) isEqualToString:@"/play/index.html"];
}

static void OpenWebsite(NSURL *url) {
    if (!SKTrustedLink(url.absoluteString.UTF8String)) return;
#if SK_IOS
    [UIApplication.sharedApplication openURL:url options:[NSDictionary new] completionHandler:nil];
#else
    [NSWorkspace.sharedWorkspace openURL:url];
#endif
}

// Only pass an actual, size-bounded SUNSKIM v2 document to a file panel.
// The game performs the more detailed campaign-state checks when importing.
static NSData *ReadSave(NSURL *url) {
    if (!url.isFileURL) return nil;
    NSString *ext = url.pathExtension.lowercaseString;
    if (![ext isEqualToString:@"sunskim"] && ![ext isEqualToString:@"json"]) return nil;
    NSDictionary *attrs = [NSFileManager.defaultManager attributesOfItemAtPath:url.path error:NULL];
    if (![attrs.fileType isEqualToString:NSFileTypeRegular] || !attrs.fileSize || attrs.fileSize > MaxSaveBytes)
        return nil;
    NSData *data = [NSData dataWithContentsOfFile:url.path options:0 error:NULL];
    if (!data.length || data.length > MaxSaveBytes) return nil;
    NSDictionary *save = [NSJSONSerialization JSONObjectWithData:data options:0 error:NULL];
    if (![save isKindOfClass:NSDictionary.class]) return nil;
    NSString *game = save[@"game"];
    NSNumber *version = save[@"version"];
    return [game isKindOfClass:NSString.class] && [game isEqualToString:@"sunskim"] &&
           [version isKindOfClass:NSNumber.class] && version.doubleValue == 2 ? data : nil;
}

@interface SKHost : NSObject <WKURLSchemeHandler, WKNavigationDelegate, WKUIDelegate, WKDownloadDelegate>
@property(weak) WKWebView *web;
#if SK_IOS
@property(weak) UIViewController *presenter;
#endif
@property(strong) WKDownload *saveDownload;
@property(strong) NSURL *saveURL;
@property(copy) NSString *root;
@property(strong) NSDictionary<NSString *, NSArray<NSString *> *> *catalog;
@property(strong) NSMutableSet<id<WKURLSchemeTask>> *active;
@property(strong) NSTimer *inputTimer;
@property(copy) NSString *lastInput;
@property BOOL ready;
@property BOOL deliveryPending;
- (WKWebView *)makeView:(CGRect)frame;
- (void)setPlaying:(BOOL)playing;
@end

#if SK_IOS
@interface SKHost () <UIDocumentPickerDelegate>
@end
#endif

@implementation SKHost
- (WKWebView *)makeView:(CGRect)frame {
    NSString *resources = NSBundle.mainBundle.resourcePath;
    self.root = [resources stringByAppendingPathComponent:@"Site"];
    NSData *index = [NSData dataWithContentsOfFile:[resources stringByAppendingPathComponent:@"Catalog.plist"]
                                           options:0 error:NULL];
    if (index) self.catalog = [NSPropertyListSerialization propertyListWithData:index
        options:0 format:NULL error:NULL];
    self.active = [NSMutableSet new];

    WKWebViewConfiguration *config = [WKWebViewConfiguration new];
    config.websiteDataStore = WKWebsiteDataStore.defaultDataStore;
    [config setURLSchemeHandler:self forURLScheme:@"sunskim"];
    NSString *js = [NSString stringWithContentsOfFile:[resources stringByAppendingPathComponent:@"Controller.js"]
                                            encoding:NSUTF8StringEncoding error:NULL];
    if (js.length) {
        WKUserScript *script = [[WKUserScript alloc] initWithSource:js
            injectionTime:WKUserScriptInjectionTimeAtDocumentStart forMainFrameOnly:YES];
        [config.userContentController addUserScript:script];
    }
#if SK_IOS
    config.allowsInlineMediaPlayback = YES;
#endif
    config.mediaTypesRequiringUserActionForPlayback = WKAudiovisualMediaTypeNone;
    WKWebView *view = [[WKWebView alloc] initWithFrame:frame configuration:config];
    self.web = view;
    view.navigationDelegate = self;
    view.UIDelegate = self;
#if SK_IOS
    view.scrollView.bounces = NO;
    view.scrollView.contentInsetAdjustmentBehavior = UIScrollViewContentInsetAdjustmentNever;
    view.opaque = NO;
    view.backgroundColor = [UIColor colorWithRed:0.024 green:0.055 blue:0.129 alpha:1];
#endif
    [view loadRequest:[NSURLRequest requestWithURL:[NSURL URLWithString:Entry]]];
    return view;
}

// Only the two bundled trees are addressable. The path in the URL is a
// lookup key, never a filesystem path. The catalog contains only regular
// files validated by the packager. No file:// access or loopback listener.
- (void)webView:(WKWebView *)view startURLSchemeTask:(id<WKURLSchemeTask>)task {
    [self.active addObject:task];
    NSURLRequest *request = task.request;
    NSString *key = BundlePath(request.URL);
    NSArray<NSString *> *item = key ? self.catalog[key] : nil;
    BOOL head = [request.HTTPMethod isEqualToString:@"HEAD"];
    BOOL readable = head || [request.HTTPMethod isEqualToString:@"GET"];
    NSData *data = nil;
    if (item && readable) {
        data = [NSData dataWithContentsOfFile:[self.root stringByAppendingPathComponent:item[0]]
                                      options:NSDataReadingMappedIfSafe error:NULL];
    }
    SKResponse part = {0, 0, readable ? 404 : 405};
    if (data) part = SKByteRange([request valueForHTTPHeaderField:@"Range"].UTF8String, data.length);
    NSMutableDictionary *headers = [NSMutableDictionary new];
    headers[@"Content-Type"] = item ? item[1] : @"text/plain; charset=utf-8";
    headers[@"Content-Length"] = [NSString stringWithFormat:@"%lu", part.count];
    headers[@"Accept-Ranges"] = @"bytes";
    headers[@"X-Content-Type-Options"] = @"nosniff";
    // Some WebKit versions serialize a custom scheme's origin as null.
    // Resources are public assets with no credentials or per-user content.
    headers[@"Access-Control-Allow-Origin"] = @"*";
    headers[@"Content-Security-Policy"] =
        @"default-src 'none'; script-src 'self' sunskim:; style-src 'self' sunskim: 'unsafe-inline'; "
         "img-src 'self' sunskim: data: blob:; media-src 'self' sunskim: blob: data:; "
         "font-src 'self' sunskim: data:; connect-src 'self' sunskim:; worker-src 'self' sunskim: blob:; "
         "frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'";
    if (part.status == 206) {
        headers[@"Content-Range"] = [NSString stringWithFormat:@"bytes %lu-%lu/%lu",
            part.offset, part.offset + part.count - 1, data.length];
    } else if (part.status == 416) {
        headers[@"Content-Range"] = [NSString stringWithFormat:@"bytes */%lu", data.length];
    }
    NSHTTPURLResponse *response = [[NSHTTPURLResponse alloc] initWithURL:request.URL
        statusCode:part.status HTTPVersion:@"HTTP/1.1" headerFields:headers];
    // WKURLSchemeHandler callbacks are serialized on the main thread.
    // A mapped read avoids copying a complete music/model file on a range request.
    [task didReceiveResponse:response];
    if (!head && part.count && [self.active containsObject:task]) {
        [task didReceiveData:part.status == 206
            ? [data subdataWithRange:NSMakeRange(part.offset, part.count)] : data];
    }
    if ([self.active containsObject:task]) {
        [self.active removeObject:task];
        [task didFinish];
    }
}

- (void)webView:(WKWebView *)view stopURLSchemeTask:(id<WKURLSchemeTask>)task {
    [self.active removeObject:task];
}

- (void)webView:(WKWebView *)view decidePolicyForNavigationAction:(WKNavigationAction *)action
                                     decisionHandler:(void (^)(WKNavigationActionPolicy))decide {
    NSURL *url = action.request.URL;
    if (action.shouldPerformDownload && action.sourceFrame.isMainFrame && IsGame(view.URL) &&
        [url.absoluteString hasPrefix:@"blob:"] && !self.saveDownload && !self.saveURL) {
        decide(WKNavigationActionPolicyDownload);
        return;
    }
    if (action.targetFrame.isMainFrame && IsGame(url)) {
        decide(WKNavigationActionPolicyAllow);
        return;
    }
    BOOL link = action.navigationType == WKNavigationTypeLinkActivated &&
                action.sourceFrame.isMainFrame && IsGame(view.URL);
    decide(WKNavigationActionPolicyCancel);
    if (link) {
        if ([BundlePath(url) isEqualToString:@"/"]) url = [NSURL URLWithString:Website];
        OpenWebsite(url);
    }
}

// No general-purpose download path or file bridge. A user-initiated Blob
// download from the main game can only become a validated save document.
- (void)webView:(WKWebView *)view navigationAction:(WKNavigationAction *)action
                              didBecomeDownload:(WKDownload *)download {
    download.delegate = self;
}

- (void)download:(WKDownload *)download decideDestinationUsingResponse:(NSURLResponse *)response
        suggestedFilename:(NSString *)name completionHandler:(void (^)(NSURL *))finish {
    if (!download.isUserInitiated || !IsGame(self.web.URL) || self.saveDownload || self.saveURL ||
        response.expectedContentLength == 0 || response.expectedContentLength > MaxSaveBytes) {
        finish(nil);
        return;
    }
    // Ignore the page-supplied filename completely.
    NSString *folder = [NSTemporaryDirectory() stringByAppendingPathComponent:NSUUID.UUID.UUIDString];
    if (![NSFileManager.defaultManager createDirectoryAtPath:folder withIntermediateDirectories:NO
                                                attributes:nil error:NULL]) {
        finish(nil);
        return;
    }
    self.saveDownload = download;
    self.saveURL = [NSURL fileURLWithPath:[folder stringByAppendingPathComponent:SaveName]];
    finish(self.saveURL);
}

- (void)finishExport {
    if (self.saveURL) {
        [NSFileManager.defaultManager removeItemAtURL:self.saveURL.URLByDeletingLastPathComponent error:NULL];
    }
    self.saveURL = nil;
    self.saveDownload = nil;
}

- (void)download:(WKDownload *)download didFailWithError:(NSError *)error resumeData:(NSData *)resumeData {
    if (download == self.saveDownload) [self finishExport];
}

- (void)downloadDidFinish:(WKDownload *)download {
    if (download != self.saveDownload) return;
    NSData *data = ReadSave(self.saveURL);
    if (!data || !IsGame(self.web.URL)) {
        [self finishExport];
        return;
    }
#if SK_IOS
    if (!self.presenter || self.presenter.presentedViewController) {
        [self finishExport];
        return;
    }
    UIDocumentPickerViewController *picker = [[UIDocumentPickerViewController alloc]
        initForExportingURLs:@[self.saveURL] asCopy:YES];
    picker.delegate = self;
    [self.presenter presentViewController:picker animated:YES completion:nil];
#else
    NSSavePanel *panel = NSSavePanel.savePanel;
    panel.allowedContentTypes = @[[UTType typeWithFilenameExtension:@"sunskim"]];
    panel.nameFieldStringValue = SaveName;
    [panel beginSheetModalForWindow:self.web.window completionHandler:^(NSModalResponse response) {
        if (response == NSModalResponseOK && panel.URL) {
            NSError *error = nil;
            if (![data writeToURL:panel.URL options:NSDataWritingAtomic error:&error] && error) {
                [[NSAlert alertWithError:error] beginSheetModalForWindow:self.web.window completionHandler:nil];
            }
        }
        [self finishExport];
    }];
#endif
}

#if SK_IOS
// WebKit presents the system Files picker for the game's <input type=file>.
- (void)documentPicker:(UIDocumentPickerViewController *)picker didPickDocumentsAtURLs:(NSArray<NSURL *> *)urls {
    [self finishExport];
}
- (void)documentPickerWasCancelled:(UIDocumentPickerViewController *)picker { [self finishExport]; }

- (void)webView:(WKWebView *)webView
    requestDeviceOrientationAndMotionPermissionForOrigin:(WKSecurityOrigin *)origin
    initiatedByFrame:(WKFrameInfo *)frame decisionHandler:(void (^)(WKPermissionDecision))decide {
    BOOL game = frame.isMainFrame && IsGame(webView.URL) &&
                [origin.protocol isEqualToString:@"sunskim"] && [origin.host isEqualToString:@"game"];
    decide(game ? WKPermissionDecisionPrompt : WKPermissionDecisionDeny);
}
#else
- (void)webView:(WKWebView *)view runOpenPanelWithParameters:(WKOpenPanelParameters *)parameters
    initiatedByFrame:(WKFrameInfo *)frame completionHandler:(void (^)(NSArray<NSURL *> *))finish {
    if (!frame.isMainFrame || !IsGame(view.URL)) {
        finish(nil);
        return;
    }
    NSOpenPanel *panel = NSOpenPanel.openPanel;
    panel.canChooseFiles = YES;
    panel.canChooseDirectories = panel.allowsMultipleSelection = panel.resolvesAliases = NO;
    panel.allowedContentTypes = @[[UTType typeWithFilenameExtension:@"sunskim"],
                                  [UTType typeWithFilenameExtension:@"json"]];
    [panel beginSheetModalForWindow:view.window completionHandler:^(NSModalResponse response) {
        NSURL *url = response == NSModalResponseOK ? panel.URL : nil;
        finish(ReadSave(url) ? @[url] : nil);
    }];
}
#endif

- (void)webView:(WKWebView *)view didFinishNavigation:(WKNavigation *)navigation {
    self.lastInput = nil;
    self.ready = IsGame(view.URL);
}

- (void)webViewWebContentProcessDidTerminate:(WKWebView *)view {
    self.ready = self.deliveryPending = NO;
    [view loadRequest:[NSURLRequest requestWithURL:[NSURL URLWithString:Entry]]];
}

// One native profile is sufficient for this single-player campaign. Poll
// on the main thread and coalesce changes while WebKit is busy rendering.
- (void)pollInput:(NSTimer *)timer {
    if (!self.ready || self.deliveryPending) return;
    GCExtendedGamepad *pad = nil;
    NSArray<GCController *> *devices = GCController.controllers;
    for (NSUInteger i = 0; i < devices.count && !pad; ++i) pad = devices[i].extendedGamepad;
    if (!pad && !self.lastInput) return;
    NSString *sample = nil;
    if (pad) {
        sample = [NSString stringWithFormat:
            @"[%.4f,%.4f,%.4f,%.4f,%.3f,%.3f,%.3f,%.3f,%.3f,%.3f,%.3f,%.3f,"
             "%.3f,%.3f,%.3f,%.3f,%.3f,%.3f,%.3f,%.3f]",
            pad.leftThumbstick.xAxis.value, -pad.leftThumbstick.yAxis.value,
            pad.rightThumbstick.xAxis.value, -pad.rightThumbstick.yAxis.value,
            pad.buttonA.value, pad.buttonB.value, pad.buttonX.value, pad.buttonY.value,
            pad.leftShoulder.value, pad.rightShoulder.value, pad.leftTrigger.value, pad.rightTrigger.value,
            pad.buttonOptions.value, pad.buttonMenu.value,
            pad.leftThumbstickButton.value, pad.rightThumbstickButton.value,
            pad.dpad.up.value, pad.dpad.down.value, pad.dpad.left.value, pad.dpad.right.value];
        if ([sample isEqualToString:self.lastInput]) return;
    }
    self.lastInput = sample;
    self.deliveryPending = YES;
    NSString *js = [NSString stringWithFormat:@"window.__sunskimController?.(%@)", sample ?: @"null"];
    [self.web evaluateJavaScript:js completionHandler:^(id result, NSError *error) {
        self.deliveryPending = NO;
        if (error) self.lastInput = nil;
    }];
}

- (void)setPlaying:(BOOL)playing {
    [self.inputTimer invalidate];
    self.inputTimer = nil;
    self.lastInput = nil;
    if (playing) {
        self.inputTimer = [NSTimer scheduledTimerWithTimeInterval:1.0/60 target:self
            selector:@selector(pollInput:) userInfo:nil repeats:YES];
    } else if (self.ready) {
        // The game handles blur by pausing, saving and suspending Web Audio.
        [self.web evaluateJavaScript:@"window.dispatchEvent(new Event('blur'));window.__sunskimController?.(null)"
                   completionHandler:nil];
    }
}
@end

#if SK_IOS
@interface SKGameController : UIViewController
@property(strong) SKHost *host;
@end
@implementation SKGameController
- (void)loadView {
    self.host = [SKHost new];
    self.host.presenter = self;
    self.view = [self.host makeView:CGRectMake(0, 0, 0, 0)];
}
- (BOOL)prefersStatusBarHidden { return YES; }
- (BOOL)prefersHomeIndicatorAutoHidden { return YES; }
@end

@interface SKScene : UIResponder <UIWindowSceneDelegate>
@property(nonatomic, strong) UIWindow *window;
@property(strong) SKGameController *game;
@end
@implementation SKScene
- (void)scene:(UIScene *)scene willConnectToSession:(UISceneSession *)session
                                      options:(UISceneConnectionOptions *)options {
    self.window = [[UIWindow alloc] initWithWindowScene:(UIWindowScene *)scene];
    self.game = [SKGameController new];
    self.window.rootViewController = self.game;
    [self.window makeKeyAndVisible];
}
- (void)sceneDidBecomeActive:(UIScene *)scene { [self.game.host setPlaying:YES]; }
- (void)sceneWillResignActive:(UIScene *)scene { [self.game.host setPlaying:NO]; }
- (void)sceneDidDisconnect:(UIScene *)scene { [self.game.host setPlaying:NO]; }
@end

@interface SKApplication : UIResponder <UIApplicationDelegate>
@end
@implementation SKApplication
@end

int main(int argc, char **argv) {
    @autoreleasepool {
        return UIApplicationMain(argc, argv, nil, NSStringFromClass(SKApplication.class));
    }
}
#else
static NSMenu *GameMenu(void) {
    NSMenu *menu = [NSMenu new];
    NSMenu *app = [[NSMenu alloc] initWithTitle:@"SUNSKIM"];
    [menu addItemWithTitle:@"SUNSKIM" action:NULL keyEquivalent:@""].submenu = app;
    [app addItemWithTitle:@"About SUNSKIM" action:@selector(orderFrontStandardAboutPanel:) keyEquivalent:@""];
    [app addItem:NSMenuItem.separatorItem];
    [app addItemWithTitle:@"Hide SUNSKIM" action:@selector(hide:) keyEquivalent:@"h"];
    [app addItemWithTitle:@"Quit SUNSKIM" action:@selector(terminate:) keyEquivalent:@"q"];
    NSMenu *window = [[NSMenu alloc] initWithTitle:@"Window"];
    [menu addItemWithTitle:@"Window" action:NULL keyEquivalent:@""].submenu = window;
    [window addItemWithTitle:@"Close" action:@selector(performClose:) keyEquivalent:@"w"];
    [window addItemWithTitle:@"Minimize" action:@selector(performMiniaturize:) keyEquivalent:@"m"];
    NSMenuItem *full = [window addItemWithTitle:@"Toggle Full Screen" action:@selector(toggleFullScreen:)
                                  keyEquivalent:@"f"];
    full.keyEquivalentModifierMask = NSEventModifierFlagControl | NSEventModifierFlagCommand;
    return menu;
}

@interface SKApplication : NSObject <NSApplicationDelegate>
@property(strong) NSWindow *window;
@property(strong) SKHost *host;
@end
@implementation SKApplication
- (void)applicationDidFinishLaunching:(NSNotification *)notification {
    NSApplication *app = NSApplication.sharedApplication;
    app.mainMenu = GameMenu();
    CGSize screen = NSScreen.mainScreen.visibleFrame.size;
    CGFloat width = screen.width * 0.92, height = screen.height * 0.88;
    CGRect rect = CGRectMake(0, 0, width < 1280 ? width : 1280, height < 720 ? height : 720);
    self.window = [[NSWindow alloc] initWithContentRect:rect
        styleMask:NSWindowStyleMaskTitled | NSWindowStyleMaskClosable |
                  NSWindowStyleMaskMiniaturizable | NSWindowStyleMaskResizable
        backing:NSBackingStoreBuffered defer:NO];
    self.window.releasedWhenClosed = NO;
    self.window.title = @"SUNSKIM";
    self.window.contentMinSize = (CGSize){640, 360};
    self.window.collectionBehavior = NSWindowCollectionBehaviorFullScreenPrimary;
    self.host = [SKHost new];
    self.window.contentView = [self.host makeView:rect];
    [self.window center];
    [self.window makeKeyAndOrderFront:nil];
    [self.window makeFirstResponder:self.window.contentView];
    [app activate];
    [self.host setPlaying:YES];
}
- (BOOL)applicationShouldTerminateAfterLastWindowClosed:(NSApplication *)app { return YES; }
- (void)applicationWillResignActive:(NSNotification *)notification { [self.host setPlaying:NO]; }
- (void)applicationDidBecomeActive:(NSNotification *)notification { [self.host setPlaying:YES]; }
@end

int main(void) {
    @autoreleasepool {
        NSApplication *app = NSApplication.sharedApplication;
        __attribute__((objc_precise_lifetime)) SKApplication *delegate = [SKApplication new];
        app.delegate = delegate;
        [app setActivationPolicy:NSApplicationActivationPolicyRegular];
        [app run];
    }
    return 0;
}
#endif
