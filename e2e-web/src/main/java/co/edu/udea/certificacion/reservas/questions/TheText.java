package co.edu.udea.certificacion.reservas.questions;

import net.serenitybdd.screenplay.Actor;
import net.serenitybdd.screenplay.Question;
import net.serenitybdd.screenplay.targets.Target;

public class TheText implements Question<String> {

    private final Target target;

    public TheText(Target target) {
        this.target = target;
    }

    @Override
    public String answeredBy(Actor actor) {
        return target.resolveAllFor(actor).isEmpty() ? "" : target.resolveFor(actor).getText().trim();
    }

    @Override
    public String getSubject() {
        return "the text of the " + target.getName();
    }

    public static TheText of(Target target) {
        return new TheText(target);
    }
}
