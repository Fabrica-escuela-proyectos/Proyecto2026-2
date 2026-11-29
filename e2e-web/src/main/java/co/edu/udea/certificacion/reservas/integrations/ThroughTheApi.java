package co.edu.udea.certificacion.reservas.integrations;

import co.edu.udea.certificacion.reservas.exceptions.TestDataNotPreparedError;
import co.edu.udea.certificacion.reservas.models.BookableService;
import co.edu.udea.certificacion.reservas.models.User;
import co.edu.udea.certificacion.reservas.utils.AppConfig;
import co.edu.udea.certificacion.reservas.utils.Memory;
import co.edu.udea.certificacion.reservas.utils.ScenarioContext;
import io.restassured.http.ContentType;
import io.restassured.response.Response;
import net.serenitybdd.screenplay.Actor;
import net.serenitybdd.screenplay.Performable;
import net.serenitybdd.screenplay.Task;
import net.serenitybdd.screenplay.rest.abilities.CallAnApi;
import net.serenitybdd.screenplay.rest.interactions.Get;
import net.serenitybdd.screenplay.rest.interactions.Post;
import net.serenitybdd.screenplay.rest.interactions.Put;
import net.serenitybdd.screenplay.rest.questions.LastResponse;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;
import java.util.stream.IntStream;

// prepara los datos de un escenario con la API real del backend; lo que se valida siempre pasa por la interfaz
public final class ThroughTheApi {

    public static final String OPENS = "08:00";
    public static final String CLOSES = "17:00";
    public static final int DURATION = 60;
    public static final long PRICE = 50_000;

    private ThroughTheApi() {
    }

    public static Performable registerTheAccountOf(User user) {
        return Task.where("{0} registers " + user + " through the API", actor -> {
            canCallTheApi(actor);
            if (user.isProvider()) {
                actor.attemptsTo(Post.to("/api/v1/providers").with(request -> request.contentType(ContentType.JSON)
                        .body(Map.of("fullName", user.getFullName(), "email", user.getEmail(),
                                "cellphone", user.getCellphone(), "password", user.getPassword(),
                                "businessName", user.getBusinessName()))));
            } else {
                actor.attemptsTo(Post.to("/api/v1/users").with(request -> request.contentType(ContentType.JSON)
                        .body(Map.of("fullName", user.getFullName(), "email", user.getEmail(),
                                "cellphone", user.getCellphone(), "password", user.getPassword()))));
            }
            expect(actor, 201, "registrar la cuenta");
            // el registro de cliente devuelve "id" y el de proveedor "userId"
            String id = last(actor).jsonPath().getString(user.isProvider() ? "userId" : "id");
            actor.remember(Memory.USER, user);
            actor.remember(Memory.USER_ID, id);
            ScenarioContext.remember("userId:" + actor.getName(), id);
            actor.attemptsTo(Post.to("/api/v1/auth/login").with(request -> request.contentType(ContentType.JSON)
                    .body(Map.of("email", user.getEmail(), "password", user.getPassword()))));
            expect(actor, 200, "iniciar sesion");
            actor.remember(Memory.TOKEN, last(actor).jsonPath().getString("token"));
        });
    }

    // negocio con un servicio de 60 min y un recurso que atiende de 08:00 a 17:00 todos los dias
    public static Performable prepareABookableService(String serviceName, String resourceName) {
        return Task.where("{0} prepares the service " + serviceName + " through the API", actor -> {
            User provider = actor.recall(Memory.USER);
            String token = actor.recall(Memory.TOKEN);
            actor.attemptsTo(Get.resource("/api/v1/providers/me").with(request -> request.auth().oauth2(token)));
            expect(actor, 200, "consultar el negocio");
            String businessId = last(actor).jsonPath().getString("businesses[0].id");

            actor.attemptsTo(Post.to("/api/v1/businesses/" + businessId + "/resources").with(request -> request
                    .auth().oauth2(token).contentType(ContentType.JSON).body(Map.of("name", resourceName, "type", "SALA"))));
            expect(actor, 201, "crear el recurso");
            String resourceId = last(actor).jsonPath().getString("id");

            List<Map<String, Object>> days = IntStream.rangeClosed(1, 7)
                    .mapToObj(day -> Map.<String, Object>of("dayOfWeek", day,
                            "ranges", List.of(Map.of("start", OPENS, "end", CLOSES))))
                    .toList();
            actor.attemptsTo(Put.to("/api/v1/resources/" + resourceId + "/availability").with(request -> request
                    .auth().oauth2(token).contentType(ContentType.JSON).body(Map.of("days", days))));
            expect(actor, 200, "definir el horario");

            actor.attemptsTo(Post.to("/api/v1/businesses/" + businessId + "/services").with(request -> request
                    .auth().oauth2(token).contentType(ContentType.JSON)
                    .body(Map.of("name", serviceName, "durationMinutes", DURATION, "priceCop", PRICE))));
            expect(actor, 201, "crear el servicio");
            String serviceId = last(actor).jsonPath().getString("id");

            actor.attemptsTo(Put.to("/api/v1/services/" + serviceId + "/resources").with(request -> request
                    .auth().oauth2(token).contentType(ContentType.JSON).body(Map.of("resourceIds", List.of(resourceId)))));
            expect(actor, 200, "asignar el recurso");

            actor.remember(Memory.BOOKABLE_SERVICE, new BookableService(businessId, provider.getBusinessName(), serviceId,
                    serviceName, resourceId, resourceName, DURATION, PRICE));
        });
    }

    public static Performable bookTheService(BookableService service, LocalDate date, String startTime) {
        return Task.where("{0} books " + service + " on " + date + " at " + startTime + " through the API", actor -> {
            String token = actor.recall(Memory.TOKEN);
            String endTime = LocalTime.parse(startTime).plusMinutes(service.getDurationMinutes()).toString();
            actor.attemptsTo(Post.to("/api/v1/bookings").with(request -> request.auth().oauth2(token)
                    .contentType(ContentType.JSON).body(Map.of("serviceId", service.getServiceId(),
                            "date", date.toString(), "startTime", startTime, "endTime", endTime))));
            expect(actor, 201, "crear la reserva");
            actor.remember(Memory.BOOKING_ID, last(actor).jsonPath().getString("id"));
            actor.remember(Memory.BOOKING_DATE, date);
            actor.remember(Memory.BOOKING_TIME, startTime);
        });
    }

    public static Performable cancelTheBooking(String bookingId) {
        return Task.where("{0} cancels the booking through the API", actor -> {
            String token = actor.recall(Memory.TOKEN);
            actor.attemptsTo(Post.to("/api/v1/bookings/" + bookingId + "/cancellation").with(request -> request
                    .auth().oauth2(token).contentType(ContentType.JSON).body("{}")));
            expect(actor, 200, "cancelar la reserva");
        });
    }

    private static void canCallTheApi(Actor actor) {
        if (actor.abilityTo(CallAnApi.class) == null) {
            actor.can(CallAnApi.at(AppConfig.apiUrl()));
        }
    }

    private static Response last(Actor actor) {
        return LastResponse.received().answeredBy(actor);
    }

    private static void expect(Actor actor, int status, String what) {
        Response response = last(actor);
        if (response.statusCode() != status) {
            throw new TestDataNotPreparedError("no se pudo " + what + ": HTTP " + response.statusCode() + " "
                    + response.asString());
        }
    }
}
