package co.edu.udea.certificacion.reservas.questions;

import net.serenitybdd.screenplay.Actor;
import net.serenitybdd.screenplay.Question;

import static co.edu.udea.certificacion.reservas.userinterfaces.BookingPages.BOOKING_STATUS;

// el estado sale del atributo data-status de la etiqueta, que no cambia si se traduce el texto
public class TheBooking implements Question<String> {

    private final String bookingId;

    public TheBooking(String bookingId) {
        this.bookingId = bookingId;
    }

    @Override
    public String answeredBy(Actor actor) {
        if (BOOKING_STATUS.of(bookingId).resolveAllFor(actor).isEmpty()) {
            return "not in the history";
        }
        return BOOKING_STATUS.of(bookingId).resolveFor(actor).getAttribute("data-status");
    }

    @Override
    public String getSubject() {
        return "the status of the booking in the history";
    }

    public static TheBooking statusOf(String bookingId) {
        return new TheBooking(bookingId);
    }
}
