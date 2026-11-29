package co.edu.udea.certificacion.reservas.exceptions;

// es un error y no una falla: la prueba no pudo armar su punto de partida
public class TestDataNotPreparedError extends RuntimeException {

    public TestDataNotPreparedError(String message) {
        super(message);
    }
}
