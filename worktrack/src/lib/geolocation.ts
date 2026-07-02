export type GeoResult = { lat: number; lng: number };

export function captureLocation(): Promise<GeoResult> {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) {
      reject(new Error("Location services are not available on this device."));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => reject(new Error("Location permission is required to mark attendance. Please allow access and try again.")),
      { enableHighAccuracy: true, timeout: 10_000 }
    );
  });
}
