export const OfflineManager = {
    QUEUE_KEY: 'oxygen_offline_queue',

    getQueue() {
        try {
            return JSON.parse(localStorage.getItem(this.QUEUE_KEY) || '[]');
        } catch {
            return [];
        }
    },

    addToQueue(action) {
        const queue = this.getQueue();
        // Action: { type: 'REGISTER' | 'UPDATE', data: {...}, id: uuid(), timestamp: ISO }
        const event = {
            ...action,
            id: crypto.randomUUID(),
            timestamp: new Date().toISOString()
        };
        queue.push(event);
        localStorage.setItem(this.QUEUE_KEY, JSON.stringify(queue));
        return event;
    },

    async sync() {
        const queue = this.getQueue();
        if (queue.length === 0) return { success: true, count: 0 };

        try {
            const response = await fetch('/api/sync', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(queue)
            });

            if (!response.ok) {
                throw new Error('Sync failed');
            }

            const result = await response.json();
            console.log('Sync result:', result);

            // If successful, clear queue or remove processed items
            // For simplicity in this critically reliable app, we clear only if server says OK for all
            // Or we can rely on result. In this impl, we assume full batch success or we retry all.
            // A better robust way is to remove only successful ones, but let's clear all for now if 200 OK.
            localStorage.removeItem(this.QUEUE_KEY);
            return { success: true, count: queue.length };
        } catch (err) {
            console.error('Offline sync failed:', err);
            return { success: false, error: err.message };
        }
    }
};
