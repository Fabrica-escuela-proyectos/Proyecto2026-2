package co.edu.udea.certificacion.reservas.stepdefinitions;

import co.edu.udea.certificacion.reservas.integrations.ThroughTheApi;
import co.edu.udea.certificacion.reservas.models.User;
import co.edu.udea.certificacion.reservas.questions.TheCurrentPage;
import co.edu.udea.certificacion.reservas.questions.TheText;
import co.edu.udea.certificacion.reservas.tasks.RegisterAnAccount;
import co.edu.udea.certificacion.reservas.tasks.SignIn;
import co.edu.udea.certificacion.reservas.utils.Memory;
import co.edu.udea.certificacion.reservas.utils.TestDataFactory;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import net.serenitybdd.screenplay.Actor;

import static co.edu.udea.certificacion.reservas.userinterfaces.AppShell.ERROR_MESSAGE;
import static co.edu.udea.certificacion.reservas.userinterfaces.AppShell.LBL_USER_NAME;
import static co.edu.udea.certificacion.reservas.userinterfaces.AppShell.LBL_USER_ROLE;
import static co.edu.udea.certificacion.reservas.userinterfaces.AppShell.SUCCESS_MESSAGE;
import static net.serenitybdd.screenplay.EventualConsequence.eventually;
import static net.serenitybdd.screenplay.GivenWhenThen.seeThat;
import static net.serenitybdd.screenplay.actors.OnStage.theActorCalled;
import static net.serenitybdd.screenplay.actors.OnStage.theActorInTheSpotlight;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.equalTo;

public class AccountSteps {

    @Given("{word} is a visitor who wants a {word} account")
    public void isAVisitorWhoWantsAnAccount(String name, String role) {
        User user = "provider".equals(role) ? TestDataFactory.aNewProvider() : TestDataFactory.aNewClient();
        theActorCalled(name).remember(Memory.USER, user);
    }

    @Given("{word} is a visitor without a session")
    public void isAVisitorWithoutASession(String name) {
        theActorCalled(name);
    }

    @Given("{word} has a client account")
    public void hasAClientAccount(String name) {
        theActorCalled(name).wasAbleTo(ThroughTheApi.registerTheAccountOf(TestDataFactory.aNewClient()));
    }

    @Given("{word} is a signed in {word}")
    public void isASignedInUser(String name, String role) {
        User user = "provider".equals(role) ? TestDataFactory.aNewProvider() : TestDataFactory.aNewClient();
        Actor actor = theActorCalled(name);
        actor.wasAbleTo(ThroughTheApi.registerTheAccountOf(user), SignIn.withTheCredentialsOf(user));
        actor.should(eventually(seeThat(TheText.of(LBL_USER_NAME), equalTo(user.getFullName()))));
    }

    @Given("{word} is signed in")
    public void isSignedIn(String name) {
        Actor actor = theActorCalled(name);
        User user = actor.recall(Memory.USER);
        actor.wasAbleTo(SignIn.withTheCredentialsOf(user));
        actor.should(eventually(seeThat(TheText.of(LBL_USER_NAME), equalTo(user.getFullName()))));
    }

    @When("he registers his account")
    public void registersHisAccount() {
        Actor actor = actor();
        actor.attemptsTo(RegisterAnAccount.forThe(actor.recall(Memory.USER)));
    }

    @When("he signs in with his credentials")
    public void signsInWithHisCredentials() {
        Actor actor = actor();
        actor.attemptsTo(SignIn.withTheCredentialsOf(actor.recall(Memory.USER)));
    }

    @When("he signs in with a wrong password")
    public void signsInWithAWrongPassword() {
        Actor actor = actor();
        User user = actor.recall(Memory.USER);
        actor.attemptsTo(SignIn.withTheCredentialsOf(user.withPassword(TestDataFactory.strongPassword())));
    }

    @When("he signs in with an unregistered email")
    public void signsInWithAnUnregisteredEmail() {
        Actor actor = actor();
        User user = actor.recall(Memory.USER);
        actor.attemptsTo(SignIn.withTheCredentialsOf(user.withEmail(TestDataFactory.uniqueEmail("nadie"))));
    }

    @Then("he should be told that the account was created")
    public void shouldBeToldThatTheAccountWasCreated() {
        actor().should(eventually(seeThat(TheText.of(SUCCESS_MESSAGE), containsString("cuenta quedó creada"))));
    }

    @Then("he should see his name and the role {string} in the header")
    public void shouldSeeHisNameAndRole(String role) {
        Actor actor = actor();
        User user = actor.recall(Memory.USER);
        actor.should(
                eventually(seeThat(TheText.of(LBL_USER_NAME), equalTo(user.getFullName()))),
                seeThat(TheText.of(LBL_USER_ROLE), equalTo(role)));
    }

    @Then("he should be told that the email or password is incorrect")
    public void shouldBeToldTheCredentialsAreIncorrect() {
        actor().should(eventually(seeThat(TheText.of(ERROR_MESSAGE), containsString("Correo o contraseña incorrectos"))));
    }

    @Then("he should stay on the login page")
    public void shouldStayOnTheLoginPage() {
        actor().should(seeThat(TheCurrentPage.path(), equalTo("/login")));
    }

    // la alternativa que permite el documento al campo privado: el actor vive en la memoria del escenario
    // y los pasos de otras clases tambien lo usan
    private Actor actor() {
        return theActorInTheSpotlight();
    }
}
