package co.edu.udea.certificacion.reservas.interactions;

import net.serenitybdd.annotations.Step;
import net.serenitybdd.screenplay.Actor;
import net.serenitybdd.screenplay.Interaction;
import net.serenitybdd.screenplay.Tasks;
import net.serenitybdd.screenplay.abilities.BrowseTheWeb;
import net.serenitybdd.screenplay.targets.Target;

// los input date y time cambian su formato segun el idioma del navegador y sendKeys falla;
// se usa el setter nativo y el evento input para que React vea el cambio
public class SetTheValue implements Interaction {

    private static final String SCRIPT = "const input = arguments[0];"
            + "const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;"
            + "setter.call(input, arguments[1]);"
            + "input.dispatchEvent(new Event('input', { bubbles: true }));"
            + "input.dispatchEvent(new Event('change', { bubbles: true }));";

    private final String value;
    private final Target target;

    public SetTheValue(String value, Target target) {
        this.value = value;
        this.target = target;
    }

    @Override
    @Step("{0} sets #value in the #target")
    public <T extends Actor> void performAs(T actor) {
        BrowseTheWeb.as(actor).evaluateJavascript(SCRIPT, target.resolveFor(actor), value);
    }

    public static Builder of(String value) {
        return new Builder(value);
    }

    public static class Builder {
        private final String value;

        private Builder(String value) {
            this.value = value;
        }

        public SetTheValue in(Target target) {
            return Tasks.instrumented(SetTheValue.class, value, target);
        }
    }
}
