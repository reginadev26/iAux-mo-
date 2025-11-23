// Authentication Manager
class AuthManager {
    constructor() {
        this.currentUser = null;
        this.database = firebase.database();
    }

    // Register new user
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

    // Login student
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

    // Logout
    async logout() {
        try {
            await firebase.auth().signOut();
            window.location.href = 'login.html';
        } catch (error) {
            console.error('Logout error:', error);
        }
    }

    // Check if student ID exists
    async checkStudentIdExists(studentId) {
        try {
            const snapshot = await this.database.ref('users/' + studentId).once('value');
            return snapshot.exists();
        } catch (error) {
            console.error('Error checking student ID:', error);
            return false;
        }
    }

    // Get current user data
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

    // Check if user is admin
    async isAdmin() {
        const userData = await this.getCurrentUserData();
        return userData && userData.role === 'admin';
    }

    // Check auth state
    checkAuthState() {
        return new Promise((resolve) => {
            firebase.auth().onAuthStateChanged((user) => {
                if (user) {
                    console.log('User is signed in:', user.email);
                    resolve(user);
                } else {
                    console.log('User is signed out');
                    resolve(null);
                }
            });
        });
    }
}

// Create global instance
const authManager = new AuthManager();

// Global authentication state handler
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