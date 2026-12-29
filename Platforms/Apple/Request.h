// Platform-independent parsing for the bundled URL handler.
#pragma once

typedef unsigned long SKSize;
typedef struct { SKSize offset, count; int status; } SKResponse;

static inline int SKPrefix(const char **text, const char *prefix) {
    const char *at = *text;
    while (*prefix) {
        if (*at++ != *prefix++) return 0;
    }
    *text = at;
    return 1;
}

// Accept links to this game's project and release assets only. Require
// literal HTTPS authorities, full path components and no redirect query.
static inline int SKTrustedLink(const char *url) {
    if (!url) return 0;
    if (SKPrefix(&url, "https://nearbycoder.github.io/sunskim")) {
        if (!*url || *url == '#') return 1;
        if (*url++ != '/') return 0;
        if (!*url || *url == '#') return 1;
        return SKPrefix(&url, "play/") && (!*url || *url == '#');
    }
    if (!SKPrefix(&url, "https://github.com/nearbycoder/sunskim")) return 0;
    if (!*url || *url == '#') return 1;
    if (!SKPrefix(&url, "/")) return 0;
    if (!*url || *url == '#') return 1;
    if (!SKPrefix(&url, "releases")) return 0;
    if (!*url || *url == '#') return 1;
    if (SKPrefix(&url, "/latest")) return !*url || *url == '#';
    int parts;
    if (SKPrefix(&url, "/download/")) parts = 2;
    else if (SKPrefix(&url, "/tag/")) parts = 1;
    else return 0;
    for (int i = 0; i < parts; ++i) {
        if (i && *url++ != '/') return 0;
        if (*url == '.' || *url == '/' || !*url) return 0;
        for (; *url && *url != '/'; ++url) {
            const char c = *url;
            if (!(c >= 'A' && c <= 'Z') && !(c >= 'a' && c <= 'z') &&
                !(c >= '0' && c <= '9') && c != '_' && c != '-' && c != '.') return 0;
        }
    }
    return !*url;
}

static inline int SKDecimal(const char **text, SKSize *out) {
    const char *p = *text;
    SKSize value = 0;
    if (*p < '0' || *p > '9') return 0;
    while (*p >= '0' && *p <= '9') {
        SKSize n = (SKSize)(*p++ - '0');
        if (value > (~(SKSize)0 - n) / 10) return 0;
        value = value * 10 + n;
    }
    *out = value;
    *text = p;
    return 1;
}

static inline SKResponse SKByteRange(const char *range, SKSize length) {
    if (!range) return (SKResponse){0, length, 200};
    const SKResponse invalid = {0, 0, 416};
    if (!length || !SKPrefix(&range, "bytes=")) return invalid;
    SKSize start = 0, end = length - 1;
    if (*range == '-') {
        ++range;
        SKSize suffix;
        if (!SKDecimal(&range, &suffix) || !suffix || *range) return invalid;
        start = suffix < length ? length - suffix : 0;
    } else {
        if (!SKDecimal(&range, &start) || start >= length || *range++ != '-') return invalid;
        if (*range && (!SKDecimal(&range, &end) || *range || end < start)) return invalid;
        if (end >= length) end = length - 1;
    }
    return (SKResponse){start, end - start + 1, 206};
}
