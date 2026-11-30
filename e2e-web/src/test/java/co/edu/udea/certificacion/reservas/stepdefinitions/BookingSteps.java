package co.edu.udea.certificacion.reservas.stepdefinitions;

import co.edu.udea.certificacion.reservas.exceptions.BookingNotRegisteredError;
import co.edu.udea.certificacion.reservas.exceptions.SlotStillOfferedError;
import co.edu.udea.certificacion.reservas.integrations.ThroughTheApi;
import co.edu.udea.certificacion.reservas.models.BookableService;
import co.edu.udea.certificacion.reservas.questions.TheBooking;
import co.edu.udea.certificacion.reservas.questions.TheLatestBooking;
import co.edu.udea.certificacion.reservas.questions.TheListedStatuses;
import co.edu.udea.certificacion.reservas.questions.TheText;
import co.edu.udea.certificacion.reservas.questions.TheTexts;
import co.edu.udea.certificacion.reservas.tasks.BookTheSlot;
import co.edu.udea.certificacion.reservas.tasks.CancelTheBooking;
import co.edu.udea.certificacion.reservas.tasks.CheckTheAvailability;
import co.edu.udea.certificacion.reservas.tasks.FilterTheHistory;
import co.edu.udea.certificacion.reservas.tasks.GoTo;
import co.edu.udea.certificacion.reservas.tasks.VisitTheBusiness;
import co.edu.udea.certificacion.reservas.utils.Memory;
import co.edu.udea.certificacion.reservas.utils.ScenarioContext;
import co.edu.udea.certificacion.reservas.utils.TestDataFactory;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import net.serenitybdd.screenplay.Actor;

import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import static co.edu.udea.certificacion.reservas.userinterfaces.BookingPages.AVAILABLE_SLOT_BUTTONS;
import static co.edu.udea.certificacion.reservas.userinterfaces.BookingPages.HISTORY_ROWS;
import static co.edu.udea.certificacion.reservas.userinterfaces.BookingPages.SERVICE_DURATION;
import static co.edu.udea.certificacion.reservas.userinterfaces.BookingPages.SERVICE_NAMES;
import static net.serenitybdd.screenplay.EventualConsequence.eventually;
import static net.serenitybdd.screenplay.GivenWhenThen.seeThat;
import static net.serenitybdd.screenplay.actors.OnStage.theActorCalled;
import static net.serenitybdd.screenplay.actors.OnStage.theActorInTheSpotlight;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.empty;
import static org.hamcrest.Matchers.equalTo;
import static org.hamcrest.Matchers.everyItem;
import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.hamcrest.Matchers.not;

public class BookingSteps {

    private static final String OTHER_CLIENT = "Ana";
    private static final Map<String, String> STATUS = Map.of("confirmed", "CONFIRMADA", "cancelled", "CANCELADA",
            "completed", "COMPLETADA");

    @Given("{word} offers the service {string} in her business")
    public void offersTheService(String name, String serviceName) {
        Actor provider = theActorCalled(name);
        provider.wasAbleTo(
                ThroughTheApi.registerTheAccountOf(TestDataFactory.aNewProvider()),
                ThroughTheApi.prepareABookableService(serviceName, "Sala " + TestDataFactory.stamp()));
        ScenarioContext.offered(provider.recall(Memory.BOOKABLE_SERVICE));
    }

    @Given("another client already booked {string} tomorrow at {string}")
    @Given("a client booked {string} tomorrow at {string}")
    public void anotherClientBooked(String serviceName, String startTime) {
        String current = theActorInTheSpotlight().getName();
        theActorCalled(OTHER_CLIENT).wasAbleTo(
                ThroughTheApi.registerTheAccountOf(TestDataFactory.aNewClient()),
                ThroughTheApi.bookTheService(service(), TestDataFactory.tomorrow(), startTime));
        // el resto del escenario sigue con quien estaba en el foco
        theActorCalled(current);
    }

    @Given("he has a booking of {string} tomorrow at {string}")
    public void hasABooking(String serviceName, String startTime) {
        actor().wasAbleTo(ThroughTheApi.bookTheService(service(), TestDataFactory.tomorrow(), startTime));
    }

    @Given("he has a booking of {string} tomorrow at {string} that he cancelled")
    public void hasACancelledBooking(String serviceName, String startTime) {
        Actor actor = actor();
        actor.wasAbleTo(ThroughTheApi.bookTheService(service(), TestDataFactory.tomorrow(), startTime));
        actor.wasAbleTo(ThroughTheApi.cancelTheBooking(actor.recall(Memory.BOOKING_ID)));
    }

