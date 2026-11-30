package co.edu.udea.certificacion.reservas.tasks;

import co.edu.udea.certificacion.reservas.utils.Wait;
import net.serenitybdd.annotations.Step;
import net.serenitybdd.screenplay.Actor;
import net.serenitybdd.screenplay.Task;
import net.serenitybdd.screenplay.Tasks;
import net.serenitybdd.screenplay.actions.Click;

import static co.edu.udea.certificacion.reservas.userinterfaces.AppShell.NAV_ITEM;

public class GoTo implements Task {

    private final String section;

    public GoTo(String section) {
        this.section = section;
    }

    @Override
    @Step("{0} goes to the #section section")
    public <T extends Actor> void performAs(T actor) {
        actor.attemptsTo(Click.on(NAV_ITEM.of(section)));
        Wait.aLittleBitTime();
    }

    public static GoTo theCatalog() {
        return Tasks.instrumented(GoTo.class, "catalog");
    }

    public static GoTo myBookings() {
        return Tasks.instrumented(GoTo.class, "bookings");
    }

    public static GoTo theResources() {
        return Tasks.instrumented(GoTo.class, "resources");
    }

    public static GoTo theReports() {
        return Tasks.instrumented(GoTo.class, "reports");
    }

    public static GoTo theServices() {
        return Tasks.instrumented(GoTo.class, "services");
    }

    public static GoTo theAgenda() {
        return Tasks.instrumented(GoTo.class, "agenda");
    }

    public static GoTo theUsers() {
        return Tasks.instrumented(GoTo.class, "users");
    }
}
