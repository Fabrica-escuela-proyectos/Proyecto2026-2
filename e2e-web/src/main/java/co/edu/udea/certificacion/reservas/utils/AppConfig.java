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

    public static String dbUrl() {
        return property("app.db.url", "jdbc:postgresql://localhost:5432/reservas");
    }

    public static String dbUser() {
        return property("app.db.user", "reservas_app");
    }

    // la clave no va en archivos versionados: se toma de DB_PASSWORD, con la de desarrollo del docker-compose por defecto
    public static String dbPassword() {
        String fromEnvironment = System.getenv("DB_PASSWORD");
        return fromEnvironment == null || fromEnvironment.isBlank() ? "reservas_app_dev" : fromEnvironment;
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
