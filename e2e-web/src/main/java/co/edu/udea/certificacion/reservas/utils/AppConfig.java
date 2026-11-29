package co.edu.udea.certificacion.reservas.utils;

import net.serenitybdd.model.environment.EnvironmentSpecificConfiguration;
import net.thucydides.model.environment.SystemEnvironmentVariables;

public final class AppConfig {

    private AppConfig() {
    }

    public static String appUrl() {
        return property("pages.appUrl", "http://localhost:5173");
    }

    public static String apiUrl() {
        return property("app.api.url", "http://localhost:8080");
    }

    private static String property(String name, String fallback) {
        String fromCommandLine = System.getProperty(name);
        if (fromCommandLine != null && !fromCommandLine.isBlank()) {
            return fromCommandLine;
        }
        return EnvironmentSpecificConfiguration.from(SystemEnvironmentVariables.currentEnvironmentVariables())
                .getOptionalProperty(name).orElse(fallback);
    }
}
