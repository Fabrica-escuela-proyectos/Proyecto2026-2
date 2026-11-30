package co.edu.udea.certificacion.reservas.stepdefinitions;

import co.edu.udea.certificacion.reservas.exceptions.AccessNotRestrictedError;
import co.edu.udea.certificacion.reservas.questions.TheCurrentPage;
import co.edu.udea.certificacion.reservas.tasks.OpenTheApp;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;

import java.util.Map;

import static net.serenitybdd.screenplay.EventualConsequence.eventually;
import static net.serenitybdd.screenplay.GivenWhenThen.seeThat;
import static net.serenitybdd.screenplay.actors.OnStage.theActorCalled;
import static org.hamcrest.Matchers.equalTo;

public class AccessSteps {

    private static final Map<String, String> SECTIONS = Map.of(
            "provider services", "/provider/services",
            "client bookings", "/client/bookings");

    private static final Map<String, String> LANDINGS = Map.of(
            "client home", "/client",
            "provider panel", "/provider",
            "login page", "/login");

    @When("{word} tries to open the {string} section")
    public void triesToOpenTheSection(String name, String section) {
        theActorCalled(name).attemptsTo(OpenTheApp.at(SECTIONS.get(section)));
    }

    @Then("{word} should end up on the {string}")
    public void shouldEndUpOn(String name, String landing) {
        theActorCalled(name).should(eventually(seeThat(TheCurrentPage.path(), equalTo(LANDINGS.get(landing))))
                .orComplainWith(AccessNotRestrictedError.class, AccessNotRestrictedError.MESSAGE));
    }
}
