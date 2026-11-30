package co.edu.udea.certificacion.reservas.tasks;

import co.edu.udea.certificacion.reservas.interactions.Authenticate;
import co.edu.udea.certificacion.reservas.models.User;
import net.serenitybdd.annotations.Step;
import net.serenitybdd.screenplay.Actor;
import net.serenitybdd.screenplay.Task;
import net.serenitybdd.screenplay.Tasks;

public class SignIn implements Task {

    private final User user;
    private final String email;

    public SignIn(User user) {
        this.user = user;
        this.email = user.getEmail();
    }

    @Override
    @Step("{0} signs in as #email")
    public <T extends Actor> void performAs(T actor) {
        actor.attemptsTo(OpenTheApp.onTheLoginPage(), Authenticate.withTheCredentialsOf(user));
    }

    public static SignIn withTheCredentialsOf(User user) {
        return Tasks.instrumented(SignIn.class, user);
    }
}
