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

    public static final Target BTN_NEW_SERVICE = Target.the("new service button").located(By.id("app-service-create"));
    public static final Target TXT_SERVICE_NAME = Target.the("service name field").located(By.id("app-service-form-name"));
    public static final Target TXT_SERVICE_DURATION = Target.the("service duration field").located(By.id("app-service-form-duration"));
    public static final Target TXT_SERVICE_PRICE = Target.the("service price field").located(By.id("app-service-form-price"));
    public static final Target BTN_SAVE_SERVICE = Target.the("save service button").located(By.id("app-service-save"));
    public static final Target SERVICE_ROWS = Target.the("service rows").locatedBy("#app-service-list tr[id^='app-service-card-']");
    public static final Target BTN_SERVICE_RESOURCES = Target.the("resources of service {0}").locatedBy("#app-service-resources-{0}");
    public static final Target CHK_RESOURCES = Target.the("resources to assign").locatedBy("#app-assign-resources-list input[type='checkbox']");
    public static final Target BTN_SAVE_ASSIGNMENT = Target.the("save assigned resources").located(By.id("app-assign-resources-save"));

    public static final Target AGENDA_ROWS = Target.the("agenda rows").locatedBy("#app-agenda-list tr[id^='app-agenda-row-']");
    public static final Target AGENDA_STATUS = Target.the("status of agenda booking {0}").locatedBy("#app-agenda-status-{0}");
    public static final Target BTN_AGENDA_CANCEL = Target.the("cancel agenda booking {0}").locatedBy("#app-agenda-cancel-{0}");
    public static final Target TXT_CANCEL_REASON = Target.the("cancellation reason").located(By.id("app-cancel-reason"));
    public static final Target REPORT_CANCELLED = Target.the("cancelled bookings in report").located(By.id("app-report-cancelled-value"));

    public static final Target TXT_REPORT_FROM = Target.the("report start date").located(By.id("app-report-from"));
    public static final Target TXT_REPORT_TO = Target.the("report end date").located(By.id("app-report-to"));
    public static final Target BTN_REPORT_APPLY = Target.the("check report button").located(By.id("app-report-apply"));
    public static final Target REPORT_CONFIRMED = Target.the("confirmed bookings in report").located(By.id("app-report-confirmed-value"));
    public static final Target REPORT_RESOURCE_PERCENT = Target.the("usage of resource {0}").locatedBy("#app-report-resource-{0} .app-report-resource-percent");

    private ProviderPages() {
    }
}
