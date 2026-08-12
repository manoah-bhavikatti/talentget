import { useEffect, useState, useCallback } from 'react';
import api from '@/lib/api';

const VAPID_STORAGE_KEY = 'pwa_push_subscribed';

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length) as Uint8Array<ArrayBuffer>;
    for (let i = 0; i < rawData.length; ++i) {
        outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
}

export function usePushNotifications() {
    const [isSupported, setIsSupported] = useState(false);
    const [isSubscribed, setIsSubscribed] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [permission, setPermission] = useState<NotificationPermission>('default');

    useEffect(() => {
        const supported = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
        setIsSupported(supported);
        if (supported) {
            setPermission(Notification.permission);
            setIsSubscribed(localStorage.getItem(VAPID_STORAGE_KEY) === 'true');
        }
    }, []);

    const registerServiceWorker = useCallback(async () => {
        if (!isSupported) return null;
        try {
            let registration = await navigator.serviceWorker.getRegistration('/sw.js');
            if (!registration) {
                registration = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
                console.log('[PWA] Service worker registered');
            }
            return registration;
        } catch (error) {
            console.error('[PWA] SW registration failed:', error);
            return null;
        }
    }, [isSupported]);

    const subscribe = useCallback(async () => {
        if (!isSupported || isLoading) return;
        setIsLoading(true);
        try {
            // Request permission
            const perm = await Notification.requestPermission();
            setPermission(perm);
            if (perm !== 'granted') {
                console.log('[PWA] Notification permission denied');
                return;
            }

            // Get VAPID public key from server
            const keyRes = await api.get('/notifications/vapid-public-key');
            const vapidPublicKey = keyRes.data.data.publicKey;

            // Register SW
            const registration = await registerServiceWorker();
            if (!registration) return;

            // Wait for SW to be ready
            await navigator.serviceWorker.ready;

            // Create push subscription
            const subscription = await registration.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
            });

            // Send subscription to our server
            await api.post('/notifications/subscribe', {
                endpoint: subscription.endpoint,
                keys: {
                    p256dh: btoa(String.fromCharCode(...new Uint8Array(subscription.getKey('p256dh')!))),
                    auth: btoa(String.fromCharCode(...new Uint8Array(subscription.getKey('auth')!))),
                },
            });

            setIsSubscribed(true);
            localStorage.setItem(VAPID_STORAGE_KEY, 'true');
            console.log('[PWA] Push subscription created');
        } catch (error) {
            console.error('[PWA] Push subscription failed:', error);
        } finally {
            setIsLoading(false);
        }
    }, [isSupported, isLoading, registerServiceWorker]);

    const unsubscribe = useCallback(async () => {
        if (!isSupported || isLoading) return;
        setIsLoading(true);
        try {
            const registration = await navigator.serviceWorker.getRegistration('/sw.js');
            if (registration) {
                const subscription = await registration.pushManager.getSubscription();
                if (subscription) {
                    await api.post('/notifications/unsubscribe', { endpoint: subscription.endpoint });
                    await subscription.unsubscribe();
                }
            }
            setIsSubscribed(false);
            localStorage.removeItem(VAPID_STORAGE_KEY);
            console.log('[PWA] Push subscription removed');
        } catch (error) {
            console.error('[PWA] Unsubscribe failed:', error);
        } finally {
            setIsLoading(false);
        }
    }, [isSupported, isLoading]);

    // Auto-register SW on mount
    useEffect(() => {
        if (isSupported) registerServiceWorker();
    }, [isSupported, registerServiceWorker]);

    return { isSupported, isSubscribed, isLoading, permission, subscribe, unsubscribe };
}
