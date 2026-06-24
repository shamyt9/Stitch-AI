export interface BrowserCoordinates {
    latitude: number;
    longitude: number;
}

export function getBrowserLocation(options?: {
    enableHighAccuracy?: boolean;
    timeout?: number;
    maximumAge?: number;
}): Promise<BrowserCoordinates> {
    if (!navigator.geolocation) {
        return Promise.reject(
            new Error('Current location is not supported in this browser.'),
        );
    }

    return new Promise((resolve, reject) => {
        const handleSuccess = (position: GeolocationPosition) => {
            resolve({
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
            });
        };

        const handleError = (error: GeolocationPositionError) => {
            if (error.code === error.PERMISSION_DENIED) {
                reject(new Error('Location permission denied.'));
                return;
            }

            if (error.code === error.TIMEOUT) {
                reject(new Error('Location request timed out.'));
                return;
            }

            reject(new Error('Unable to fetch current location.'));
        };

        const runRequest = () => {
            navigator.geolocation.getCurrentPosition(
                handleSuccess,
                handleError,
                {
                    enableHighAccuracy: options?.enableHighAccuracy ?? true,
                    timeout: options?.timeout ?? 10000,
                    maximumAge: options?.maximumAge ?? 0,
                },
            );
        };

        if (navigator.permissions?.query) {
            navigator.permissions
                .query({ name: 'geolocation' })
                .then((permission) => {
                    if (permission.state === 'denied') {
                        reject(new Error('Location permission denied.'));
                        return;
                    }

                    runRequest();
                })
                .catch(() => runRequest());
            return;
        }

        runRequest();
    });
}

export function formatDistance(distanceMeters: number): string {
    if (!Number.isFinite(distanceMeters) || distanceMeters < 0) {
        return '0 m';
    }

    if (distanceMeters < 1000) {
        return `${Math.round(distanceMeters)} m`;
    }

    return `${(distanceMeters / 1000).toFixed(distanceMeters < 10000 ? 1 : 0)} km`;
}
