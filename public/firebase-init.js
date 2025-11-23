// Firebase initialization script
// This file ensures Firebase is properly initialized before other scripts run
// Note: firebase-config.js must be loaded before this file

// Verify database connection
try {
    const dbRef = firebase.database().ref('.info/connected');
    dbRef.on('value', (snap) => {
        if (snap.val() === true) {
            console.log('Connected to Firebase Database');
        } else {
            console.log('Not connected to Firebase Database');
        }
    });
} catch (err) {
    console.error('Error verifying Firebase DB connection:', err);
}
