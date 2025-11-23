// Reservations management
class ReservationsManager {
    constructor() {
        this.database = firebase.database();
    }

    // Create new reservation
    async createReservation(reservationData) {
        try {
            const newReservationRef = this.database.ref('reservations').push();
            await newReservationRef.set({
                id: newReservationRef.key,
                ...reservationData,
                created_at: new Date().toISOString()
            });
            return newReservationRef.key;
        } catch (error) {
            throw error;
        }
    }

    // Get user's reservations
    getUserReservations(studentId, callback) {
        this.database.ref('reservations')
            .orderByChild('student_id')
            .equalTo(studentId)
            .on('value', (snapshot) => {
                callback(snapshot.val());
            });
    }

    // Get all reservations (for admin)
    getAllReservations(callback) {
        this.database.ref('reservations').on('value', (snapshot) => {
            callback(snapshot.val());
        });
    }

    // Update reservation status
    async updateReservationStatus(reservationId, status) {
        try {
            await this.database.ref('reservations/' + reservationId).update({
                status: status,
                updated_at: new Date().toISOString()
            });
        } catch (error) {
            throw error;
        }
    }

    // Check if user has active reservation
    async hasActiveReservation(studentId) {
        try {
            const snapshot = await this.database.ref('reservations')
                .orderByChild('student_id')
                .equalTo(studentId)
                .once('value');
            
            const reservations = snapshot.val();
            if (reservations) {
                for (let reservation of Object.values(reservations)) {
                    if (['pending', 'confirmed', 'preparing', 'ready'].includes(reservation.status)) {
                        return true;
                    }
                }
            }
            return false;
        } catch (error) {
            console.error('Error checking active reservation:', error);
            return false;
        }
    }
}

// Create global instance
const reservationsManager = new ReservationsManager();