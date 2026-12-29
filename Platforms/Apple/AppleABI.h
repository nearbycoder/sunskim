// Public Objective-C interfaces used by this program on 64-bit Darwin.
// Only the SDK-free LLVM build includes these declarations. Xcode builds
// compile the same .m file against the real OS headers and SDK stubs.
#pragma once

#if !__LP64__ || !__APPLE__ || !__has_feature(objc_arc)
#error Expected an ARC-enabled 64-bit Apple target
#endif
#if __OBJC_BOOL_IS_BOOL
typedef _Bool BOOL;
#else
typedef signed char BOOL;
#endif
#define YES ((BOOL)1)
#define NO ((BOOL)0)
#define nil ((id)0)
#define NULL ((void *)0)

typedef long NSInteger;
typedef unsigned long NSUInteger;
typedef double CGFloat;
typedef struct CGPoint { CGFloat x, y; } CGPoint;
typedef struct CGSize { CGFloat width, height; } CGSize;
typedef struct CGRect { CGPoint origin; CGSize size; } CGRect;
typedef struct _NSRange { NSUInteger location, length; } NSRange;
static inline CGRect CGRectMake(CGFloat x, CGFloat y, CGFloat w, CGFloat h) {
    return (CGRect){{x, y}, {w, h}};
}
static inline NSRange NSMakeRange(NSUInteger start, NSUInteger length) {
    return (NSRange){start, length};
}

@class NSString, NSURL, NSError, NSData, NSDictionary, NSArray, NSURLRequest;
@protocol NSObject
- (BOOL)isKindOfClass:(Class)cls;
@end
__attribute__((objc_root_class))
@interface NSObject <NSObject> { Class isa; }
+ (id)alloc;
+ (instancetype)new;
+ (Class)class;
- (instancetype)init;
@end
extern NSString *NSStringFromClass(Class cls);
extern NSString *NSTemporaryDirectory(void);
extern NSString *const NSFileTypeRegular;

@interface NSString : NSObject
+ (instancetype)stringWithFormat:(NSString *)format, ... __attribute__((format(__NSString__, 1, 2)));
+ (instancetype)stringWithContentsOfFile:(NSString *)path encoding:(NSUInteger)encoding
                                   error:(NSError *__autoreleasing *)error;
- (BOOL)isEqualToString:(NSString *)value;
- (BOOL)hasPrefix:(NSString *)prefix;
- (BOOL)containsString:(NSString *)text;
- (NSString *)stringByAppendingPathComponent:(NSString *)component;
@property(readonly) NSString *lowercaseString, *stringByRemovingPercentEncoding;
@property(readonly) const char *UTF8String;
@property(readonly) NSUInteger length;
@end
enum { NSUTF8StringEncoding = 4, NSDataReadingMappedIfSafe = 1 };
@interface NSArray<__covariant Value> : NSObject
+ (instancetype)arrayWithObjects:(const id [])objects count:(NSUInteger)count;
@property(readonly) NSUInteger count;
- (Value)objectAtIndexedSubscript:(NSUInteger)index;
@end
@interface NSDictionary<__covariant Key, __covariant Value> : NSObject
- (Value)objectForKeyedSubscript:(Key)key;
@property(readonly) unsigned long long fileSize;
@property(readonly) NSString *fileType;
@end
@interface NSNumber : NSObject
@property(readonly) double doubleValue;
@end
@interface NSJSONSerialization : NSObject
+ (id)JSONObjectWithData:(NSData *)data options:(NSUInteger)options error:(NSError *__autoreleasing *)error;
@end
@interface NSPropertyListSerialization : NSObject
+ (id)propertyListWithData:(NSData *)data options:(NSUInteger)options format:(NSUInteger *)format
                     error:(NSError *__autoreleasing *)error;
@end
@interface NSMutableDictionary<Key, Value> : NSDictionary<Key, Value>
- (void)setObject:(Value)value forKeyedSubscript:(Key)key;
@end
@interface NSMutableSet<Value> : NSObject
- (void)addObject:(Value)value;
- (void)removeObject:(Value)value;
- (BOOL)containsObject:(Value)value;
@end
@interface NSData : NSObject
+ (instancetype)dataWithContentsOfFile:(NSString *)file options:(NSUInteger)options
                                 error:(NSError *__autoreleasing *)error;
