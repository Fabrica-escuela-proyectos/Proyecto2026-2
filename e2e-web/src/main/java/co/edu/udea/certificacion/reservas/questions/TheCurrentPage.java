package co.edu.udea.certificacion.reservas.questions;

import net.serenitybdd.screenplay.Actor;
import net.serenitybdd.screenplay.Question;
import net.serenitybdd.screenplay.abilities.BrowseTheWeb;

import java.net.URI;

public class TheCurrentPage implements Question<String> {

    @Override
    public String answeredBy(Actor actor) {
        return URI.create(BrowseTheWeb.as(actor).getDriver().getCurrentUrl()).getPath();
    }

    @Override
    public String getSubject() {
        return "the page the user ends up on";
    }

    public static TheCurrentPage path() {
        return new TheCurrentPage();
    }
}
