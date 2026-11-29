package co.edu.udea.certificacion.reservas.utils;

import co.edu.udea.certificacion.reservas.models.BookableService;

// lo que comparten actores distintos en un escenario (el servicio de Laura que reserva Carlos);
// leerlo de la memoria de otro actor con theActorCalled cambiaria el foco del escenario
public final class ScenarioContext {

    private static final ThreadLocal<BookableService> SERVICE = new ThreadLocal<>();

    private ScenarioContext() {
    }

    public static void reset() {
        SERVICE.remove();
    }

    public static void offered(BookableService service) {
        SERVICE.set(service);
    }

    public static BookableService service() {
        return SERVICE.get();
    }
}