@property(readonly) NSUInteger length;
- (NSData *)subdataWithRange:(NSRange)range;
- (BOOL)writeToURL:(NSURL *)url options:(NSUInteger)options error:(NSError *__autoreleasing *)error;
@end
enum { NSDataWritingAtomic = 1 };
@interface NSUUID : NSObject
@property(class, readonly) NSUUID *UUID;
@property(readonly) NSString *UUIDString;
@end
@interface NSFileManager : NSObject
@property(class, readonly) NSFileManager *defaultManager;
- (BOOL)createDirectoryAtPath:(NSString *)path withIntermediateDirectories:(BOOL)parents
                   attributes:(NSDictionary *)attrs error:(NSError *__autoreleasing *)error;
- (NSDictionary *)attributesOfItemAtPath:(NSString *)path error:(NSError *__autoreleasing *)error;
- (BOOL)removeItemAtURL:(NSURL *)url error:(NSError *__autoreleasing *)error;
@end
@interface NSBundle : NSObject
@property(class, readonly) NSBundle *mainBundle;
@property(readonly) NSString *resourcePath;
@end
@interface NSURL : NSObject
+ (instancetype)URLWithString:(NSString *)string;
+ (instancetype)fileURLWithPath:(NSString *)path;
@property(readonly) NSString *absoluteString, *path, *pathExtension;
@property(readonly, getter=isFileURL) BOOL fileURL;
@property(readonly) NSURL *URLByDeletingLastPathComponent;
@end
@interface NSURLComponents : NSObject
+ (instancetype)componentsWithURL:(NSURL *)url resolvingAgainstBaseURL:(BOOL)resolve;
@property(readonly) NSString *scheme, *host, *user, *password, *percentEncodedPath;
@property(readonly) id port;
@end
@interface NSURLRequest : NSObject
+ (instancetype)requestWithURL:(NSURL *)url;
@property(readonly) NSURL *URL;
@property(readonly) NSString *HTTPMethod;
- (NSString *)valueForHTTPHeaderField:(NSString *)key;
@end
@interface NSURLResponse : NSObject
@property(readonly) long long expectedContentLength;
@end
@interface NSHTTPURLResponse : NSURLResponse
- (instancetype)initWithURL:(NSURL *)url statusCode:(NSInteger)code HTTPVersion:(NSString *)version
               headerFields:(NSDictionary *)headers;
@end
@interface NSError : NSObject
@end
@interface NSTimer : NSObject
+ (NSTimer *)scheduledTimerWithTimeInterval:(double)seconds target:(id)target selector:(SEL)selector
                                  userInfo:(id)info repeats:(BOOL)repeats;
- (void)invalidate;
@end

#if SK_IOS
@class UIApplication, UIScene, UISceneSession, UISceneConnectionOptions, UIWindowScene;
@protocol UIApplicationDelegate <NSObject>
@end
@protocol UIWindowSceneDelegate <NSObject>
@end
extern int UIApplicationMain(int argc, char **argv, NSString *principal, NSString *delegate);
@interface UIApplication : NSObject
@property(class, readonly) UIApplication *sharedApplication;
- (void)openURL:(NSURL *)url options:(NSDictionary *)options completionHandler:(void (^)(BOOL))handler;
@end
@interface UIResponder : NSObject
@end
@interface UIColor : NSObject
+ (instancetype)colorWithRed:(CGFloat)red green:(CGFloat)green blue:(CGFloat)blue alpha:(CGFloat)alpha;
@end
@interface UIView : UIResponder
@property BOOL opaque;
@property(strong) UIColor *backgroundColor;
@property(readonly) CGRect bounds;
@end
@interface UIViewController : UIResponder
@property(strong) UIView *view;
@property(readonly) UIViewController *presentedViewController;
- (void)presentViewController:(UIViewController *)controller animated:(BOOL)animated
                   completion:(void (^)(void))completion;
