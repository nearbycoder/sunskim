package com.nearbycoder.sunskim;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;

public final class CampaignTest {
    private static void reject(byte[] data) {
        try {
            Campaign.read(new ByteArrayInputStream(data));
            throw new AssertionError("Accepted invalid campaign");
        } catch (IOException expected) {
            // Rejection is the expected result.
        }
    }

    public static void main(String[] args) throws Exception {
        if (!Campaign.acceptsName("my game.SUNSKIM") || !Campaign.acceptsName("backup.json")
                || Campaign.acceptsName(null) || Campaign.acceptsName("wrong.sunskim.txt"))
            throw new AssertionError("Picker file extension policy");
        String valid = "{\"game\":\"sunskim\",\"version\":2,\"save\":[true,1,{\"moon\":\"Vesper\"}]}";
        byte[] bytes = valid.getBytes(StandardCharsets.UTF_8);
        Campaign.read(new ByteArrayInputStream(bytes));
        byte[] full = new byte[Campaign.LIMIT];
        Arrays.fill(full, (byte)' ');
        System.arraycopy(bytes, 0, full, 0, bytes.length);
        Campaign.read(new ByteArrayInputStream(full));
        reject(Arrays.copyOf(full, Campaign.LIMIT + 1));
        reject(new byte[] {(byte)0xff});
        for (String bad : new String[] {"", "null", "{}", "[]", valid + "[]", valid + "trailing",
                valid.replace("sunskim", "other"), valid.replace("2", "3"), valid.replace("2", "\"2\""),
                valid.replace("2", "2,\"version\":3"), valid.replace("2", "2.5"), valid.replace("2", "null"),
                valid.substring(0, valid.length() - 1)})
            reject(bad.getBytes(StandardCharsets.UTF_8));
        System.out.println("Campaign tests passed, including malformed JSON and the 4 MiB limit.");
    }
}
