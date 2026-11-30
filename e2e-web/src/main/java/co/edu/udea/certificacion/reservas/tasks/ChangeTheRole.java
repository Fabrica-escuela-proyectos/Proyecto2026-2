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
import net.serenitybdd.screenplay.actions.SelectFromOptions;
import net.serenitybdd.screenplay.waits.WaitUntil;

import java.time.Duration;

import static co.edu.udea.certificacion.reservas.userinterfaces.AdminPages.BTN_CHANGE_ROLE;
import static co.edu.udea.certificacion.reservas.userinterfaces.AdminPages.BTN_SEARCH_USER;
import static co.edu.udea.certificacion.reservas.userinterfaces.AdminPages.SEL_NEW_ROLE;
import static co.edu.udea.certificacion.reservas.userinterfaces.AdminPages.TXT_CONFIRM_MFA_CODE;
import static co.edu.udea.certificacion.reservas.userinterfaces.AdminPages.TXT_USER_ID;
import static co.edu.udea.certificacion.reservas.userinterfaces.AppShell.BTN_CONFIRM;
import static co.edu.udea.certificacion.reservas.userinterfaces.AppShell.SUCCESS_MESSAGE;
import static net.serenitybdd.screenplay.matchers.WebElementStateMatchers.isVisible;

// cambiar un rol es una operacion sensible: el backend pide un codigo de verificacion vigente en cada una
public class ChangeTheRole implements Task {

    private final String userId;
    private final String role;

    public ChangeTheRole(String userId, String role) {
        this.userId = userId;
        this.role = role;
    }

    @Override
    @Step("{0} changes the role of a user to #role")
    public <T extends Actor> void performAs(T actor) {
        String secret = actor.recall(Memory.MFA_SECRET);
        actor.attemptsTo(
                GoTo.theUsers(),
                Enter.theValue(userId).into(TXT_USER_ID),
                Click.on(BTN_SEARCH_USER),
                WaitUntil.the(SEL_NEW_ROLE, isVisible()).forNoMoreThan(Duration.ofSeconds(10)),
                SelectFromOptions.byValue(role).from(SEL_NEW_ROLE),
                Click.on(BTN_CHANGE_ROLE),
                Enter.theValue(Totp.aFreshCodeFor(secret)).into(TXT_CONFIRM_MFA_CODE),
                Click.on(BTN_CONFIRM),
                WaitUntil.the(SUCCESS_MESSAGE, isVisible()).forNoMoreThan(Duration.ofSeconds(10)));
        Wait.aLittleBitTime();
    }

    public static ChangeTheRole of(String userId, String role) {
        return Tasks.instrumented(ChangeTheRole.class, userId, role);
    }
}
