package co.edu.udea.certificacion.reservas.tasks;

import co.edu.udea.certificacion.reservas.interactions.FillTheRegistrationForm;
import co.edu.udea.certificacion.reservas.models.User;
import co.edu.udea.certificacion.reservas.utils.Memory;
import co.edu.udea.certificacion.reservas.utils.Wait;
import net.serenitybdd.annotations.Step;
import net.serenitybdd.screenplay.Actor;
import net.serenitybdd.screenplay.Task;
import net.serenitybdd.screenplay.Tasks;
import net.serenitybdd.screenplay.actions.Click;

import static co.edu.udea.certificacion.reservas.userinterfaces.AuthPages.BTN_REGISTER;

public class RegisterAnAccount implements Task {

    private final User user;
    private final String email;

    public RegisterAnAccount(User user) {
        this.user = user;
        this.email = user.getEmail();
    }

    @Override
    @Step("{0} registers a new account with the email #email")
    public <T extends Actor> void performAs(T actor) {
        actor.remember(Memory.USER, user);
        actor.attemptsTo(
                OpenTheApp.onTheRegistrationPage(),
                FillTheRegistrationForm.with(user),
                Click.on(BTN_REGISTER));
        Wait.aLittleBitTime();
    }

    public static RegisterAnAccount forThe(User user) {
        return Tasks.instrumented(RegisterAnAccount.class, user);
    }
}
