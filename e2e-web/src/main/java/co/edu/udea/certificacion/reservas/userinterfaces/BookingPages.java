package co.edu.udea.certificacion.reservas.userinterfaces;

import net.serenitybdd.screenplay.targets.Target;
import org.openqa.selenium.By;

public final class BookingPages {

    public static final Target BUSINESS_LIST = Target.the("business catalog").located(By.id("app-business-list"));
    public static final Target BUSINESS_CARD = Target.the("business card {0}").locatedBy("#app-business-card-{0}");
    public static final Target BUSINESS_CARDS = Target.the("business cards").locatedBy("#app-business-list a[id^='app-business-card-']");
    public static final Target BTN_CATALOG_NEXT = Target.the("next catalog page").located(By.id("app-catalog-next"));

    public static final Target SERVICE_LIST = Target.the("service list").located(By.id("app-service-list"));
    public static final Target SERVICE_CARD = Target.the("service card {0}").locatedBy("#app-service-card-{0}");
    public static final Target SERVICE_NAMES = Target.the("service names").locatedBy("#app-service-list .app-service-name");
    public static final Target SERVICE_DURATION = Target.the("duration of service {0}").locatedBy("#app-service-card-{0} .app-service-duration");
    public static final Target BTN_SELECT_SERVICE = Target.the("select service {0}").locatedBy("#app-service-select-{0}");

    public static final Target BOOKING_FORM = Target.the("booking form").located(By.id("app-booking-form"));
    public static final Target SEL_BOOKING_SERVICE = Target.the("booking service").located(By.id("app-booking-service"));
    public static final Target TXT_BOOKING_DATE = Target.the("booking date").located(By.id("app-booking-date"));
    public static final Target AVAILABLE_SLOTS = Target.the("available slots").located(By.id("app-available-slots"));
    public static final Target AVAILABLE_SLOT_BUTTONS = Target.the("available slot buttons").locatedBy("#app-available-slots button");
    // el id del horario es la hora sin los dos puntos: 10:00 -> app-available-slot-1000
    public static final Target AVAILABLE_SLOT = Target.the("slot at {0}").locatedBy("#app-available-slot-{0}");
    public static final Target NO_SLOTS = Target.the("no slots message").located(By.id("app-no-slots"));
    public static final Target BTN_BOOK = Target.the("book button").located(By.id("app-booking-submit"));
    public static final Target LBL_CONFIRMED_TIME = Target.the("confirmed booking time").located(By.id("app-booking-confirmed-time"));

    public static final Target BOOKING_HISTORY = Target.the("booking history").located(By.id("app-booking-history"));
    public static final Target HISTORY_ROWS = Target.the("booking history rows").locatedBy("#app-booking-history tbody tr");
    public static final Target BOOKING_STATUS = Target.the("status of booking {0}").locatedBy("#app-booking-status-{0}");
    public static final Target BTN_CANCEL_BOOKING = Target.the("cancel booking {0}").locatedBy("#app-booking-cancel-{0}");
    public static final Target FILTER = Target.the("{0} filter").locatedBy("#app-booking-filter-{0}");

    private BookingPages() {
    }
}
