package co.edu.udea.certificacion.reservas.tasks;

import co.edu.udea.certificacion.reservas.interactions.LookForTheBusiness;
import co.edu.udea.certificacion.reservas.models.BookableService;
import co.edu.udea.certificacion.reservas.utils.Wait;
import net.serenitybdd.annotations.Step;
import net.serenitybdd.screenplay.Actor;
import net.serenitybdd.screenplay.Task;
import net.serenitybdd.screenplay.Tasks;
import net.serenitybdd.screenplay.waits.WaitUntil;

import java.time.Duration;

import static co.edu.udea.certificacion.reservas.userinterfaces.BookingPages.SERVICE_LIST;
import static net.serenitybdd.screenplay.matchers.WebElementStateMatchers.isVisible;

public class VisitTheBusiness implements Task {

    private final BookableService service;
    private final String businessName;

    public VisitTheBusiness(BookableService service) {
        this.service = service;
        this.businessName = service.getBusinessName();
    }

    @Override
    @Step("{0} visits #businessName from the catalog")
    public <T extends Actor> void performAs(T actor) {
        actor.attemptsTo(
                GoTo.theCatalog(),
                LookForTheBusiness.withId(service.getBusinessId()),
                WaitUntil.the(SERVICE_LIST, isVisible()).forNoMoreThan(Duration.ofSeconds(10)));
        Wait.aLittleBitTime();
    }

    public static VisitTheBusiness thatOffers(BookableService service) {
        return Tasks.instrumented(VisitTheBusiness.class, service);
    }
}
