// Google Maps directions link. No origin is sent, so Google uses the visitor's own current location.
export const directionsUrl = (cafe) => `https://www.google.com/maps/dir/?api=1&destination=${cafe.lat},${cafe.lng}`
