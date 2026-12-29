// Build as a host executable with any current C compiler.
#include <assert.h>
#include <stdio.h>
#include "../Request.h"

static void expect(const char *header, SKSize length, int status, SKSize start, SKSize count) {
    const SKResponse got = SKByteRange(header, length);
    assert(got.status == status && got.offset == start && got.count == count);
    assert(got.offset <= length && got.count <= length - got.offset);
}

int main(void) {
    expect(NULL, 0, 200, 0, 0);
    expect(NULL, 123, 200, 0, 123);
    expect("bytes=0-1", 123, 206, 0, 2);
    expect("bytes=1-4", 25, 206, 1, 4);
    expect("bytes=17-", 25, 206, 17, 8);
    expect("bytes=24-26", 25, 206, 24, 1);
    expect("bytes=-1", 25, 206, 24, 1);
    expect("bytes=-50", 25, 206, 0, 25);
    expect("bytes=0-", 0, 416, 0, 0);
    const char *invalid[] = {"bytes=0--", "bytes=-", "bytes=-0", "bytes=1-0",
        "bytes=1-2,4-7", "bytes=25-", "bytes=foo", "bytes= 1-2", "not-bytes=0-1", "",
        "bytes=-18446744073709551616", "bytes=0-18446744073709551616", "bytes=2-5extra"};
    for (unsigned i = 0; i < sizeof(invalid)/sizeof(*invalid); ++i)
        expect(invalid[i], 25, 416, 0, 0);
    for (unsigned length = 1; length <= 60; ++length) {
        for (unsigned i = 0; i <= length; ++i) {
            for (unsigned j = 0; j <= length + 1; ++j) {
                char input[48];
                snprintf(input, sizeof(input), "bytes=%u-%u", i, j);
                if (j < i || i >= length) expect(input, length, 416, 0, 0);
                else expect(input, length, 206, i, (j >= length ? length : j + 1) - i);
            }
        }
    }
    assert(SKTrustedLink("https://nearbycoder.github.io/sunskim/"));
    assert(SKTrustedLink("https://nearbycoder.github.io/sunskim/#downloads"));
    assert(SKTrustedLink("https://github.com/nearbycoder/sunskim/releases"));
    assert(SKTrustedLink("https://github.com/nearbycoder/sunskim/releases/tag/v2.0.0"));
    assert(SKTrustedLink("https://github.com/nearbycoder/sunskim/releases/download/v2.0.0/Sunskim-2.0.0.zip"));
    const char *blocked[] = {NULL, "", "http://nearbycoder.github.io/sunskim/", "file:///etc/hosts",
        "data:text/html,html", "mailto:test@example.com", "https://nearbycoder.github.io.evil.test/sunskim/",
        "https://nearbycoder.github.io@evil.test/sunskim/", "https://nearbycoder.github.io/sunskimplay/",
        "https://nearbycoder.github.io/sunskim/../", "https://github.com/nearbycoder/sunskim-fork",
        "https://github.com/nearbycoder/sunskim/releases/latest?redirect=https://evil.test",
        "https://github.com/nearbycoder/sunskim/releases/download/v2/../../secrets",
        "https://github.com/nearbycoder/sunskim/releases/download/v2/%2e%2e",
        "https://github.com/nearbycoder/sunskim/releases/download/v2/",
        "https://github.com/nearbycoder/sunskim/releases/download/v2/x?token=y"};
    for (unsigned i = 0; i < sizeof(blocked)/sizeof(*blocked); ++i)
        assert(!SKTrustedLink(blocked[i]));
    puts("PASS media ranges and external-link allowlist");
}
