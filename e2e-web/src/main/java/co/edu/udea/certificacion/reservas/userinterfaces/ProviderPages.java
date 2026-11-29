package co.edu.udea.certificacion.reservas.userinterfaces;

import net.serenitybdd.screenplay.targets.Target;
import org.openqa.selenium.By;

public final class ProviderPages {

    public static final Target BTN_NEW_RESOURCE = Target.the("new resource button").located(By.id("app-resource-create"));
    public static final Target TXT_RESOURCE_NAME = Target.the("resource name field").located(By.id("app-resource-form-name"));
    public static final Target SEL_RESOURCE_TYPE = Target.the("resource type").located(By.id("app-resource-form-type"));
    public static final Target BTN_SAVE_RESOURCE = Target.the("save resource button").located(By.id("app-resource-save"));
    public static final Target RESOURCE_NAMES = Target.the("resource names").locatedBy("#app-resource-list .app-resource-name");
    public static final Target LBL_SELECTED_RESOURCE = Target.the("selected resource name").located(By.id("app-resource-detail-name"));

    public static final Target SCHEDULE = Target.the("opening hours editor").located(By.id("app-schedule"));
    public static final Target BTN_ADD_RANGE = Target.the("add range to day {0}").locatedBy("#app-schedule-add-{0}");
    public static final Target TXT_RANGE_START = Target.the("start of day {0} range {1}").locatedBy("#app-schedule-start-{0}-{1}");
    public static final Target TXT_RANGE_END = Target.the("end of day {0} range {1}").locatedBy("#app-schedule-end-{0}-{1}");
    public static final Target BTN_SAVE_SCHEDULE = Target.the("save opening hours button").located(By.id("app-schedule-save"));
    public static final Target SCHEDULE_SAVED = Target.the("opening hours saved message").located(By.id("app-schedule-saved"));

    public static final Target TXT_REPORT_FROM = Target.the("report start date").located(By.id("app-report-from"));
    public static final Target TXT_REPORT_TO = Target.the("report end date").located(By.id("app-report-to"));
    public static final Target BTN_REPORT_APPLY = Target.the("check report button").located(By.id("app-report-apply"));
    public static final Target REPORT_CONFIRMED = Target.the("confirmed bookings in report").located(By.id("app-report-confirmed-value"));
    public static final Target REPORT_RESOURCE_PERCENT = Target.the("usage of resource {0}").locatedBy("#app-report-resource-{0} .app-report-resource-percent");

    private ProviderPages() {
    }
}
