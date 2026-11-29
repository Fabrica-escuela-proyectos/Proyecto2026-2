package co.edu.udea.certificacion.reservas.models;

public class User {

    private final String fullName;
    private final String email;
    private final String cellphone;
    private final String password;
    private final String businessName;

    public User(String fullName, String email, String cellphone, String password, String businessName) {
        this.fullName = fullName;
        this.email = email;
        this.cellphone = cellphone;
        this.password = password;
        this.businessName = businessName;
    }

    public String getFullName() {
        return fullName;
    }

    public String getEmail() {
        return email;
    }

    public String getCellphone() {
        return cellphone;
    }

    public String getPassword() {
        return password;
    }

    public String getBusinessName() {
        return businessName;
    }

    public boolean isProvider() {
        return businessName != null;
    }

    public User withPassword(String otherPassword) {
        return new User(fullName, email, cellphone, otherPassword, businessName);
    }

    public User withEmail(String otherEmail) {
        return new User(fullName, otherEmail, cellphone, password, businessName);
    }

    // sin la contrasena: este texto termina en el reporte de Serenity
    @Override
    public String toString() {
        return fullName + " <" + email + ">";
    }
}
