package co.edu.udea.certificacion.reservas.interactions;

import co.edu.udea.certificacion.reservas.models.User;
import co.edu.udea.certificacion.reservas.utils.Wait;
import net.serenitybdd.annotations.Step;
import net.serenitybdd.screenplay.Actor;
import net.serenitybdd.screenplay.Interaction;
import net.serenitybdd.screenplay.Tasks;
import net.serenitybdd.screenplay.actions.Click;
import net.serenitybdd.screenplay.actions.Enter;

import static co.edu.udea.certificacion.reservas.userinterfaces.AuthPages.TAB_CLIENT;
import static co.edu.udea.certificacion.reservas.userinterfaces.AuthPages.TAB_PROVIDER;
import static co.edu.udea.certificacion.reservas.userinterfaces.AuthPages.TXT_REGISTER_BUSINESS;
import static co.edu.udea.certificacion.reservas.userinterfaces.AuthPages.TXT_REGISTER_CELLPHONE;
import static co.edu.udea.certificacion.reservas.userinterfaces.AuthPages.TXT_REGISTER_EMAIL;
import static co.edu.udea.certificacion.reservas.userinterfaces.AuthPages.TXT_REGISTER_NAME;
import static co.edu.udea.certificacion.reservas.userinterfaces.AuthPages.TXT_REGISTER_PASSWORD;

public class FillTheRegistrationForm implements Interaction {

    private final User user;

    public FillTheRegistrationForm(User user) {
        this.user = user;
    }

    @Override
    @Step("{0} fills the registration form")
    public <T extends Actor> void performAs(T actor) {
        // el campo del negocio solo aparece con la pestana de proveedor, por eso va primero
        actor.attemptsTo(
                Click.on(user.isProvider() ? TAB_PROVIDER : TAB_CLIENT),
                Enter.theValue(user.getFullName()).into(TXT_REGISTER_NAME),
                Enter.theValue(user.getEmail()).into(TXT_REGISTER_EMAIL),
                Enter.theValue(user.getCellphone()).into(TXT_REGISTER_CELLPHONE),
                EnterSecretly.theValue(user.getPassword()).into(TXT_REGISTER_PASSWORD));
        if (user.isProvider()) {
            actor.attemptsTo(Enter.theValue(user.getBusinessName()).into(TXT_REGISTER_BUSINESS));
        }
        Wait.aLittleBitTime();
    }

    public static FillTheRegistrationForm with(User user) {
        return Tasks.instrumented(FillTheRegistrationForm.class, user);
    }
}
