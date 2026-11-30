package co.edu.udea.certificacion.reservas.utils;

import co.edu.udea.certificacion.reservas.models.User;

import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.concurrent.atomic.AtomicInteger;

public final class TestDataFactory {

    public static final ZoneId BOGOTA = ZoneId.of("America/Bogota");
    private static final DateTimeFormatter STAMP = DateTimeFormatter.ofPattern("MMddHHmmss");
    private static final SecureRandom RANDOM = new SecureRandom();
    private static final AtomicInteger SEQUENCE = new AtomicInteger();

    private TestDataFactory() {
    }

    public static User aNewClient() {
        return new User("Carlos Cliente", uniqueEmail("cliente"), uniqueCellphone(), strongPassword(), null);
    }

    public static User aNewProvider() {
        return new User("Laura Proveedora", uniqueEmail("proveedor"), uniqueCellphone(), strongPassword(),
                "Clinica E2E " + newestFirst());
    }

    // el catalogo ordena por nombre: un numero que decrece con el tiempo pone los negocios nuevos al principio,
    // asi la busqueda no se alarga con cada corrida sobre una base que no se limpia
    private static String newestFirst() {
        long remaining = 9_999_999_999L - System.currentTimeMillis() / 1000;
        return String.format("%010d-%03d", remaining, Math.floorMod(SEQUENCE.incrementAndGet(), 1000));
    }

    // el backend nunca envia correos a dominios .test, asi que las pruebas no generan correo real
    public static String uniqueEmail(String prefix) {
        return "qa_udea_" + prefix + "_" + stamp() + "@reservas.test";
    }

    // celular colombiano: 10 digitos que empiezan por 3
    public static String uniqueCellphone() {
        return "3" + String.format("%09d", Math.floorMod(System.nanoTime() / 1000 + SEQUENCE.incrementAndGet(), 1_000_000_000L));
    }

    // cumple la politica del backend: mayuscula, minuscula, numero y caracter especial
    public static String strongPassword() {
        return "Qa#" + Integer.toHexString(RANDOM.nextInt()).toUpperCase() + "x" + RANDOM.nextInt(1000);
    }

    public static String stamp() {
        return LocalDateTime.now(BOGOTA).format(STAMP) + SEQUENCE.incrementAndGet() + RANDOM.nextInt(100);
    }

    public static LocalDate today() {
        return LocalDate.now(BOGOTA);
    }

    public static LocalDate tomorrow() {
        return today().plusDays(1);
    }
}
