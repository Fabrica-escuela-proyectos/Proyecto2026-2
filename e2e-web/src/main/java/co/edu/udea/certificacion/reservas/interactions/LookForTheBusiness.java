package co.edu.udea.certificacion.reservas.interactions;

import net.serenitybdd.annotations.Step;
import net.serenitybdd.core.pages.WebElementFacade;
import net.serenitybdd.screenplay.Actor;
import net.serenitybdd.screenplay.Interaction;
import net.serenitybdd.screenplay.Tasks;
import net.serenitybdd.screenplay.actions.Click;
import net.serenitybdd.screenplay.waits.WaitUntil;

import java.time.Duration;
import java.util.Optional;

import static co.edu.udea.certificacion.reservas.userinterfaces.BookingPages.BTN_CATALOG_NEXT;
import static co.edu.udea.certificacion.reservas.userinterfaces.BookingPages.BUSINESS_CARDS;
import static co.edu.udea.certificacion.reservas.userinterfaces.BookingPages.BUSINESS_LIST;
import static net.serenitybdd.screenplay.matchers.WebElementStateMatchers.isVisible;

// el catalogo se ordena por nombre y trae 12 negocios por pagina: se pasa de pagina como lo haria una persona
public class LookForTheBusiness implements Interaction {

    private static final int MAX_PAGES = 50;
    private final String businessId;
    private final String businessName;

    public LookForTheBusiness(String businessId, String businessName) {
        this.businessId = businessId;
        this.businessName = businessName;
    }

    @Override
    @Step("{0} looks for the business #businessName in the catalog")
    public <T extends Actor> void performAs(T actor) {
        actor.attemptsTo(WaitUntil.the(BUSINESS_LIST, isVisible()).forNoMoreThan(Duration.ofSeconds(10)));
        for (int page = 0; page < MAX_PAGES; page++) {
            Optional<WebElementFacade> card = cardOnThisPage(actor);
            if (card.isPresent()) {
                card.get().click();
                return;
            }
            if (BTN_CATALOG_NEXT.resolveAllFor(actor).isEmpty() || !BTN_CATALOG_NEXT.resolveFor(actor).isEnabled()) {
                return;
            }
            String previous = BUSINESS_LIST.resolveFor(actor).getText();
            actor.attemptsTo(Click.on(BTN_CATALOG_NEXT));
            waitUntilThePageChanges(actor, previous);
        }
    }

    // con id se compara el id del elemento; sin id (negocio creado por la pantalla) se compara el nombre visible
    private Optional<WebElementFacade> cardOnThisPage(Actor actor) {
        return BUSINESS_CARDS.resolveAllFor(actor).stream()
                .filter(card -> !businessId.isEmpty()
                        ? card.getAttribute("id").equals("app-business-card-" + businessId)
                        : card.getText().contains(businessName))
                .findFirst();
    }

    private static void waitUntilThePageChanges(Actor actor, String previous) {
        long limit = System.currentTimeMillis() + 5000;
        while (System.currentTimeMillis() < limit && previous.equals(BUSINESS_LIST.resolveFor(actor).getText())) {
            Thread.onSpinWait();
        }
    }

    public static LookForTheBusiness withId(String businessId) {
        return Tasks.instrumented(LookForTheBusiness.class, businessId, businessId);
    }

    public static LookForTheBusiness named(String businessName) {
        return Tasks.instrumented(LookForTheBusiness.class, "", businessName);
    }
}
