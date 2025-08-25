// Arquivo: assets/js/storage.js
export const Storage = {
    get(key) {
        try {
            const data = localStorage.getItem(key);
            return JSON.parse(data);
        } catch (error) {
            console.error(`Error getting key "${key}" from localStorage:`, error);
            return null;
        }
    },
    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (error) {
            console.error(`Error setting key "${key}" to localStorage:`, error);
        }
    },
    remove(key) {
        localStorage.removeItem(key);
    }
};