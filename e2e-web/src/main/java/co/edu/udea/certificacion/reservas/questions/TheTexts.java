package co.edu.udea.certificacion.reservas.questions;

import net.serenitybdd.screenplay.Actor;
import net.serenitybdd.screenplay.Question;
import net.serenitybdd.screenplay.targets.Target;
import org.openqa.selenium.WebElement;

import java.util.List;

public class TheTexts implements Question<List<String>> {

    private final Target target;

    public TheTexts(Target target) {
        this.target = target;
    }

    @Override
    public List<String> answeredBy(Actor actor) {
        return target.resolveAllFor(actor).stream().map(WebElement::getText).map(String::trim).toList();
    }

    @Override
    public String getSubject() {
        return "the " + target.getName();
    }

    public static TheTexts of(Target target) {
        return new TheTexts(target);
    }
}
