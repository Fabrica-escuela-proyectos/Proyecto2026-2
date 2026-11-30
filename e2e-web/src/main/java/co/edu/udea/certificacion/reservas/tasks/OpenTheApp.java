package co.edu.udea.certificacion.reservas.tasks;

import co.edu.udea.certificacion.reservas.utils.AppConfig;
import co.edu.udea.certificacion.reservas.utils.Wait;
import net.serenitybdd.annotations.Step;
import net.serenitybdd.screenplay.Actor;
import net.serenitybdd.screenplay.Task;
import net.serenitybdd.screenplay.Tasks;
import net.serenitybdd.screenplay.actions.Open;

public class OpenTheApp implements Task {

    private final String path;

    public OpenTheApp(String path) {
        this.path = path;
    }

    @Override
    @Step("{0} opens the app at #path")
    public <T extends Actor> void performAs(T actor) {
        actor.attemptsTo(Open.url(AppConfig.appUrl() + path));
        Wait.aLittleBitTime();
    }

    public static OpenTheApp onTheLoginPage() {
        return at("/login");
    }

    public static OpenTheApp onTheRegistrationPage() {
        return at("/register");
    }

    // un enlace guardado o escrito a mano: sirve para probar que la ruta respeta el rol
    public static OpenTheApp at(String path) {
        return Tasks.instrumented(OpenTheApp.class, path);
    }
}
