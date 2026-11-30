package co.edu.udea.certificacion.reservas.interactions;

import co.edu.udea.certificacion.reservas.models.User;
import co.edu.udea.certificacion.reservas.utils.Wait;
import net.serenitybdd.annotations.Step;
import net.serenitybdd.screenplay.Actor;
import net.serenitybdd.screenplay.Interaction;
import net.serenitybdd.screenplay.Tasks;
import net.serenitybdd.screenplay.actions.Click;
import net.serenitybdd.screenplay.actions.Enter;

import static co.edu.udea.certificacion.reservas.userinterfaces.AuthPages.BTN_LOGIN;
import static co.edu.udea.certificacion.reservas.userinterfaces.AuthPages.TXT_LOGIN_EMAIL;
import static co.edu.udea.certificacion.reservas.userinterfaces.AuthPages.TXT_LOGIN_PASSWORD;

public class Authenticate implements Interaction {

    private final User user;
    private final String email;

    public Authenticate(User user) {
        this.user = user;
        this.email = user.getEmail();
    }

    @Override
    @Step("{0} authenticates with the email #email")
    public <T extends Actor> void performAs(T actor) {
        actor.attemptsTo(
                Enter.theValue(user.getEmail()).into(TXT_LOGIN_EMAIL),
                EnterSecretly.theValue(user.getPassword()).into(TXT_LOGIN_PASSWORD),
                Click.on(BTN_LOGIN));
        Wait.aLittleBitTime();
    }

    public static Authenticate withTheCredentialsOf(User user) {
        return Tasks.instrumented(Authenticate.class, user);
    }
}
