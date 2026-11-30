package co.edu.udea.certificacion.reservas.utils;

// pausa solo para la sustentacion: por defecto es 0 y se sube con -Ddemo.delay.ms=2500
public final class Wait {

    private Wait() {
    }

    public static void aLittleBitTime() {
        long millis = Long.getLong("demo.delay.ms", 0L);
        if (millis <= 0) {
            return;
        }
        try {
            Thread.sleep(millis);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}