@end
@protocol UIDocumentPickerDelegate <NSObject>
@end
@interface UIDocumentPickerViewController : UIViewController
- (instancetype)initForExportingURLs:(NSArray<NSURL *> *)urls asCopy:(BOOL)copy;
@property(weak) id<UIDocumentPickerDelegate> delegate;
@end
@interface UIWindow : UIView
- (instancetype)initWithWindowScene:(UIWindowScene *)scene;
@property(strong) UIViewController *rootViewController;
- (void)makeKeyAndVisible;
@end
@interface UIScrollView : UIView
@property BOOL bounces;
@property NSInteger contentInsetAdjustmentBehavior;
@end
enum { UIScrollViewContentInsetAdjustmentNever = 2 };
#else
@class NSNotification, NSMenu, NSMenuItem, NSWindow;
@protocol NSApplicationDelegate <NSObject>
@end
@interface NSResponder : NSObject
@end
@interface NSView : NSResponder
@property(readonly) NSWindow *window;
@end
@interface NSApplication : NSResponder
@property(class, readonly) NSApplication *sharedApplication;
@property(weak) id<NSApplicationDelegate> delegate;
@property(strong) NSMenu *mainMenu;
- (BOOL)setActivationPolicy:(NSInteger)policy;
- (void)activate;
- (void)run;
- (void)terminate:(id)sender;
- (void)hide:(id)sender;
- (void)orderFrontStandardAboutPanel:(id)sender;
@end
@interface NSMenu : NSObject
- (instancetype)initWithTitle:(NSString *)title;
- (void)addItem:(NSMenuItem *)item;
- (NSMenuItem *)addItemWithTitle:(NSString *)title action:(SEL)selector keyEquivalent:(NSString *)key;
@end
@interface NSMenuItem : NSObject
+ (NSMenuItem *)separatorItem;
@property(strong) NSMenu *submenu;
@property NSUInteger keyEquivalentModifierMask;
@end
@interface NSScreen : NSObject
@property(class, readonly) NSScreen *mainScreen;
@property(readonly) CGRect visibleFrame;
@end
@interface NSWindow : NSResponder
- (instancetype)initWithContentRect:(CGRect)frame styleMask:(NSUInteger)mask
                            backing:(NSUInteger)backing defer:(BOOL)defer;
@property(strong) NSView *contentView;
@property(copy) NSString *title;
@property BOOL releasedWhenClosed;
@property CGSize contentMinSize;
@property NSUInteger collectionBehavior;
- (void)center;
- (void)makeKeyAndOrderFront:(id)sender;
- (BOOL)makeFirstResponder:(NSResponder *)responder;
- (void)performClose:(id)sender;
- (void)performMiniaturize:(id)sender;
- (void)toggleFullScreen:(id)sender;
@end
@interface NSWorkspace : NSObject
@property(class, readonly) NSWorkspace *sharedWorkspace;
- (BOOL)openURL:(NSURL *)url;
@end
typedef NSInteger NSModalResponse;
enum { NSModalResponseOK = 1 };
@interface UTType : NSObject
+ (instancetype)typeWithFilenameExtension:(NSString *)suffix;
@end
@interface NSSavePanel : NSWindow
@property(class, readonly) NSSavePanel *savePanel;
@property(copy) NSArray<UTType *> *allowedContentTypes;
@property(copy) NSString *nameFieldStringValue;
@property(readonly) NSURL *URL;
- (void)beginSheetModalForWindow:(NSWindow *)window completionHandler:(void (^)(NSModalResponse))handler;
@end
@interface NSOpenPanel : NSSavePanel
@property(class, readonly) NSOpenPanel *openPanel;
@property BOOL canChooseFiles, canChooseDirectories, allowsMultipleSelection, resolvesAliases;
@end
@interface NSAlert : NSObject
+ (instancetype)alertWithError:(NSError *)error;
- (void)beginSheetModalForWindow:(NSWindow *)window completionHandler:(void (^)(NSModalResponse))handler;
@end
enum {
    NSApplicationActivationPolicyRegular = 0, NSBackingStoreBuffered = 2,
    NSWindowStyleMaskTitled = 1, NSWindowStyleMaskClosable = 2,
    NSWindowStyleMaskMiniaturizable = 4, NSWindowStyleMaskResizable = 8,
    NSWindowCollectionBehaviorFullScreenPrimary = 1 << 7,
    NSEventModifierFlagControl = 1 << 18, NSEventModifierFlagCommand = 1 << 20
};
#endif

