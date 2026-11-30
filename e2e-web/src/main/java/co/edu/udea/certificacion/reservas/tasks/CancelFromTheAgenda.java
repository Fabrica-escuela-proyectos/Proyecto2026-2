package co.edu.udea.certificacion.reservas.tasks;

import co.edu.udea.certificacion.reservas.questions.TheIdOf;
import co.edu.udea.certificacion.reservas.utils.Memory;
import co.edu.udea.certificacion.reservas.utils.Wait;
import net.serenitybdd.annotations.Step;
import net.serenitybdd.screenplay.Actor;
import net.serenitybdd.screenplay.Performable;
import net.serenitybdd.screenplay.Task;
import net.serenitybdd.screenplay.Tasks;
import net.serenitybdd.screenplay.actions.Click;
import net.serenitybdd.screenplay.actions.Enter;
import net.serenitybdd.screenplay.waits.WaitUntil;

import java.time.Duration;

import static co.edu.udea.certificacion.reservas.userinterfaces.AppShell.BTN_CONFIRM;
import static co.edu.udea.certificacion.reservas.userinterfaces.AppShell.SUCCESS_MESSAGE;
import static co.edu.udea.certificacion.reservas.userinterfaces.ProviderPages.AGENDA_ROWS;
import static co.edu.udea.certificacion.reservas.userinterfaces.ProviderPages.BTN_AGENDA_CANCEL;
import static co.edu.udea.certificacion.reservas.userinterfaces.ProviderPages.TXT_CANCEL_REASON;
import static net.serenitybdd.screenplay.matchers.WebElementStateMatchers.isVisible;

public class CancelFromTheAgenda implements Task {

    private final String bookingId;
    private final String reason;

    public CancelFromTheAgenda(String bookingId, String reason) {
        this.bookingId = bookingId;
        this.reason = reason;
    }

    @Override
    @Step("{0} cancels a booking of the agenda giving the reason #reason")
    public <T extends Actor> void performAs(T actor) {
        actor.attemptsTo(
                Click.on(BTN_AGENDA_CANCEL.of(bookingId)),
                Enter.theValue(reason).into(TXT_CANCEL_REASON),
                Click.on(BTN_CONFIRM),
                WaitUntil.the(SUCCESS_MESSAGE, isVisible()).forNoMoreThan(Duration.ofSeconds(10)));
        Wait.aLittleBitTime();
    }

    // la reserva se ubica en la agenda por el nombre del cliente y la hora
    public static Performable ofTheClient(String clientName, String startTime, String reason) {
        return Task.where("{0} cancels the booking of " + clientName + " at " + startTime, actor -> {
            actor.attemptsTo(GoTo.theAgenda());
            String id = TheIdOf.theRowIn(AGENDA_ROWS, "app-agenda-row-", clientName, startTime).answeredBy(actor);
            actor.remember(Memory.BOOKING_ID, id);
            actor.attemptsTo(Tasks.instrumented(CancelFromTheAgenda.class, id, reason));
        });
    }
}
