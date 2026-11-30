package co.edu.udea.certificacion.reservas.utils;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.ByteBuffer;
import java.security.GeneralSecurityException;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

// lo mismo que calcula una app autenticadora (RFC 6238: HMAC-SHA1, 6 digitos, 30 s)
public final class Totp {

    private static final int STEP_SECONDS = 30;
    private static final String BASE32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
    private static final Map<String, Long> LAST_WINDOW = new ConcurrentHashMap<>();

    private Totp() {
    }

    // un mismo codigo no se usa dos veces: si la ventana actual ya se gasto, espera la siguiente
    public static String aFreshCodeFor(String secret) {
        long window = currentWindow();
        Long used = LAST_WINDOW.get(secret);
        while (used != null && window <= used) {
            sleepUntilNextWindow();
            window = currentWindow();
        }
        // un codigo a punto de vencer puede llegar tarde al servidor
        if (secondsLeft() < 3) {
            sleepUntilNextWindow();
            window = currentWindow();
        }
        LAST_WINDOW.put(secret, window);
        return codeAt(secret, window);
    }

    static String codeAt(String secret, long window) {
        try {
            Mac hmac = Mac.getInstance("HmacSHA1");
            hmac.init(new SecretKeySpec(decode(secret), "HmacSHA1"));
            byte[] hash = hmac.doFinal(ByteBuffer.allocate(8).putLong(window).array());
            int offset = hash[hash.length - 1] & 0x0F;
            int binary = ByteBuffer.wrap(hash, offset, 4).getInt() & 0x7FFFFFFF;
            return String.format("%06d", binary % 1_000_000);
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException(e);
        }
    }

    private static long currentWindow() {
        return System.currentTimeMillis() / 1000 / STEP_SECONDS;
    }

    private static long secondsLeft() {
        return STEP_SECONDS - (System.currentTimeMillis() / 1000) % STEP_SECONDS;
    }

    private static void sleepUntilNextWindow() {
        try {
            Thread.sleep(secondsLeft() * 1000 + 200);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }

    private static byte[] decode(String secret) {
        String clean = secret.replace("=", "").replace(" ", "").toUpperCase(Locale.ROOT);
        ByteBuffer out = ByteBuffer.allocate(clean.length() * 5 / 8);
        int buffer = 0;
        int bits = 0;
        for (char c : clean.toCharArray()) {
            buffer = (buffer << 5) | BASE32.indexOf(c);
            bits += 5;
            if (bits >= 8) {
                out.put((byte) (buffer >> (bits - 8)));
                bits -= 8;
                buffer &= (1 << bits) - 1;
            }
        }
        return out.array();
    }
}
