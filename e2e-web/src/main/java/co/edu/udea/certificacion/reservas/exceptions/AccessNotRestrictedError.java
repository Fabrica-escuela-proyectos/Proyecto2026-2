package co.edu.udea.certificacion.reservas.exceptions;

public class AccessNotRestrictedError extends AssertionError {

    public static final String MESSAGE = "the user reached a section that does not belong to their role";

    public AccessNotRestrictedError(String message, Throwable cause) {
        super(message, cause);
    }
}
