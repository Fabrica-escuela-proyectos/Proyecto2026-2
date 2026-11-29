package co.edu.udea.certificacion.reservas.tasks;

import co.edu.udea.certificacion.reservas.interactions.SetTheValue;
import co.edu.udea.certificacion.reservas.utils.Wait;
import net.serenitybdd.annotations.Step;
import net.serenitybdd.screenplay.Actor;
import net.serenitybdd.screenplay.Task;
import net.serenitybdd.screenplay.Tasks;
import net.serenitybdd.screenplay.actions.Click;

import java.time.LocalDate;

import static co.edu.udea.certificacion.reservas.userinterfaces.ProviderPages.BTN_REPORT_APPLY;
import static co.edu.udea.certificacion.reservas.userinterfaces.ProviderPages.TXT_REPORT_FROM;
import static co.edu.udea.certificacion.reservas.userinterfaces.ProviderPages.TXT_REPORT_TO;

public class CheckTheReports implements Task {

    private final LocalDate from;
    private final LocalDate to;

    public CheckTheReports(LocalDate from, LocalDate to) {
        this.from = from;
        this.to = to;
    }

    @Override
    @Step("{0} checks the reports from #from to #to")
    public <T extends Actor> void performAs(T actor) {
        actor.attemptsTo(
                GoTo.theReports(),
                SetTheValue.of(from.toString()).in(TXT_REPORT_FROM),
                SetTheValue.of(to.toString()).in(TXT_REPORT_TO),
                Click.on(BTN_REPORT_APPLY));
        Wait.aLittleBitTime();
    }

    public static CheckTheReports between(LocalDate from, LocalDate to) {
        return Tasks.instrumented(CheckTheReports.class, from, to);
    }
}
