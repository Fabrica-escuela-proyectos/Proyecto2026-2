package co.edu.udea.certificacion.reservas.stepdefinitions;

import co.edu.udea.certificacion.reservas.exceptions.BookingNotRegisteredError;
import co.edu.udea.certificacion.reservas.integrations.TestDatabase;
import co.edu.udea.certificacion.reservas.models.User;
import co.edu.udea.certificacion.reservas.questions.TheIdOf;
import co.edu.udea.certificacion.reservas.questions.TheLatestBooking;
import co.edu.udea.certificacion.reservas.questions.TheText;
import co.edu.udea.certificacion.reservas.questions.TheTexts;
import co.edu.udea.certificacion.reservas.tasks.BookAtTheBusiness;
import co.edu.udea.certificacion.reservas.tasks.CancelFromTheAgenda;
import co.edu.udea.certificacion.reservas.tasks.CancelTheBooking;
import co.edu.udea.certificacion.reservas.tasks.ChangeTheRole;
import co.edu.udea.certificacion.reservas.tasks.CreateAResource;
import co.edu.udea.certificacion.reservas.tasks.CreateAService;
import co.edu.udea.certificacion.reservas.tasks.DefineTheOpeningHours;
import co.edu.udea.certificacion.reservas.tasks.EnableTwoStepVerification;
import co.edu.udea.certificacion.reservas.tasks.GoTo;
import co.edu.udea.certificacion.reservas.tasks.RegisterAnAccount;
import co.edu.udea.certificacion.reservas.tasks.SignIn;
import co.edu.udea.certificacion.reservas.tasks.SignInWithVerification;
import co.edu.udea.certificacion.reservas.tasks.SignOut;
import co.edu.udea.certificacion.reservas.utils.Memory;
import co.edu.udea.certificacion.reservas.utils.ScenarioContext;
import co.edu.udea.certificacion.reservas.utils.TestDataFactory;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import net.serenitybdd.screenplay.Actor;

import java.util.List;
import java.util.Locale;

import static co.edu.udea.certificacion.reservas.userinterfaces.AdminPages.LBL_USER_ROLE;
import static co.edu.udea.certificacion.reservas.userinterfaces.AdminPages.SUMMARY_BUSINESSES;
import static co.edu.udea.certificacion.reservas.userinterfaces.AppShell.LBL_USER_NAME;
import static co.edu.udea.certificacion.reservas.userinterfaces.BookingPages.AVAILABLE_SLOT_BUTTONS;
import static co.edu.udea.certificacion.reservas.userinterfaces.BookingPages.HISTORY_ROWS;
import static co.edu.udea.certificacion.reservas.userinterfaces.ProviderPages.AGENDA_ROWS;
import static co.edu.udea.certificacion.reservas.userinterfaces.ProviderPages.AGENDA_STATUS;
import static co.edu.udea.certificacion.reservas.userinterfaces.ProviderPages.REPORT_CANCELLED;
import static net.serenitybdd.screenplay.EventualConsequence.eventually;
import static net.serenitybdd.screenplay.GivenWhenThen.seeThat;
import static net.serenitybdd.screenplay.actors.OnStage.theActorCalled;
import static net.serenitybdd.screenplay.actors.OnStage.theActorInTheSpotlight;
import static org.hamcrest.Matchers.equalTo;
import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.emptyString;

public class FullFlowSteps {

    private static final String BUSINESS_NAME = "businessName";
    private static final List<Integer> EVERY_DAY = List.of(1, 2, 3, 4, 5, 6, 7);

    @Given("{word} has a new administrator account")
    public void hasANewAdministratorAccount(String name) {
        User admin = new User("Andrea Administradora", TestDataFactory.uniqueEmail("admin"),
                TestDataFactory.uniqueCellphone(), TestDataFactory.strongPassword(), null);
        TestDatabase.createAnAdministrator(admin);
        theActorCalled(name).remember(Memory.USER, admin);
    }

    @When("{word} registers a client account and signs in")
    public void registersAClientAccountAndSignsIn(String name) {
        registerAndSignIn(theActorCalled(name), TestDataFactory.aNewClient());
    }

    @When("{word} registers her business and signs in")
    public void registersHerBusinessAndSignsIn(String name) {
        User provider = TestDataFactory.aNewProvider();
        ScenarioContext.remember(BUSINESS_NAME, provider.getBusinessName());
        registerAndSignIn(theActorCalled(name), provider);
    }

    @When("she registers the resource {string} open every day from {string} to {string}")
    public void registersTheResourceOpenEveryDay(String resource, String opens, String closes) {
        actor().attemptsTo(CreateAResource.called(resource), DefineTheOpeningHours.on(EVERY_DAY, opens, closes));
    }

    @When("she creates the service {string} of {int} minutes for {long} pesos assigned to that resource")
    public void createsTheService(String service, int minutes, long price) {
        ScenarioContext.remember("serviceName", service);
        actor().attemptsTo(CreateAService.called(service, minutes, price));
    }

    @When("{word} signs out")
    public void signsOut(String pronounOrName) {
        actor().attemptsTo(SignOut.now());
    }

    @When("he finds her business in the catalog and books {string} tomorrow at {string}")
    public void findsHerBusinessAndBooks(String service, String startTime) {
        Actor client = actor();
        client.attemptsTo(BookAtTheBusiness.named(ScenarioContext.recall(BUSINESS_NAME), service,
                TestDataFactory.tomorrow(), startTime));
        User user = client.recall(Memory.USER);
        ScenarioContext.remember("clientName", user.getFullName());
        ScenarioContext.remember("bookingTime", startTime);
    }

