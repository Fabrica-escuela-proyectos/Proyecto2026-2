package co.edu.udea.certificacion.reservas.questions;

import net.serenitybdd.core.pages.WebElementFacade;
import net.serenitybdd.screenplay.Actor;
import net.serenitybdd.screenplay.Question;
import net.serenitybdd.screenplay.targets.Target;

import java.util.Arrays;

// lo creado por la pantalla no expone su id en ningun texto: se lee del id de la fila (app-...-{id}) que contiene
// todos los textos buscados
public class TheIdOf implements Question<String> {

    private final Target rows;
    private final String prefix;
    private final String[] texts;

    public TheIdOf(Target rows, String prefix, String[] texts) {
        this.rows = rows;
        this.prefix = prefix;
        this.texts = texts;
    }

    @Override
    public String answeredBy(Actor actor) {
        for (WebElementFacade row : rows.resolveAllFor(actor)) {
            String text = row.getText();
            if (Arrays.stream(texts).allMatch(text::contains)) {
                return row.getAttribute("id").substring(prefix.length());
            }
        }
        return "";
    }

    @Override
    public String getSubject() {
        return "the id of the row with " + String.join(", ", texts);
    }

    public static TheIdOf theRowIn(Target rows, String prefix, String... texts) {
        return new TheIdOf(rows, prefix, texts);
    }
}
