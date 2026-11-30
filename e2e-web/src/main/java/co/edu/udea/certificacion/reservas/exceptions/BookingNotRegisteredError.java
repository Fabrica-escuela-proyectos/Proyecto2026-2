package co.edu.udea.certificacion.reservas.exceptions;

public class BookingNotRegisteredError extends AssertionError {

    public static final String MESSAGE = "the booking is not in the history with the expected status";

    public BookingNotRegisteredError(String message, Throwable cause) {
        super(message, cause);
    }
}