    @When("{word} signs in again")
    public void signsInAgain(String name) {
        Actor actor = theActorCalled(name);
        actor.attemptsTo(SignIn.withTheCredentialsOf(actor.recall(Memory.USER)));
    }

    @When("she opens her agenda")
    public void opensHerAgenda() {
        actor().attemptsTo(GoTo.theAgenda());
    }

    @When("she cancels that booking giving the reason {string}")
    public void cancelsThatBookingGivingTheReason(String reason) {
        actor().attemptsTo(CancelFromTheAgenda.ofTheClient(ScenarioContext.recall("clientName"),
                ScenarioContext.recall("bookingTime"), reason));
    }

    @When("he cancels that booking from his history")
    public void cancelsThatBookingFromHisHistory() {
        Actor client = actor();
        String time = client.recall(Memory.BOOKING_TIME);
        String id = TheIdOf.theRowIn(HISTORY_ROWS, "app-booking-row-", ScenarioContext.service().getServiceName(), time)
                .answeredBy(client);
        client.remember(Memory.BOOKING_ID, id);
        client.attemptsTo(CancelTheBooking.withId(id));
    }

    @When("{word} signs in for the first time")
    public void signsInForTheFirstTime(String name) {
        Actor admin = theActorCalled(name);
        admin.attemptsTo(SignIn.withTheCredentialsOf(admin.recall(Memory.USER)));
    }

    @When("she enables two-step verification with her authenticator app")
    public void enablesTwoStepVerification() {
        actor().attemptsTo(EnableTwoStepVerification.withAnAuthenticatorApp());
    }

    @When("she signs in with her password and a verification code")
    public void signsInWithAVerificationCode() {
        Actor admin = actor();
        admin.attemptsTo(SignInWithVerification.as(admin.recall(Memory.USER)));
    }

    @When("she changes the role of {word} to {string} confirming with a verification code")
    public void changesTheRole(String user, String role) {
        actor().attemptsTo(ChangeTheRole.of(ScenarioContext.recall("userId:" + user), role.toUpperCase(Locale.ROOT)));
    }

    @Then("that booking should be listed as cancelled")
    public void thatBookingShouldBeListedAsCancelled() {
        Actor client = actor();
        String time = client.recall(Memory.BOOKING_TIME);
        client.should(eventually(seeThat(TheLatestBooking.statusOf(ScenarioContext.service().getServiceName(), time),
                equalTo("CANCELADA"))).orComplainWith(BookingNotRegisteredError.class, BookingNotRegisteredError.MESSAGE));
    }

    @Then("the time slot {string} should be offered again")
    public void theSlotShouldBeOfferedAgain(String startTime) {
        actor().should(eventually(seeThat(TheTexts.of(AVAILABLE_SLOT_BUTTONS), hasItem(startTime))));
    }

    @Then("the booking of {word} should appear in her agenda as confirmed")
    public void theBookingShouldAppearConfirmed(String client) {
        Actor provider = actor();
        provider.should(eventually(seeThat(TheIdOf.theRowIn(AGENDA_ROWS, "app-agenda-row-",
                ScenarioContext.recall("clientName"), ScenarioContext.recall("bookingTime")), not(emptyString()))));
        String id = TheIdOf.theRowIn(AGENDA_ROWS, "app-agenda-row-", ScenarioContext.recall("clientName"),
                ScenarioContext.recall("bookingTime")).answeredBy(provider);
        provider.should(seeThat("the status in the agenda", a -> AGENDA_STATUS.of(id).resolveFor(a).getAttribute("data-status"),
                equalTo("CONFIRMADA")));
    }

    @Then("that booking should appear in her agenda as cancelled")
    public void thatBookingShouldAppearCancelled() {
        Actor provider = actor();
        String id = provider.recall(Memory.BOOKING_ID);
        provider.should(eventually(seeThat("the status in the agenda",
                a -> AGENDA_STATUS.of(id).resolveFor(a).getAttribute("data-status"), equalTo("CANCELADA")))
                .orComplainWith(BookingNotRegisteredError.class, BookingNotRegisteredError.MESSAGE));
    }

    @Then("she should see {int} cancelled booking in the report")
    public void shouldSeeCancelledBookings(int bookings) {
        actor().should(eventually(seeThat(TheText.of(REPORT_CANCELLED), equalTo(String.valueOf(bookings)))));
    }

    @Then("she should see the platform summary with at least {int} active business")
    public void shouldSeeThePlatformSummary(int businesses) {
        actor().should(eventually(seeThat("the active businesses",
                a -> asNumber(TheText.of(SUMMARY_BUSINESSES).answeredBy(a)), greaterThanOrEqualTo(businesses))));
    }

    @Then("the role shown for {word} should be {string}")
    public void theRoleShownShouldBe(String user, String role) {
        actor().should(eventually(seeThat(TheText.of(LBL_USER_ROLE), equalTo(role))));
    }

    // mientras el resumen carga, el indicador no existe: cuenta como -1 para que eventually siga esperando
    private static int asNumber(String text) {
        return text.matches("\\d+") ? Integer.parseInt(text) : -1;
    }

    private static void registerAndSignIn(Actor actor, User user) {
        actor.attemptsTo(RegisterAnAccount.forThe(user), SignIn.withTheCredentialsOf(user));
        actor.should(eventually(seeThat(TheText.of(LBL_USER_NAME), equalTo(user.getFullName()))));
    }

    private Actor actor() {
        return theActorInTheSpotlight();
    }
}
