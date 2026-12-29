// Run with Apple's Foundation on a Mac. No window or file picker is opened.
#define main SunskimApplicationMain
#import "../Sunskim.m"
#undef main

#if SK_PORTABLE
// Also allow syntax checks on a non-Apple build host.
@interface NSString (SKTest)
- (NSData *)dataUsingEncoding:(NSUInteger)encoding;
@end
@interface NSMutableData : NSData
+ (instancetype)dataWithLength:(NSUInteger)length;
@end
#endif

static BOOL Accepted(NSURL *url, NSString *json) {
    NSData *bytes = [json dataUsingEncoding:NSUTF8StringEncoding];
    return [bytes writeToURL:url options:NSDataWritingAtomic error:NULL] && ReadSave(url) != nil;
}

static int TestSaves(NSString *folder) {
    NSString *valid = @"{\"game\":\"sunskim\",\"version\":2,\"campaign\":{}}";
    NSURL *save = [NSURL fileURLWithPath:[folder stringByAppendingPathComponent:@"game.sunskim"]];
    NSURL *json = [NSURL fileURLWithPath:[folder stringByAppendingPathComponent:@"game.json"]];
    NSURL *other = [NSURL fileURLWithPath:[folder stringByAppendingPathComponent:@"game.txt"]];
    if (!Accepted(save, valid) || !Accepted(json, valid) || Accepted(other, valid)) return __LINE__;
    if (Accepted(save, @"{\"game\":\"sunskim\",\"version\":\"2\"}")) return __LINE__;
    if (Accepted(save, @"{\"game\":\"sunskim\",\"version\":1}")) return __LINE__;
    if (Accepted(save, @"{\"game\":\"another\",\"version\":2}")) return __LINE__;
    if (Accepted(save, @"{\"game\":null,\"version\":2}")) return __LINE__;
    if (Accepted(save, @"[1,2]") || Accepted(save, @"{bad") || Accepted(save, @"")) return __LINE__;
    NSData *oversized = [NSMutableData dataWithLength:MaxSaveBytes + 1];
    if (![oversized writeToURL:save options:NSDataWritingAtomic error:NULL] || ReadSave(save)) return __LINE__;
    if (!IsGame([NSURL URLWithString:@"sunskim://game/play/index.html?v=2"])) return __LINE__;
    if (!IsGame([NSURL URLWithString:@"sunskim://game/play/"])) return __LINE__;
    if (IsGame([NSURL URLWithString:@"sunskim://game@other/play/index.html"])) return __LINE__;
    if (IsGame([NSURL URLWithString:@"sunskim://game:12/play/index.html"])) return __LINE__;
    if (IsGame([NSURL URLWithString:@"sunskim://game/play%2Findex.html"])) return __LINE__;
    if (![BundlePath([NSURL URLWithString:@"sunskim://game/assets/Sky%20(1).png?v=1"])
            isEqualToString:@"/assets/Sky (1).png"]) return __LINE__;
    if (IsGame([NSURL URLWithString:@"https://game/play/index.html"])) return __LINE__;
    return 0;
}

int main(void) {
    @autoreleasepool {
        NSString *folder = [NSTemporaryDirectory() stringByAppendingPathComponent:NSUUID.UUID.UUIDString];
        NSFileManager *files = NSFileManager.defaultManager;
        if (![files createDirectoryAtPath:folder withIntermediateDirectories:NO attributes:nil error:NULL])
            return __LINE__;
        int failure = TestSaves(folder);
        [files removeItemAtURL:[NSURL fileURLWithPath:folder] error:NULL];
        return failure;
    }
}
