package co.edu.udea.certificacion.reservas.questions;

import net.serenitybdd.core.pages.WebElementFacade;
import net.serenitybdd.screenplay.Actor;
import net.serenitybdd.screenplay.Question;
import org.openqa.selenium.By;

import static co.edu.udea.certificacion.reservas.userinterfaces.BookingPages.HISTORY_ROWS;

// una reserva hecha desde la interfaz no expone su id: se ubica por servicio y hora en el historial
public class TheLatestBooking implements Question<String> {

    private final String serviceName;
    private final String startTime;

    public TheLatestBooking(String serviceName, String startTime) {
        this.serviceName = serviceName;
        this.startTime = startTime;
    }

    @Override
    public String answeredBy(Actor actor) {
        for (WebElementFacade row : HISTORY_ROWS.resolveAllFor(actor)) {
            String text = row.getText();
            if (text.contains(serviceName) && text.contains(startTime)) {
                return row.findElement(By.cssSelector("[data-status]")).getAttribute("data-status");
            }
        }
        return "not in the history";
    }

    @Override
    public String getSubject() {
        return "the status of the " + serviceName + " booking at " + startTime;
    }

    public static TheLatestBooking statusOf(String serviceName, String startTime) {
        return new TheLatestBooking(serviceName, startTime);
    }
}
