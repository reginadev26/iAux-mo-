// Initialize sample menu data
function initializeMenuData() {
    const database = firebase.database();
    
    const menuItems = {
        menu1: {
            id: 'menu1',
            name: 'Chicken Adobo',
            description: 'Traditional Filipino chicken adobo with rice',
            price: 65.00,
            category: 'main course',
            is_available: true,
            created_at: new Date().toISOString()
        },
        menu2: {
            id: 'menu2',
            name: 'Beef Sinigang',
            description: 'Sour beef soup with vegetables',
            price: 75.00,
            category: 'main course',
            is_available: true,
            created_at: new Date().toISOString()
        },
        menu3: {
            id: 'menu3',
            name: 'Pork Sisig',
            description: 'Sizzling pork sisig with egg',
            price: 80.00,
            category: 'main course',
            is_available: true,
            created_at: new Date().toISOString()
        },
        menu4: {
            id: 'menu4',
            name: 'Fish Tinola',
            description: 'Fish ginger soup with vegetables',
            price: 60.00,
            category: 'main course',
            is_available: true,
            created_at: new Date().toISOString()
        },
        menu5: {
            id: 'menu5',
            name: 'Vegetable Lumpia',
            description: 'Fresh vegetable spring rolls',
            price: 45.00,
            category: 'appetizer',
            is_available: true,
            created_at: new Date().toISOString()
        },
        menu6: {
            id: 'menu6',
            name: 'Halo-Halo',
            description: 'Mixed fruits and beans with ice cream',
            price: 55.00,
            category: 'dessert',
            is_available: true,
            created_at: new Date().toISOString()
        },
        menu7: {
            id: 'menu7',
            name: 'Iced Tea',
            description: 'Refreshing iced tea',
            price: 25.00,
            category: 'beverage',
            is_available: true,
            created_at: new Date().toISOString()
        },
        menu8: {
            id: 'menu8',
            name: 'Fresh Orange Juice',
            description: 'Freshly squeezed orange juice',
            price: 35.00,
            category: 'beverage',
            is_available: true,
            created_at: new Date().toISOString()
        }
    };

    // Add menu items to Firebase and return the promise so callers can await it
    return database.ref('menu').set(menuItems)
        .then(() => {
            console.log('Menu data initialized successfully!');
            // keep alert but also return
            try { alert('Menu data has been initialized! You can now see the menu.'); } catch(e) {}
            return true;
        })
        .catch((error) => {
            console.error('Error initializing menu data:', error);
            throw error;
        });
}

// Function to check if menu exists and initialize if not
function checkAndInitializeMenu() {
    const database = firebase.database();
    
    database.ref('menu').once('value')
        .then((snapshot) => {
            if (!snapshot.exists()) {
                console.log('No menu data found. Initializing...');
                initializeMenuData();
            } else {
                console.log('Menu data already exists');
            }
        })
        .catch((error) => {
            console.error('Error checking menu data:', error);
        });
}

// Initialize when page loads (add this to admin.html)
function initializeSystemData() {
    checkAndInitializeMenu();
}