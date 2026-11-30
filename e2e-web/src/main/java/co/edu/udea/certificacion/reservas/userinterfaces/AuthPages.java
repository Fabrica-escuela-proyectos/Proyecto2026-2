package co.edu.udea.certificacion.reservas.userinterfaces;

import net.serenitybdd.screenplay.targets.Target;
import org.openqa.selenium.By;

public final class AuthPages {

    public static final Target LOGIN_FORM = Target.the("login form").located(By.id("app-login-form"));
    public static final Target TXT_LOGIN_EMAIL = Target.the("login email field").located(By.id("app-login-email"));
    public static final Target TXT_LOGIN_PASSWORD = Target.the("login password field").located(By.id("app-login-password"));
    public static final Target BTN_LOGIN = Target.the("login button").located(By.id("app-login-submit"));
    public static final Target LNK_REGISTER = Target.the("register link").located(By.id("app-login-register-link"));

    public static final Target REGISTER_FORM = Target.the("register form").located(By.id("app-register-form"));
    public static final Target TAB_CLIENT = Target.the("client account tab").located(By.id("app-register-type-client"));
    public static final Target TAB_PROVIDER = Target.the("provider account tab").located(By.id("app-register-type-provider"));
    public static final Target TXT_REGISTER_NAME = Target.the("full name field").located(By.id("app-register-name"));
    public static final Target TXT_REGISTER_EMAIL = Target.the("register email field").located(By.id("app-register-email"));
    public static final Target TXT_REGISTER_CELLPHONE = Target.the("cellphone field").located(By.id("app-register-cellphone"));
    public static final Target TXT_REGISTER_PASSWORD = Target.the("register password field").located(By.id("app-register-password"));
    public static final Target TXT_REGISTER_BUSINESS = Target.the("business name field").located(By.id("app-register-business-name"));
    public static final Target BTN_REGISTER = Target.the("create account button").located(By.id("app-register-submit"));

    private AuthPages() {
    }
}
