package co.edu.udea.certificacion.reservas.questions;

import net.serenitybdd.screenplay.Actor;
import net.serenitybdd.screenplay.Question;

import static co.edu.udea.certificacion.reservas.userinterfaces.ProviderPages.TXT_RANGE_END;
import static co.edu.udea.certificacion.reservas.userinterfaces.ProviderPages.TXT_RANGE_START;

// lee el horario que la pantalla carga desde el backend, no lo que el actor escribio
public class TheOpeningHours implements Question<String> {

    private final int day;

    public TheOpeningHours(int day) {
        this.day = day;
    }

    @Override
    public String answeredBy(Actor actor) {
        if (TXT_RANGE_START.of(String.valueOf(day), "0").resolveAllFor(actor).isEmpty()) {
            return "closed";
        }
        String start = TXT_RANGE_START.of(String.valueOf(day), "0").resolveFor(actor).getValue();
        String end = TXT_RANGE_END.of(String.valueOf(day), "0").resolveFor(actor).getValue();
        return start + "-" + end;
    }

    @Override
    public String getSubject() {
        return "the opening hours of day " + day;
    }

    public static TheOpeningHours ofDay(int day) {
        return new TheOpeningHours(day);
    }
}
