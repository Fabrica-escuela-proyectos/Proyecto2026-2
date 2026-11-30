package co.edu.udea.certificacion.reservas.tasks;

import co.edu.udea.certificacion.reservas.utils.Memory;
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
import static co.edu.udea.certificacion.reservas.userinterfaces.ProviderPages.BTN_NEW_RESOURCE;
import static co.edu.udea.certificacion.reservas.userinterfaces.ProviderPages.BTN_SAVE_RESOURCE;
import static co.edu.udea.certificacion.reservas.userinterfaces.ProviderPages.SCHEDULE;
import static co.edu.udea.certificacion.reservas.userinterfaces.ProviderPages.TXT_RESOURCE_NAME;
import static net.serenitybdd.screenplay.matchers.WebElementStateMatchers.isVisible;

public class CreateAResource implements Task {

    private final String name;

    public CreateAResource(String name) {
        this.name = name;
    }

    @Override
    @Step("{0} registers the resource #name")
    public <T extends Actor> void performAs(T actor) {
        actor.remember(Memory.RESOURCE_NAME, name);
        actor.attemptsTo(
                GoTo.theResources(),
                Click.on(BTN_NEW_RESOURCE),
                Enter.theValue(name).into(TXT_RESOURCE_NAME),
                Click.on(BTN_SAVE_RESOURCE),
                WaitUntil.the(SUCCESS_MESSAGE, isVisible()).forNoMoreThan(Duration.ofSeconds(10)),
                WaitUntil.the(SCHEDULE, isVisible()).forNoMoreThan(Duration.ofSeconds(10)));
        Wait.aLittleBitTime();
    }

    public static CreateAResource called(String name) {
        return Tasks.instrumented(CreateAResource.class, name);
    }
}