@class WKWebView, WKNavigation, WKUserContentController, WKSecurityOrigin, WKOpenPanelParameters;
@protocol WKURLSchemeTask <NSObject>
@property(readonly) NSURLRequest *request;
- (void)didReceiveResponse:(NSURLResponse *)response;
- (void)didReceiveData:(NSData *)data;
- (void)didFinish;
@end
@protocol WKURLSchemeHandler <NSObject>
- (void)webView:(WKWebView *)webView startURLSchemeTask:(id<WKURLSchemeTask>)task;
- (void)webView:(WKWebView *)webView stopURLSchemeTask:(id<WKURLSchemeTask>)task;
@end
@protocol WKNavigationDelegate <NSObject>
@end
@protocol WKUIDelegate <NSObject>
@end
@protocol WKDownloadDelegate <NSObject>
@end
@interface WKDownload : NSObject
@property(weak) id<WKDownloadDelegate> delegate;
@property(readonly, getter=isUserInitiated) BOOL userInitiated;
@end
typedef NSInteger WKNavigationActionPolicy;
typedef NSInteger WKPermissionDecision;
enum {
    WKNavigationActionPolicyCancel = 0, WKNavigationActionPolicyAllow = 1, WKNavigationActionPolicyDownload = 2,
    WKNavigationTypeLinkActivated = 0, WKUserScriptInjectionTimeAtDocumentStart = 0,
    WKPermissionDecisionPrompt = 0, WKPermissionDecisionDeny = 2
};
@interface WKFrameInfo : NSObject
@property(readonly, getter=isMainFrame) BOOL mainFrame;
@property(readonly) NSURLRequest *request;
@end
@interface WKNavigationAction : NSObject
@property(readonly) WKFrameInfo *sourceFrame, *targetFrame;
@property(readonly) NSURLRequest *request;
@property(readonly) NSInteger navigationType;
@property(readonly) BOOL shouldPerformDownload;
@end
@interface WKSecurityOrigin : NSObject
@property(readonly) NSString *protocol, *host;
@end
@interface WKUserScript : NSObject
- (instancetype)initWithSource:(NSString *)source injectionTime:(NSInteger)time
              forMainFrameOnly:(BOOL)main;
@end
@interface WKUserContentController : NSObject
- (void)addUserScript:(WKUserScript *)script;
@end
@interface WKWebsiteDataStore : NSObject
@property(class, readonly) WKWebsiteDataStore *defaultDataStore;
@end
@interface WKWebViewConfiguration : NSObject
@property(strong) WKWebsiteDataStore *websiteDataStore;
@property(readonly) WKUserContentController *userContentController;
@property BOOL allowsInlineMediaPlayback;
@property NSUInteger mediaTypesRequiringUserActionForPlayback;
- (void)setURLSchemeHandler:(id<WKURLSchemeHandler>)handler forURLScheme:(NSString *)scheme;
@end
enum { WKAudiovisualMediaTypeNone = 0 };
#if SK_IOS
@interface WKWebView : UIView
@property(readonly) UIScrollView *scrollView;
#else
@interface WKWebView : NSView
#endif
- (instancetype)initWithFrame:(CGRect)frame configuration:(WKWebViewConfiguration *)config;
@property(weak) id<WKNavigationDelegate> navigationDelegate;
@property(weak) id<WKUIDelegate> UIDelegate;
@property(readonly) NSURL *URL;
- (WKNavigation *)loadRequest:(NSURLRequest *)request;
- (void)evaluateJavaScript:(NSString *)script completionHandler:(void (^)(id, NSError *))handler;
@end

@interface GCControllerButtonInput : NSObject
@property(readonly) float value;
@end
@interface GCControllerAxisInput : NSObject
@property(readonly) float value;
@end
@interface GCControllerDirectionPad : NSObject
@property(readonly) GCControllerAxisInput *xAxis, *yAxis;
@property(readonly) GCControllerButtonInput *up, *down, *left, *right;
@end
@interface GCExtendedGamepad : NSObject
@property(readonly) GCControllerDirectionPad *leftThumbstick, *rightThumbstick, *dpad;
@property(readonly) GCControllerButtonInput *buttonA, *buttonB, *buttonX, *buttonY;
@property(readonly) GCControllerButtonInput *leftShoulder, *rightShoulder, *leftTrigger, *rightTrigger;
@property(readonly) GCControllerButtonInput *buttonOptions, *buttonMenu;
@property(readonly) GCControllerButtonInput *leftThumbstickButton, *rightThumbstickButton;
@end
@interface GCController : NSObject
@property(class, readonly) NSArray<GCController *> *controllers;
@property(readonly) GCExtendedGamepad *extendedGamepad;
@end