    @When("he visits the business from the catalog")
    public void visitsTheBusiness() {
        actor().attemptsTo(VisitTheBusiness.thatOffers(service()));
    }

    @When("he checks the availability of {string} for tomorrow")
    public void checksTheAvailability(String serviceName) {
        actor().attemptsTo(
                VisitTheBusiness.thatOffers(service()),
                CheckTheAvailability.of(service(), TestDataFactory.tomorrow()));
    }

    @When("he books {string} tomorrow at {string}")
    public void booksTomorrowAt(String serviceName, String startTime) {
        actor().attemptsTo(
                VisitTheBusiness.thatOffers(service()),
                CheckTheAvailability.of(service(), TestDataFactory.tomorrow()),
                BookTheSlot.at(startTime));
    }

    @When("he opens his booking history")
    public void opensHisBookingHistory() {
        actor().attemptsTo(GoTo.myBookings());
    }

    @When("he cancels that booking")
    public void cancelsThatBooking() {
        Actor actor = actor();
        actor.attemptsTo(CancelTheBooking.withId(actor.recall(Memory.BOOKING_ID)));
    }

    @When("he shows only his {word} bookings")
    public void showsOnlyHisBookings(String status) {
        actor().attemptsTo(FilterTheHistory.by(status));
    }

    @Then("he should see the service {string} lasting {string}")
    public void shouldSeeTheService(String serviceName, String duration) {
        actor().should(
                eventually(seeThat(TheTexts.of(SERVICE_NAMES), hasItem(serviceName))),
                seeThat(TheText.of(SERVICE_DURATION.of(service().getServiceId())), containsString(duration)));
    }

    @Then("he should be offered the time slots from {string} to {string}")
    public void shouldBeOfferedTheSlots(String first, String last) {
        List<String> expected = new ArrayList<>();
        for (LocalTime time = LocalTime.parse(first); !time.isAfter(LocalTime.parse(last)); time = time.plusHours(1)) {
            expected.add(time.toString());
        }
        actor().should(eventually(seeThat(TheTexts.of(AVAILABLE_SLOT_BUTTONS), equalTo(expected))));
    }

    @Then("the time slot {string} should not be offered")
    public void theSlotShouldNotBeOffered(String startTime) {
        // la lista no puede estar vacia: si no cargo, "no ofrece las 10:00" pasaria sin probar nada
        actor().should(
                eventually(seeThat(TheTexts.of(AVAILABLE_SLOT_BUTTONS), is(not(empty())))),
                seeThat(TheTexts.of(AVAILABLE_SLOT_BUTTONS), not(hasItem(startTime)))
                        .orComplainWith(SlotStillOfferedError.class, SlotStillOfferedError.MESSAGE));
    }

    @Then("that booking should be listed as confirmed")
    public void thatBookingShouldBeConfirmed() {
        Actor actor = actor();
        String time = actor.recall(Memory.BOOKING_TIME);
        actor.should(eventually(seeThat(TheLatestBooking.statusOf(service().getServiceName(), time), equalTo("CONFIRMADA")))
                .orComplainWith(BookingNotRegisteredError.class, BookingNotRegisteredError.MESSAGE));
    }

    @Then("that booking should appear in his history as cancelled")
    public void thatBookingShouldBeCancelled() {
        Actor actor = actor();
        actor.should(eventually(seeThat(TheBooking.statusOf(actor.recall(Memory.BOOKING_ID)), equalTo("CANCELADA")))
                .orComplainWith(BookingNotRegisteredError.class, BookingNotRegisteredError.MESSAGE));
    }

    @Then("he should see {int} bookings in his history")
    public void shouldSeeBookings(int bookings) {
        actor().should(eventually(seeThat(TheTexts.of(HISTORY_ROWS), hasSize(bookings))));
    }

    @Then("every booking listed should be {word}")
    public void everyBookingShouldBe(String status) {
        actor().should(
                eventually(seeThat(TheListedStatuses.inTheHistory(), everyItem(equalTo(STATUS.get(status))))),
                seeThat(TheListedStatuses.inTheHistory(), is(not(empty()))));
    }

    private static BookableService service() {
        return ScenarioContext.service();
    }

    private Actor actor() {
        return theActorInTheSpotlight();
    }
}
