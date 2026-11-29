package co.edu.udea.certificacion.reservas.questions;

import net.serenitybdd.screenplay.Actor;
import net.serenitybdd.screenplay.Question;
import net.serenitybdd.screenplay.targets.Target;

import java.util.List;

public class TheListedStatuses implements Question<List<String>> {

    private static final Target STATUSES = Target.the("booking statuses").locatedBy("#app-booking-history [data-status]");

    @Override
    public List<String> answeredBy(Actor actor) {
        return STATUSES.resolveAllFor(actor).stream().map(status -> status.getAttribute("data-status")).toList();
    }

    @Override
    public String getSubject() {
        return "the status of every booking listed";
    }

    public static TheListedStatuses inTheHistory() {
        return new TheListedStatuses();
    }
}
