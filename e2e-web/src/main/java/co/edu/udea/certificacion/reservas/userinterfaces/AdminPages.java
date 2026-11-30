package co.edu.udea.certificacion.reservas.userinterfaces;

import net.serenitybdd.screenplay.targets.Target;
import org.openqa.selenium.By;

public final class AdminPages {

    public static final Target MFA_SETUP = Target.the("two-step verification setup").located(By.id("app-mfa-setup"));
    public static final Target LBL_MFA_SECRET = Target.the("authenticator key").located(By.id("app-mfa-secret"));
    public static final Target TXT_MFA_CODE = Target.the("activation code field").located(By.id("app-mfa-code"));
    public static final Target BTN_MFA_ACTIVATE = Target.the("activate button").located(By.id("app-mfa-submit"));
    public static final Target TXT_LOGIN_MFA_CODE = Target.the("login verification code").located(By.id("app-login-mfa-code"));

    public static final Target SUMMARY_BUSINESSES = Target.the("active businesses").located(By.id("app-summary-businesses-value"));

    public static final Target TXT_USER_ID = Target.the("user id search field").located(By.id("app-user-search-id"));
    public static final Target BTN_SEARCH_USER = Target.the("search user button").located(By.id("app-user-search-submit"));
    public static final Target SEL_NEW_ROLE = Target.the("new role").located(By.id("app-user-role"));
    public static final Target BTN_CHANGE_ROLE = Target.the("change role button").located(By.id("app-user-role-submit"));
    public static final Target TXT_CONFIRM_MFA_CODE = Target.the("confirmation code field").located(By.id("app-confirm-mfa-code"));
    public static final Target LBL_USER_ROLE = Target.the("role of the user found").located(By.id("app-user-detail-role"));

    private AdminPages() {
    }
}
