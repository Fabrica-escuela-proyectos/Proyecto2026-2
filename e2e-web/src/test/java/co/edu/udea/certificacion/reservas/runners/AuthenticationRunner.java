package co.edu.udea.certificacion.reservas.runners;

import io.cucumber.junit.CucumberOptions;
import net.serenitybdd.cucumber.CucumberWithSerenity;
import org.junit.runner.RunWith;

@RunWith(CucumberWithSerenity.class)
@CucumberOptions(
        features = "src/test/resources/features/authentication",
        glue = "co.edu.udea.certificacion.reservas.stepdefinitions",
        snippets = CucumberOptions.SnippetType.CAMELCASE
)
public class AuthenticationRunner {
}
