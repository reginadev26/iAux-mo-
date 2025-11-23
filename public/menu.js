// Menu management
class MenuManager {
    constructor() {
        this.database = firebase.database();
    }

    // Get all menu items
    getMenuItems(callback) {
        this.database.ref('menu').on('value', (snapshot) => {
            callback(snapshot.val());
        });
    }

    // Add menu item (admin only)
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

    // Update menu item (admin only)
    async updateMenuItem(menuId, menuData) {
        try {
            await this.database.ref('menu/' + menuId).update(menuData);
        } catch (error) {
            throw error;
        }
    }

    // Delete menu item (admin only)
    async deleteMenuItem(menuId) {
        try {
            await this.database.ref('menu/' + menuId).remove();
        } catch (error) {
            throw error;
        }
    }
}

// Create global instance
const menuManager = new MenuManager();