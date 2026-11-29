package co.edu.udea.certificacion.reservas.interactions;

import net.serenitybdd.annotations.Step;
import net.serenitybdd.screenplay.Actor;
import net.serenitybdd.screenplay.Interaction;
import net.serenitybdd.screenplay.Tasks;
import net.serenitybdd.screenplay.actions.Click;
import net.serenitybdd.screenplay.waits.WaitUntil;

import java.time.Duration;

import static co.edu.udea.certificacion.reservas.userinterfaces.BookingPages.BTN_CATALOG_NEXT;
import static co.edu.udea.certificacion.reservas.userinterfaces.BookingPages.BUSINESS_CARD;
import static co.edu.udea.certificacion.reservas.userinterfaces.BookingPages.BUSINESS_LIST;
import static net.serenitybdd.screenplay.matchers.WebElementStateMatchers.isVisible;

// el catalogo se ordena por nombre y trae 12 negocios por pagina: se pasa de pagina como lo haria una persona
public class LookForTheBusiness implements Interaction {

    private static final int MAX_PAGES = 50;
    private final String businessId;

    public LookForTheBusiness(String businessId) {
        this.businessId = businessId;
    }

    @Override
    @Step("{0} looks for the business in the catalog")
    public <T extends Actor> void performAs(T actor) {
        actor.attemptsTo(WaitUntil.the(BUSINESS_LIST, isVisible()).forNoMoreThan(Duration.ofSeconds(10)));
        for (int page = 0; page < MAX_PAGES; page++) {
            if (!BUSINESS_CARD.of(businessId).resolveAllFor(actor).isEmpty()) {
                actor.attemptsTo(Click.on(BUSINESS_CARD.of(businessId)));
                return;
            }
            if (BTN_CATALOG_NEXT.resolveAllFor(actor).isEmpty() || !BTN_CATALOG_NEXT.resolveFor(actor).isEnabled()) {
                return;
            }
            String firstCard = BUSINESS_LIST.resolveFor(actor).getText();
            actor.attemptsTo(Click.on(BTN_CATALOG_NEXT));
            actor.attemptsTo(WaitUntil.the(BUSINESS_LIST, isVisible()).forNoMoreThan(Duration.ofSeconds(10)));
            waitUntilThePageChanges(actor, firstCard);
        }
    }

    private static void waitUntilThePageChanges(Actor actor, String previous) {
        long limit = System.currentTimeMillis() + 5000;
        while (System.currentTimeMillis() < limit && previous.equals(BUSINESS_LIST.resolveFor(actor).getText())) {
            Thread.onSpinWait();
        }
    }

    public static LookForTheBusiness withId(String businessId) {
        return Tasks.instrumented(LookForTheBusiness.class, businessId);
    }
}
