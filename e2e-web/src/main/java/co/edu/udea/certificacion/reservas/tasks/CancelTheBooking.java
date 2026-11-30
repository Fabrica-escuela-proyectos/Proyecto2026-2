package co.edu.udea.certificacion.reservas.tasks;

import co.edu.udea.certificacion.reservas.utils.Wait;
import net.serenitybdd.annotations.Step;
import net.serenitybdd.screenplay.Actor;
import net.serenitybdd.screenplay.Task;
import net.serenitybdd.screenplay.Tasks;
import net.serenitybdd.screenplay.actions.Click;
import net.serenitybdd.screenplay.waits.WaitUntil;

import java.time.Duration;

import static co.edu.udea.certificacion.reservas.userinterfaces.AppShell.BTN_CONFIRM;
import static co.edu.udea.certificacion.reservas.userinterfaces.AppShell.SUCCESS_MESSAGE;
import static co.edu.udea.certificacion.reservas.userinterfaces.BookingPages.BTN_CANCEL_BOOKING;
import static net.serenitybdd.screenplay.matchers.WebElementStateMatchers.isVisible;

public class CancelTheBooking implements Task {

    private final String bookingId;

    public CancelTheBooking(String bookingId) {
        this.bookingId = bookingId;
    }

    @Override
    @Step("{0} cancels a booking from the history")
    public <T extends Actor> void performAs(T actor) {
        actor.attemptsTo(
                GoTo.myBookings(),
                Click.on(BTN_CANCEL_BOOKING.of(bookingId)),
                Click.on(BTN_CONFIRM),
                WaitUntil.the(SUCCESS_MESSAGE, isVisible()).forNoMoreThan(Duration.ofSeconds(10)));
        Wait.aLittleBitTime();
    }

    public static CancelTheBooking withId(String bookingId) {
        return Tasks.instrumented(CancelTheBooking.class, bookingId);
    }
}
