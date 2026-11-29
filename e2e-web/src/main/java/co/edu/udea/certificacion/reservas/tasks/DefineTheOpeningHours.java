package co.edu.udea.certificacion.reservas.tasks;

import co.edu.udea.certificacion.reservas.interactions.SetTheValue;
import co.edu.udea.certificacion.reservas.utils.Wait;
import net.serenitybdd.annotations.Step;
import net.serenitybdd.screenplay.Actor;
import net.serenitybdd.screenplay.Task;
import net.serenitybdd.screenplay.Tasks;
import net.serenitybdd.screenplay.actions.Click;
import net.serenitybdd.screenplay.waits.WaitUntil;

import java.time.Duration;
import java.util.List;

import static co.edu.udea.certificacion.reservas.userinterfaces.ProviderPages.BTN_ADD_RANGE;
import static co.edu.udea.certificacion.reservas.userinterfaces.ProviderPages.BTN_SAVE_SCHEDULE;
import static co.edu.udea.certificacion.reservas.userinterfaces.ProviderPages.SCHEDULE_SAVED;
import static co.edu.udea.certificacion.reservas.userinterfaces.ProviderPages.TXT_RANGE_END;
import static co.edu.udea.certificacion.reservas.userinterfaces.ProviderPages.TXT_RANGE_START;
import static net.serenitybdd.screenplay.matchers.WebElementStateMatchers.isVisible;

public class DefineTheOpeningHours implements Task {

    private final List<Integer> days;
    private final String opens;
    private final String closes;

    public DefineTheOpeningHours(List<Integer> days, String opens, String closes) {
        this.days = days;
        this.opens = opens;
        this.closes = closes;
    }

    @Override
    @Step("{0} opens the resource from #opens to #closes on the days #days")
    public <T extends Actor> void performAs(T actor) {
        for (Integer day : days) {
            actor.attemptsTo(
                    Click.on(BTN_ADD_RANGE.of(String.valueOf(day))),
                    SetTheValue.of(opens).in(TXT_RANGE_START.of(String.valueOf(day), "0")),
                    SetTheValue.of(closes).in(TXT_RANGE_END.of(String.valueOf(day), "0")));
        }
        actor.attemptsTo(
                Click.on(BTN_SAVE_SCHEDULE),
                WaitUntil.the(SCHEDULE_SAVED, isVisible()).forNoMoreThan(Duration.ofSeconds(10)));
        Wait.aLittleBitTime();
    }

    public static DefineTheOpeningHours on(List<Integer> days, String opens, String closes) {
        return Tasks.instrumented(DefineTheOpeningHours.class, days, opens, closes);
    }
}
