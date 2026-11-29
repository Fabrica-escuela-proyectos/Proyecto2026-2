package co.edu.udea.certificacion.reservas.integrations;

import co.edu.udea.certificacion.reservas.exceptions.TestDataNotPreparedError;
import co.edu.udea.certificacion.reservas.models.User;
import co.edu.udea.certificacion.reservas.utils.AppConfig;
import org.mindrot.jbcrypt.BCrypt;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;

// el backend no deja crear administradores por la API (solo uno al arrancar con BOOTSTRAP_ADMIN_*),
// asi que el escenario del administrador crea su propia cuenta en la base de pruebas, sin MFA activo
public final class TestDatabase {

    private static final String INSERT_USER = "INSERT INTO users (full_name, email, phone_number, password_hash) "
            + "VALUES (?, ?, ?, ?) RETURNING id";
    private static final String GRANT_ADMIN = "INSERT INTO user_roles (user_id, role_id) "
            + "SELECT ?, id FROM roles WHERE name = 'ADMINISTRADOR'";

    private TestDatabase() {
    }

    public static String createAnAdministrator(User admin) {
        try (Connection db = DriverManager.getConnection(AppConfig.dbUrl(), AppConfig.dbUser(), AppConfig.dbPassword())) {
            db.setAutoCommit(false);
            String id;
            try (PreparedStatement insert = db.prepareStatement(INSERT_USER)) {
                insert.setString(1, admin.getFullName());
                insert.setString(2, admin.getEmail());
                insert.setString(3, admin.getCellphone());
                insert.setString(4, BCrypt.hashpw(admin.getPassword(), BCrypt.gensalt(10)));
                try (ResultSet created = insert.executeQuery()) {
                    created.next();
                    id = created.getString(1);
                }
            }
            try (PreparedStatement grant = db.prepareStatement(GRANT_ADMIN)) {
                grant.setObject(1, java.util.UUID.fromString(id));
                if (grant.executeUpdate() != 1) {
                    throw new TestDataNotPreparedError("no existe el rol ADMINISTRADOR en la base");
                }
            }
            db.commit();
            return id;
        } catch (SQLException e) {
            throw new TestDataNotPreparedError("no se pudo crear el administrador de prueba: " + e.getMessage());
        }
    }
}
