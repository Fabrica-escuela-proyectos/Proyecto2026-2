package co.edu.udea.certificacion.reservas.stepdefinitions;

import co.edu.udea.certificacion.reservas.integrations.ThroughTheApi;
import co.edu.udea.certificacion.reservas.models.BookableService;
import co.edu.udea.certificacion.reservas.questions.TheOpeningHours;
import co.edu.udea.certificacion.reservas.questions.TheText;
import co.edu.udea.certificacion.reservas.tasks.CheckTheReports;
import co.edu.udea.certificacion.reservas.tasks.CreateAResource;
import co.edu.udea.certificacion.reservas.tasks.DefineTheOpeningHours;
import co.edu.udea.certificacion.reservas.tasks.OpenTheApp;
import co.edu.udea.certificacion.reservas.utils.ScenarioContext;
import co.edu.udea.certificacion.reservas.utils.TestDataFactory;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import net.serenitybdd.screenplay.Actor;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.LocalTime;
import java.util.List;

import static co.edu.udea.certificacion.reservas.userinterfaces.ProviderPages.REPORT_CONFIRMED;
import static co.edu.udea.certificacion.reservas.userinterfaces.ProviderPages.REPORT_RESOURCE_PERCENT;
import static net.serenitybdd.screenplay.EventualConsequence.eventually;
import static net.serenitybdd.screenplay.GivenWhenThen.seeThat;
import static net.serenitybdd.screenplay.actors.OnStage.theActorInTheSpotlight;
import static org.hamcrest.Matchers.equalTo;

public class ProviderSteps {

    private static final List<Integer> MONDAY_TO_FRIDAY = List.of(1, 2, 3, 4, 5);

    @When("she registers the resource {string}")
    public void registersTheResource(String name) {
        actor().attemptsTo(CreateAResource.called(name));
    }

    @When("she opens it from {string} to {string} from Monday to Friday")
    public void opensItOnWeekdays(String opens, String closes) {
        actor().attemptsTo(DefineTheOpeningHours.on(MONDAY_TO_FRIDAY, opens, closes));
    }

    // recargar la pantalla obliga a leer el horario que quedo guardado en el backend
    @When("she reviews the resource again later")
    public void reviewsTheResourceAgain() {
        actor().attemptsTo(OpenTheApp.at("/provider/resources"));
    }

    @When("she checks the reports from today to tomorrow")
    public void checksTheReports() {
        actor().attemptsTo(CheckTheReports.between(TestDataFactory.today(), TestDataFactory.tomorrow()));
    }

    @Then("the opening hours of Monday should be {string}")
    public void mondayShouldBe(String hours) {
        actor().should(eventually(seeThat(TheOpeningHours.ofDay(1), equalTo(hours))));
    }

    @Then("Saturday should remain closed")
    public void saturdayShouldRemainClosed() {
        actor().should(seeThat(TheOpeningHours.ofDay(6), equalTo("closed")));
    }

    @Then("she should see {int} confirmed booking in the report")
    public void shouldSeeConfirmedBookings(int bookings) {
        actor().should(eventually(seeThat(TheText.of(REPORT_CONFIRMED), equalTo(String.valueOf(bookings)))));
    }

    // dos dias (hoy y manana) de 08:00 a 17:00 y una reserva de 60 min, con un decimal como lo muestra la app
    @Then("the usage of her resource should reflect that booking")
    public void theUsageShouldReflectTheBooking() {
        BookableService service = ScenarioContext.service();
        long open = Duration.between(LocalTime.parse(ThroughTheApi.OPENS), LocalTime.parse(ThroughTheApi.CLOSES)).toMinutes();
        BigDecimal percent = BigDecimal.valueOf(service.getDurationMinutes() * 100L)
                .divide(BigDecimal.valueOf(2 * open), 1, RoundingMode.HALF_UP);
        String expected = percent.toPlainString().replace('.', ',') + " %";
        actor().should(eventually(seeThat(TheText.of(REPORT_RESOURCE_PERCENT.of(service.getResourceId())), equalTo(expected))));
    }

    private Actor actor() {
        return theActorInTheSpotlight();
    }
}
