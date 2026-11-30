package co.edu.udea.certificacion.reservas.exceptions;

public class SlotStillOfferedError extends AssertionError {

    public static final String MESSAGE = "a time slot that is already booked is still offered as available";

    public SlotStillOfferedError(String message, Throwable cause) {
        super(message, cause);
    }
}
