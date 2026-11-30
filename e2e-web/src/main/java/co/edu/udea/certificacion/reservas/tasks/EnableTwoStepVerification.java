package co.edu.udea.certificacion.reservas.tasks;

import co.edu.udea.certificacion.reservas.utils.Memory;
import co.edu.udea.certificacion.reservas.utils.Totp;
import co.edu.udea.certificacion.reservas.utils.Wait;
import net.serenitybdd.annotations.Step;
import net.serenitybdd.screenplay.Actor;
import net.serenitybdd.screenplay.Task;
import net.serenitybdd.screenplay.Tasks;
import net.serenitybdd.screenplay.actions.Click;
import net.serenitybdd.screenplay.actions.Enter;
import net.serenitybdd.screenplay.waits.WaitUntil;

import java.time.Duration;

import static co.edu.udea.certificacion.reservas.userinterfaces.AdminPages.BTN_MFA_ACTIVATE;
import static co.edu.udea.certificacion.reservas.userinterfaces.AdminPages.LBL_MFA_SECRET;
import static co.edu.udea.certificacion.reservas.userinterfaces.AdminPages.TXT_MFA_CODE;
import static co.edu.udea.certificacion.reservas.userinterfaces.AuthPages.LOGIN_FORM;
import static net.serenitybdd.screenplay.matchers.WebElementStateMatchers.isVisible;

// el actor hace lo que haria con su app autenticadora: toma la clave que muestra la pantalla y escribe el codigo
public class EnableTwoStepVerification implements Task {

    @Override
    @Step("{0} enables two-step verification with an authenticator app")
    public <T extends Actor> void performAs(T actor) {
        actor.attemptsTo(WaitUntil.the(LBL_MFA_SECRET, isVisible()).forNoMoreThan(Duration.ofSeconds(10)));
        String secret = LBL_MFA_SECRET.resolveFor(actor).getText().trim();
        actor.remember(Memory.MFA_SECRET, secret);
        actor.attemptsTo(
                Enter.theValue(Totp.aFreshCodeFor(secret)).into(TXT_MFA_CODE),
                Click.on(BTN_MFA_ACTIVATE),
                WaitUntil.the(LOGIN_FORM, isVisible()).forNoMoreThan(Duration.ofSeconds(10)));
        Wait.aLittleBitTime();
    }

    public static EnableTwoStepVerification withAnAuthenticatorApp() {
        return Tasks.instrumented(EnableTwoStepVerification.class);
    }
}
