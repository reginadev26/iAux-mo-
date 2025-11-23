// ==================== AUTH MANAGER ====================
class AuthManager {
    constructor() {
        this.currentUser = null;
        this.database = firebase.database();
    }

    async register(studentId, name, email, password, role = 'student') {
        try {
            console.log('Starting registration for:', studentId);
            
            // Check if student ID already exists
            const userExists = await this.checkStudentIdExists(studentId);
            if (userExists) {
                throw new Error('ID Number already registered');
            }

            // Create user with email and password
            const userCredential = await firebase.auth().createUserWithEmailAndPassword(email, password);
            const user = userCredential.user;

            // Save user data to Realtime Database
            await this.database.ref('users/' + studentId).set({
                student_id: studentId,
                name: name,
                email: email,
                role: role || 'student',
                created_at: new Date().toISOString()
            });

            console.log('User registered successfully:', studentId);
            return user;
        } catch (error) {
            console.error('Registration error:', error);
            throw error;
        }
    }

    async login(email, password) {
        try {
            console.log('Attempting login for:', email);
            const userCredential = await firebase.auth().signInWithEmailAndPassword(email, password);
            console.log('Login successful');
            return userCredential.user;
        } catch (error) {
            console.error('Login error:', error);
            throw error;
        }
    }

    async logout() {
        try {
            await firebase.auth().signOut();
            window.location.href = 'login.html';
        } catch (error) {
            console.error('Logout error:', error);
        }
    }

    async checkStudentIdExists(studentId) {
        try {
            const snapshot = await this.database.ref('users/' + studentId).once('value');
            return snapshot.exists();
        } catch (error) {
            console.error('Error checking student ID:', error);
            return false;
        }
    }

    async getCurrentUserData() {
        try {
            const user = firebase.auth().currentUser;
            if (!user) {
                console.log('No user signed in');
                return null;
            }

            // Find user by email in database
            const snapshot = await this.database.ref('users').orderByChild('email').equalTo(user.email).once('value');
            const users = snapshot.val();
            
            if (users) {
                const userData = Object.values(users)[0];
                this.currentUser = userData;
                console.log('User data loaded:', userData.name);
                return userData;
            }
            
            console.log('No user data found in database');
            return null;
        } catch (error) {
            console.error('Error getting user data:', error);
            return null;
        }
    }

    async isAdmin() {
        const userData = await this.getCurrentUserData();
        return userData && userData.role === 'admin';
    }
}

// ==================== MENU MANAGER ====================
class MenuManager {
    constructor() {
        this.database = firebase.database();
    }

    getMenuItems(callback) {
        console.log('MenuManager: Starting to fetch menu items...');
        try {
            this.database.ref('menu').on('value', (snapshot) => {
                console.log('MenuManager: Received database snapshot:', snapshot.exists() ? 'exists' : 'does not exist');
                const data = snapshot.val();
                console.log('MenuManager: Menu data:', data);
                callback(data);
            }, (error) => {
                console.error('MenuManager: Error fetching menu items:', error);
                // surface error to any debug panel if present
                try {
                    const debug = document.getElementById('debugOutput');
                    if (debug) {
                        debug.textContent += `\nMenuManager error: ${error && error.code ? error.code : error}`;
                    }
                } catch (e) {}
                callback(null);
            });
        } catch (error) {
            console.error('MenuManager: Exception while fetching menu:', error);
            callback(null);
        }
    }

    async addMenuItem(menuData) {
        try {
            const newMenuRef = this.database.ref('menu').push();
            await newMenuRef.set({
                id: newMenuRef.key,
                ...menuData,
                created_at: new Date().toISOString()
            });
            return newMenuRef.key;
        } catch (error) {
            throw error;
        }
    }

    async updateMenuItem(menuId, menuData) {
        try {
            await this.database.ref('menu/' + menuId).update(menuData);
        } catch (error) {
            throw error;
        }
    }

    async deleteMenuItem(menuId) {
        try {
            await this.database.ref('menu/' + menuId).remove();
        } catch (error) {
            throw error;
        }
    }
}

// ==================== RESERVATIONS MANAGER ====================
class ReservationsManager {
    constructor() {
        this.database = firebase.database();
    }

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

    getUserReservations(studentId, callback) {
        this.database.ref('reservations')
            .orderByChild('student_id')
            .equalTo(studentId)
            .on('value', (snapshot) => {
                callback(snapshot.val());
            });
    }

    getAllReservations(callback) {
        this.database.ref('reservations').on('value', (snapshot) => {
            callback(snapshot.val());
        });
    }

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

// ==================== CREATE GLOBAL INSTANCES ====================
const authManager = new AuthManager();
const menuManager = new MenuManager();
const reservationsManager = new ReservationsManager();

// ==================== AUTH STATE HANDLER ====================
firebase.auth().onAuthStateChanged((user) => {
    if (user) {
        // User is signed in
        const currentPath = window.location.pathname;
        const isPublicPage = currentPath.includes('login.html') || 
                            currentPath.includes('register.html') || 
                            currentPath === '/' || 
                            currentPath.endsWith('/');
        
        if (isPublicPage) {
            window.location.href = 'dashboard.html';
        }
    } else {
        // User is signed out
        const currentPath = window.location.pathname;
        const isProtectedPage = !currentPath.includes('login.html') && 
                               !currentPath.includes('register.html') && 
                               currentPath !== '/' && 
                               !currentPath.endsWith('/');
        
        if (isProtectedPage) {
            window.location.href = 'login.html';
        }
    }
});