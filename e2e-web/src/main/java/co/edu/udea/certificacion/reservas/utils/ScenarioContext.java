package co.edu.udea.certificacion.reservas.utils;

import co.edu.udea.certificacion.reservas.models.BookableService;

import java.util.HashMap;
import java.util.Map;

// lo que comparten actores distintos en un escenario (el servicio de Laura que reserva Carlos, el id de Carlos que
// busca el administrador); leerlo de la memoria de otro actor con theActorCalled cambiaria el foco del escenario
public final class ScenarioContext {

    private static final ThreadLocal<BookableService> SERVICE = new ThreadLocal<>();
    private static final ThreadLocal<Map<String, String>> VALUES = ThreadLocal.withInitial(HashMap::new);

    private ScenarioContext() {
    }

    public static void reset() {
        SERVICE.remove();
        VALUES.remove();
    }

    public static void offered(BookableService service) {
        SERVICE.set(service);
    }

    public static BookableService service() {
        return SERVICE.get();
    }

    public static void remember(String key, String value) {
        VALUES.get().put(key, value);
    }

    public static String recall(String key) {
        return VALUES.get().get(key);
    }
}
