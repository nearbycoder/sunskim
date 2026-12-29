import com.android.apksig.ApkSigner;
import com.android.apksig.ApkVerifier;
import com.android.apksig.KeyConfig;
import java.io.File;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.KeyStore;
import java.security.MessageDigest;
import java.security.PrivateKey;
import java.security.cert.X509Certificate;
import java.util.Arrays;
import java.util.HexFormat;
import java.util.List;

/** Host tool only. Neither this class nor apksig is included in the application. */
public final class ReleaseTool {
    private static final String ALIAS = "sunskim-2";

    private static void check(X509Certificate certificate, String pin) throws Exception {
        certificate.checkValidity();
        byte[] digest = MessageDigest.getInstance("SHA-256").digest(certificate.getEncoded());
        if (!HexFormat.of().formatHex(digest).equals(pin)) {
            throw new SecurityException("Wrong signing certificate. Restore the original SUNSKIM key.");
        }
    }

    private static void sign(Path folder, String pin, File input, File output) throws Exception {
        char[] passphrase = Files.readString(folder.resolve("passphrase.txt")).stripTrailing().toCharArray();
        KeyStore store = KeyStore.getInstance("PKCS12");
        PrivateKey key;
        X509Certificate certificate;
        try (InputStream source = Files.newInputStream(folder.resolve("sunskim-2.p12"))) {
            store.load(source, passphrase);
            certificate = (X509Certificate) store.getCertificate(ALIAS);
            check(certificate, pin);
            key = (PrivateKey) store.getKey(ALIAS, passphrase);
        } finally {
            Arrays.fill(passphrase, '\0');
        }
        ApkSigner.SignerConfig signer =
            new ApkSigner.SignerConfig.Builder(ALIAS, new KeyConfig.Jca(key), List.of(certificate)).build();
        new ApkSigner.Builder(List.of(signer))
            .setInputApk(input).setOutputApk(output)
            .setDebuggableApkPermitted(false).setOtherSignersSignaturesPreserved(false)
            .setV1SigningEnabled(false).setV2SigningEnabled(true).setV3SigningEnabled(true)
            .setV4SigningEnabled(false).setAlignmentPreserved(true)
            .build().sign();
    }

    public static void main(String[] args) throws Exception {
        String pin = Files.readString(Path.of(args[1])).trim();
        File apk = new File(args[2]);
        if ("sign".equals(args[0])) {
            sign(Path.of(args[3]), pin, new File(args[4]), apk);
        } else if (!"verify".equals(args[0])) {
            throw new IllegalArgumentException("Expected sign or verify");
        }
        ApkVerifier.Result result = new ApkVerifier.Builder(apk).build().verify();
        if (!result.isVerified() || !result.isVerifiedUsingV2Scheme()
                || !result.isVerifiedUsingV3Scheme() || result.getSignerCertificates().size() != 1) {
            throw new SecurityException("APK signature verification failed " + result.getAllErrors());
        }
        X509Certificate cert = result.getSignerCertificates().get(0);
        check(cert, pin);
        System.out.println("APK signatures v2 + v3 verified. " + cert.getSubjectX500Principal());
        System.out.println("Certificate SHA-256 " + pin);
    }
}
