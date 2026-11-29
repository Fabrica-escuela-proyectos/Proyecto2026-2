package co.edu.udea.certificacion.reservas.tasks;

import co.edu.udea.certificacion.reservas.interactions.LookForTheBusiness;
import co.edu.udea.certificacion.reservas.interactions.SetTheValue;
import co.edu.udea.certificacion.reservas.questions.TheIdOf;
import co.edu.udea.certificacion.reservas.utils.Memory;
import co.edu.udea.certificacion.reservas.utils.Wait;
import net.serenitybdd.annotations.Step;
import net.serenitybdd.screenplay.Actor;
import net.serenitybdd.screenplay.Task;
import net.serenitybdd.screenplay.Tasks;
import net.serenitybdd.screenplay.actions.Click;
import net.serenitybdd.screenplay.targets.Target;
import net.serenitybdd.screenplay.waits.WaitUntil;

import java.time.Duration;
import java.time.LocalDate;

import static co.edu.udea.certificacion.reservas.userinterfaces.BookingPages.AVAILABLE_SLOTS;
import static co.edu.udea.certificacion.reservas.userinterfaces.BookingPages.BTN_SELECT_SERVICE;
import static co.edu.udea.certificacion.reservas.userinterfaces.BookingPages.SERVICE_LIST;
import static co.edu.udea.certificacion.reservas.userinterfaces.BookingPages.TXT_BOOKING_DATE;
import static net.serenitybdd.screenplay.matchers.WebElementStateMatchers.isVisible;

// el negocio y el servicio se buscan por su nombre visible: en un flujo creado por la pantalla nadie conoce sus ids
public class BookAtTheBusiness implements Task {

    private static final Target SERVICE_CARDS = Target.the("service cards").locatedBy("#app-service-list [id^='app-service-card-']");

    private final String businessName;
    private final String serviceName;
    private final LocalDate date;
    private final String startTime;

    public BookAtTheBusiness(String businessName, String serviceName, LocalDate date, String startTime) {
        this.businessName = businessName;
        this.serviceName = serviceName;
        this.date = date;
        this.startTime = startTime;
    }

    @Override
    @Step("{0} finds #businessName in the catalog and books #serviceName on #date at #startTime")
    public <T extends Actor> void performAs(T actor) {
        actor.remember(Memory.BOOKING_DATE, date);
        actor.attemptsTo(
                GoTo.theCatalog(),
                LookForTheBusiness.named(businessName),
                WaitUntil.the(SERVICE_LIST, isVisible()).forNoMoreThan(Duration.ofSeconds(10)));
        String serviceId = TheIdOf.theRowIn(SERVICE_CARDS, "app-service-card-", serviceName).answeredBy(actor);
        actor.attemptsTo(
                Click.on(BTN_SELECT_SERVICE.of(serviceId)),
                SetTheValue.of(date.toString()).in(TXT_BOOKING_DATE),
                WaitUntil.the(AVAILABLE_SLOTS, isVisible()).forNoMoreThan(Duration.ofSeconds(10)),
                BookTheSlot.at(startTime));
        Wait.aLittleBitTime();
    }

    public static BookAtTheBusiness named(String businessName, String serviceName, LocalDate date, String startTime) {
        return Tasks.instrumented(BookAtTheBusiness.class, businessName, serviceName, date, startTime);
    }
}
