package co.edu.udea.certificacion.reservas.models;

public class BookableService {

    private final String businessId;
    private final String businessName;
    private final String serviceId;
    private final String serviceName;
    private final String resourceId;
    private final String resourceName;
    private final int durationMinutes;
    private final long priceCop;

    public BookableService(String businessId, String businessName, String serviceId, String serviceName,
                           String resourceId, String resourceName, int durationMinutes, long priceCop) {
        this.businessId = businessId;
        this.businessName = businessName;
        this.serviceId = serviceId;
        this.serviceName = serviceName;
        this.resourceId = resourceId;
        this.resourceName = resourceName;
        this.durationMinutes = durationMinutes;
        this.priceCop = priceCop;
    }

    public String getBusinessId() {
        return businessId;
    }

    public String getBusinessName() {
        return businessName;
    }

    public String getServiceId() {
        return serviceId;
    }

    public String getServiceName() {
        return serviceName;
    }

    public String getResourceId() {
        return resourceId;
    }

    public String getResourceName() {
        return resourceName;
    }

    public int getDurationMinutes() {
        return durationMinutes;
    }

    public long getPriceCop() {
        return priceCop;
    }

    @Override
    public String toString() {
        return serviceName + " en " + businessName;
    }
}
