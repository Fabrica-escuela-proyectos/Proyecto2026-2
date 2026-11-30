package co.edu.udea.certificacion.reservas.tasks;

import co.edu.udea.certificacion.reservas.utils.Memory;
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
import static co.edu.udea.certificacion.reservas.userinterfaces.BookingPages.AVAILABLE_SLOT;
import static co.edu.udea.certificacion.reservas.userinterfaces.BookingPages.BTN_BOOK;
import static net.serenitybdd.screenplay.matchers.WebElementStateMatchers.isVisible;

public class BookTheSlot implements Task {

    private final String startTime;

    public BookTheSlot(String startTime) {
        this.startTime = startTime;
    }

    @Override
    @Step("{0} books the slot at #startTime")
    public <T extends Actor> void performAs(T actor) {
        actor.remember(Memory.BOOKING_TIME, startTime);
        actor.attemptsTo(
                Click.on(AVAILABLE_SLOT.of(startTime.replace(":", ""))),
                Click.on(BTN_BOOK),
                Click.on(BTN_CONFIRM),
                WaitUntil.the(SUCCESS_MESSAGE, isVisible()).forNoMoreThan(Duration.ofSeconds(10)));
        Wait.aLittleBitTime();
    }

    public static BookTheSlot at(String startTime) {
        return Tasks.instrumented(BookTheSlot.class, startTime);
    }
}
