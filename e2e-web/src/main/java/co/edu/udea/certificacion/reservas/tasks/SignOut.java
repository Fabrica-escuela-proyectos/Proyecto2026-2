package co.edu.udea.certificacion.reservas.tasks;

import co.edu.udea.certificacion.reservas.utils.Wait;
import net.serenitybdd.annotations.Step;
import net.serenitybdd.screenplay.Actor;
import net.serenitybdd.screenplay.Task;
import net.serenitybdd.screenplay.Tasks;
import net.serenitybdd.screenplay.actions.Click;
import net.serenitybdd.screenplay.waits.WaitUntil;

import java.time.Duration;

import static co.edu.udea.certificacion.reservas.userinterfaces.AppShell.BTN_LOGOUT;
import static co.edu.udea.certificacion.reservas.userinterfaces.AuthPages.LOGIN_FORM;
import static net.serenitybdd.screenplay.matchers.WebElementStateMatchers.isVisible;

public class SignOut implements Task {

    @Override
    @Step("{0} signs out")
    public <T extends Actor> void performAs(T actor) {
        actor.attemptsTo(
                Click.on(BTN_LOGOUT),
                WaitUntil.the(LOGIN_FORM, isVisible()).forNoMoreThan(Duration.ofSeconds(10)));
        Wait.aLittleBitTime();
    }

    public static SignOut now() {
        return Tasks.instrumented(SignOut.class);
    }
}
