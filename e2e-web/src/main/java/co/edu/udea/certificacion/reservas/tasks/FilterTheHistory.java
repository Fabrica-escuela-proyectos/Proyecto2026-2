package co.edu.udea.certificacion.reservas.tasks;

import co.edu.udea.certificacion.reservas.utils.Wait;
import net.serenitybdd.annotations.Step;
import net.serenitybdd.screenplay.Actor;
import net.serenitybdd.screenplay.Task;
import net.serenitybdd.screenplay.Tasks;
import net.serenitybdd.screenplay.actions.Click;

import java.util.Locale;

import static co.edu.udea.certificacion.reservas.userinterfaces.BookingPages.FILTER;

public class FilterTheHistory implements Task {

    private final String status;

    public FilterTheHistory(String status) {
        this.status = status;
    }

    @Override
    @Step("{0} shows only the #status bookings")
    public <T extends Actor> void performAs(T actor) {
        actor.attemptsTo(GoTo.myBookings(), Click.on(FILTER.of(status.toLowerCase(Locale.ROOT))));
        Wait.aLittleBitTime();
    }

    public static FilterTheHistory by(String status) {
        return Tasks.instrumented(FilterTheHistory.class, status);
    }
}
