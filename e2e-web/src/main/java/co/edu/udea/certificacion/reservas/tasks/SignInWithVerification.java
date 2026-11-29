package co.edu.udea.certificacion.reservas.tasks;

import co.edu.udea.certificacion.reservas.interactions.Authenticate;
import co.edu.udea.certificacion.reservas.models.User;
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

import static co.edu.udea.certificacion.reservas.userinterfaces.AdminPages.TXT_LOGIN_MFA_CODE;
import static co.edu.udea.certificacion.reservas.userinterfaces.AuthPages.BTN_LOGIN;
import static net.serenitybdd.screenplay.matchers.WebElementStateMatchers.isVisible;

public class SignInWithVerification implements Task {

    private final User user;
    private final String email;

    public SignInWithVerification(User user) {
        this.user = user;
        this.email = user.getEmail();
    }

    @Override
    @Step("{0} signs in as #email with a verification code")
    public <T extends Actor> void performAs(T actor) {
        String secret = actor.recall(Memory.MFA_SECRET);
        actor.attemptsTo(
                OpenTheApp.onTheLoginPage(),
                Authenticate.withTheCredentialsOf(user),
                WaitUntil.the(TXT_LOGIN_MFA_CODE, isVisible()).forNoMoreThan(Duration.ofSeconds(10)),
                Enter.theValue(Totp.aFreshCodeFor(secret)).into(TXT_LOGIN_MFA_CODE),
                Click.on(BTN_LOGIN));
        Wait.aLittleBitTime();
    }

    public static SignInWithVerification as(User user) {
        return Tasks.instrumented(SignInWithVerification.class, user);
    }
}
