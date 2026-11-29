package co.edu.udea.certificacion.reservas.tasks;

import co.edu.udea.certificacion.reservas.interactions.SetTheValue;
import co.edu.udea.certificacion.reservas.models.BookableService;
import co.edu.udea.certificacion.reservas.utils.Memory;
import co.edu.udea.certificacion.reservas.utils.Wait;
import net.serenitybdd.annotations.Step;
import net.serenitybdd.screenplay.Actor;
import net.serenitybdd.screenplay.Task;
import net.serenitybdd.screenplay.Tasks;
import net.serenitybdd.screenplay.actions.Click;

import java.time.LocalDate;

import static co.edu.udea.certificacion.reservas.userinterfaces.BookingPages.BTN_SELECT_SERVICE;
import static co.edu.udea.certificacion.reservas.userinterfaces.BookingPages.TXT_BOOKING_DATE;

public class CheckTheAvailability implements Task {

    private final BookableService service;
    private final LocalDate date;

    public CheckTheAvailability(BookableService service, LocalDate date) {
        this.service = service;
        this.date = date;
    }

    @Override
    @Step("{0} checks the free time slots of #service on #date")
    public <T extends Actor> void performAs(T actor) {
        actor.remember(Memory.BOOKING_DATE, date);
        actor.attemptsTo(
                Click.on(BTN_SELECT_SERVICE.of(service.getServiceId())),
                SetTheValue.of(date.toString()).in(TXT_BOOKING_DATE));
        Wait.aLittleBitTime();
    }

    public static CheckTheAvailability of(BookableService service, LocalDate date) {
        return Tasks.instrumented(CheckTheAvailability.class, service, date);
    }
}
