package com.nearbycoder.sunskim;

import android.util.JsonReader;
import android.util.JsonToken;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.Locale;

/** The game validates the full save schema. The host bounds and checks the envelope. */
final class Campaign {
    static final int LIMIT = 4 * 1024 * 1024;
    private Campaign() {}

    static boolean acceptsName(String name) {
        if (name == null) return false;
        String lower = name.toLowerCase(Locale.ROOT);
        return lower.endsWith(".sunskim") || lower.endsWith(".json");
    }

    static byte[] read(InputStream source) throws IOException {
        ByteArrayOutputStream buffer = new ByteArrayOutputStream();
        byte[] block = new byte[16384];
        for (int n; (n = source.read(block)) != -1;) {
            if (buffer.size() + n > LIMIT) throw new IOException("Campaign too large");
            buffer.write(block, 0, n);
        }
        byte[] data = buffer.toByteArray();
        validate(data);
        return data;
    }

    static void validate(byte[] data) throws IOException {
        if (data.length == 0 || data.length > LIMIT) throw new IOException("Invalid campaign size");
        try (JsonReader reader = new JsonReader(new InputStreamReader(
                new ByteArrayInputStream(data), StandardCharsets.UTF_8.newDecoder()))) {
            boolean game = false, version = false;
            reader.beginObject();
            while (reader.hasNext()) {
                switch (reader.nextName()) {
                    case "game":
                        if (game || reader.peek() != JsonToken.STRING || !"sunskim".equals(reader.nextString()))
                            throw new IOException("Invalid game");
                        game = true;
                        break;
                    case "version":
                        if (version || reader.peek() != JsonToken.NUMBER || reader.nextInt() != 2)
                            throw new IOException("Invalid version");
                        version = true;
                        break;
                    default:
                        reader.skipValue();
                }
            }
            reader.endObject();
            if (!game || !version || reader.peek() != JsonToken.END_DOCUMENT)
                throw new IOException("Invalid campaign");
        } catch (IllegalStateException | NumberFormatException malformed) {
            throw new IOException("Invalid campaign", malformed);
        }
    }
}
