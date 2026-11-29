package co.edu.udea.certificacion.reservas.tasks;

import co.edu.udea.certificacion.reservas.questions.TheIdOf;
import co.edu.udea.certificacion.reservas.utils.Wait;
import net.serenitybdd.annotations.Step;
import net.serenitybdd.screenplay.Actor;
import net.serenitybdd.screenplay.Task;
import net.serenitybdd.screenplay.Tasks;
import net.serenitybdd.screenplay.actions.Click;
import net.serenitybdd.screenplay.actions.Enter;
import net.serenitybdd.screenplay.waits.WaitUntil;

import java.time.Duration;

import static co.edu.udea.certificacion.reservas.userinterfaces.AppShell.SUCCESS_MESSAGE;
import static co.edu.udea.certificacion.reservas.userinterfaces.ProviderPages.BTN_NEW_SERVICE;
import static co.edu.udea.certificacion.reservas.userinterfaces.ProviderPages.BTN_SAVE_ASSIGNMENT;
import static co.edu.udea.certificacion.reservas.userinterfaces.ProviderPages.BTN_SAVE_SERVICE;
import static co.edu.udea.certificacion.reservas.userinterfaces.ProviderPages.BTN_SERVICE_RESOURCES;
import static co.edu.udea.certificacion.reservas.userinterfaces.ProviderPages.CHK_RESOURCES;
import static co.edu.udea.certificacion.reservas.userinterfaces.ProviderPages.SERVICE_ROWS;
import static co.edu.udea.certificacion.reservas.userinterfaces.ProviderPages.TXT_SERVICE_DURATION;
import static co.edu.udea.certificacion.reservas.userinterfaces.ProviderPages.TXT_SERVICE_NAME;
import static co.edu.udea.certificacion.reservas.userinterfaces.ProviderPages.TXT_SERVICE_PRICE;
import static net.serenitybdd.screenplay.matchers.WebElementStateMatchers.isVisible;
import static net.serenitybdd.screenplay.matchers.WebElementStateMatchers.isNotVisible;

// sin un recurso asignado el servicio no tiene horarios: crear y asignar es una sola accion de negocio
public class CreateAService implements Task {

    private final String name;
    private final int minutes;
    private final long price;

    public CreateAService(String name, int minutes, long price) {
        this.name = name;
        this.minutes = minutes;
        this.price = price;
    }

    @Override
    @Step("{0} creates the service #name of #minutes minutes and assigns it its resource")
    public <T extends Actor> void performAs(T actor) {
        actor.attemptsTo(
                GoTo.theServices(),
                Click.on(BTN_NEW_SERVICE),
                Enter.theValue(name).into(TXT_SERVICE_NAME),
                Enter.theValue(String.valueOf(minutes)).into(TXT_SERVICE_DURATION),
                Enter.theValue(String.valueOf(price)).into(TXT_SERVICE_PRICE),
                Click.on(BTN_SAVE_SERVICE),
                WaitUntil.the(SUCCESS_MESSAGE, isVisible()).forNoMoreThan(Duration.ofSeconds(10)));
        String serviceId = TheIdOf.theRowIn(SERVICE_ROWS, "app-service-card-", name).answeredBy(actor);
        actor.attemptsTo(
                Click.on(BTN_SERVICE_RESOURCES.of(serviceId)),
                WaitUntil.the(CHK_RESOURCES, isVisible()).forNoMoreThan(Duration.ofSeconds(10)),
                Click.on(CHK_RESOURCES),
                Click.on(BTN_SAVE_ASSIGNMENT),
                WaitUntil.the(BTN_SAVE_ASSIGNMENT, isNotVisible()).forNoMoreThan(Duration.ofSeconds(10)));
        Wait.aLittleBitTime();
    }

    public static CreateAService called(String name, int minutes, long price) {
        return Tasks.instrumented(CreateAService.class, name, minutes, price);
    }
}
