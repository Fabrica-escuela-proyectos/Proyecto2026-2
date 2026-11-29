package co.edu.udea.certificacion.reservas.userinterfaces;

import net.serenitybdd.screenplay.targets.Target;
import org.openqa.selenium.By;

public final class AppShell {

    public static final Target HEADER = Target.the("app header").located(By.id("app-header"));
    public static final Target SIDEBAR = Target.the("app sidebar").located(By.id("app-sidebar"));
    public static final Target MAIN_CONTENT = Target.the("main content").located(By.id("app-main-content"));
    public static final Target LBL_USER_NAME = Target.the("signed in user name").located(By.id("app-header-user-name"));
    public static final Target LBL_USER_ROLE = Target.the("signed in user role").located(By.id("app-header-user-role"));
    public static final Target BTN_LOGOUT = Target.the("logout button").located(By.id("app-logout"));

    // el {0} es la parte final del id del menu, por ejemplo "bookings" o "reports"
    public static final Target NAV_ITEM = Target.the("menu option {0}").locatedBy("#app-nav-{0}");

    public static final Target SUCCESS_MESSAGE = Target.the("success message").located(By.id("app-success-message"));
    public static final Target ERROR_MESSAGE = Target.the("error message").located(By.id("app-error-message"));
    public static final Target CONFIRMATION_MODAL = Target.the("confirmation dialog").located(By.id("app-confirmation-modal"));
    public static final Target BTN_CONFIRM = Target.the("confirm button").located(By.id("app-confirm-accept"));
    public static final Target LOADING = Target.the("loading indicator").located(By.id("app-loading"));
    public static final Target EMPTY_STATE = Target.the("empty state").located(By.id("app-empty-state"));

    private AppShell() {
    }
}
