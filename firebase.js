// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAaUlBSa8GohQxm24nT17T9Zdvb0fAztoY",
  authDomain: "seller1-e91d9.firebaseapp.com",
  databaseURL: "https://seller1-e91d9-default-rtdb.firebaseio.com",
  projectId: "seller1-e91d9",
  storageBucket: "seller1-e91d9.firebasestorage.app",
  messagingSenderId: "773506376444",
  appId: "1:773506376444:web:df5e7d4b51d8eb8e7ced79"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const database = firebase.database();
const auth = firebase.auth();

// Authorization rules for protected files
const FILE_PERMISSIONS = {
  "kitchen.html": ["your.email@gmail.com", "friend1@gmail.com"],
  "admin.html": ["your.email@gmail.com", "friend1@gmail.com"],
  "settings.html": ["your.email@gmail.com", "friend1@gmail.com"],
  "statistics.html": ["your.email@gmail.com", "friend1@gmail.com"],
  "finance.html": ["your.email@gmail.com", "friend1@gmail.com", "friend2@gmail.com"]
};

const firebaseService = {
  // ======================
  // Authentication Methods
  // ======================
  signInWithGoogle: async () => {
    const provider = new firebase.auth.GoogleAuthProvider();
    try {
      const result = await auth.signInWithPopup(provider);
      return {
        success: true,
        user: result.user
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  },

  signOut: async () => {
    try {
      await auth.signOut();
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  },

  getCurrentUser: () => auth.currentUser,

  onAuthStateChanged: (callback) => auth.onAuthStateChanged(callback),

  checkFileAccess: (filename) => {
    const user = auth.currentUser;
    if (!user || !user.email) return false;
    return FILE_PERMISSIONS[filename]?.includes(user.email) || false;
  },

  // ======================
  // Database Methods
  // ======================
  
  // Menu Items
  fetchMenu: (callback) => {
    database.ref('menu').on('value', (snapshot) => {
      callback(snapshot.val());
    });
  },

  addMenuItem: async (item) => {
    try {
      const newItemRef = database.ref('menu').push();
      const timestamp = firebase.database.ServerValue.TIMESTAMP;
      await newItemRef.set({
        ...item,
        createdAt: timestamp,
        updatedAt: timestamp
      });
      return { success: true, id: newItemRef.key };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  updateMenuItem: async (itemId, item) => {
    try {
      await database.ref(`menu/${itemId}`).update({
        ...item,
        updatedAt: firebase.database.ServerValue.TIMESTAMP
      });
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  deleteMenuItem: async (itemId) => {
    try {
      await database.ref(`menu/${itemId}`).remove();
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Orders
  placeOrder: async (order) => {
    try {
      const newOrderRef = database.ref('orders').push();
      await newOrderRef.set({
        ...order,
        timestamp: firebase.database.ServerValue.TIMESTAMP,
        status: 'pending',
        total: order.items.reduce((sum, item) => sum + (item.price * item.quantity), 0)
      });
      return { success: true, id: newOrderRef.key };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  fetchOrders: (callback) => {
    database.ref('orders').on('value', (snapshot) => {
      callback(snapshot.val());
    });
  },

  updateOrderStatus: async (orderId, status) => {
    try {
      await database.ref(`orders/${orderId}`).update({ 
        status: status,
        updatedAt: firebase.database.ServerValue.TIMESTAMP 
      });
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  getCompletedOrders: (callback) => {
    database.ref('orders')
      .orderByChild('status')
      .equalTo('completed')
      .on('value', (snapshot) => {
        callback(snapshot.val());
      });
  },

  // Categories
  fetchCategories: (callback) => {
    database.ref('categories').on('value', (snapshot) => {
      callback(snapshot.val());
    });
  },

  addCategory: async (category) => {
    try {
      const newCategoryRef = database.ref('categories').push();
      await newCategoryRef.set(category);
      return { success: true, id: newCategoryRef.key };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Tables
  fetchTables: (callback) => {
    database.ref('tables').on('value', (snapshot) => {
      callback(snapshot.val());
    });
  },

// Finance
fetchSpendings: (callback) => {
  database.ref('spendings').on('value', (snapshot) => {
    callback(snapshot.val());
  });
},

addSpending: async (spending) => {
  try {
    const newSpendingRef = database.ref('spendings').push();
    await newSpendingRef.set({
      ...spending,
      timestamp: firebase.database.ServerValue.TIMESTAMP
    });
    return { success: true, id: newSpendingRef.key };
  } catch (error) {
    return { success: false, error: error.message };
  }
},  // <-- Make sure this comma exists!

// ======================
// Spending Categories
// ======================

fetchSpendingCategories: (callback) => {
  database.ref('spendingCategories').on('value', (snapshot) => {
    callback(snapshot.val());
  });
},

addSpendingCategory: async (categoryName) => {
  try {
    const newCategoryRef = database.ref('spendingCategories').push();
    await newCategoryRef.set({
      name: categoryName,
      createdAt: firebase.database.ServerValue.TIMESTAMP
    });
    return { success: true, id: newCategoryRef.key };
  } catch (error) { 
    return { success: false, error: error.message };
  }
},

updateSpendingCategory: async (categoryId, category) => {
  try {
    await database.ref(`spendingCategories/${categoryId}`).update(category);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
},

deleteSpendingCategory: async (categoryId) => {
  try {
    await database.ref(`spendingCategories/${categoryId}`).remove();
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
},

// ======================
// Don't forget to add deleteSpending too!
// ======================

deleteSpending: async (spendingId) => {
  try {
    await database.ref(`spendings/${spendingId}`).remove();
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
},

// Helper function to process Firebase timestamps
processTimestamp: (firebaseTimestamp) => {
  if (!firebaseTimestamp) return Date.now();
  if (typeof firebaseTimestamp === 'number') return firebaseTimestamp;
  if (firebaseTimestamp.toDate) return firebaseTimestamp.toDate().getTime();
  return new Date(firebaseTimestamp).getTime();
  }
};

// Enhanced Chart Data Functions
const chartService = {
  loadProfitData: (days = 30) => {
    return new Promise((resolve) => {
      firebaseService.getCompletedOrders((orders) => {
        firebaseService.fetchSpendings((spendings) => {
          const now = Date.now();
          const currentPeriodStart = days > 0 ? now - (days * 24 * 60 * 60 * 1000) : 0;
          
          let currentEarnings = 0;
          let dailyEarnings = {};
          let currentSpendings = 0;
          let dailySpendings = {};

          // Process orders
          if (orders) {
            Object.values(orders).forEach(order => {
              const orderTime = firebaseService.processTimestamp(order.timestamp);
              if (days === 0 || orderTime >= currentPeriodStart) {
                const orderDate = new Date(orderTime).toISOString().split('T')[0];
                const orderTotal = order.total || 0;
                
                currentEarnings += orderTotal;
                dailyEarnings[orderDate] = (dailyEarnings[orderDate] || 0) + orderTotal;
              }
            });
          }

          // Process spendings
          if (spendings) {
            Object.values(spendings).forEach(spending => {
              const spendingTime = firebaseService.processTimestamp(spending.timestamp);
              if (days === 0 || spendingTime >= currentPeriodStart) {
                const spendingDate = new Date(spendingTime).toISOString().split('T')[0];
                const amount = parseFloat(spending.amount) || 0;
                
                currentSpendings += amount;
                dailySpendings[spendingDate] = (dailySpendings[spendingDate] || 0) + amount;
              }
            });
          }

          const currentProfit = currentEarnings - currentSpendings;
          const profitMargin = currentEarnings > 0 ? (currentProfit / currentEarnings) : 0;

          resolve({
            earnings: currentEarnings,
            spendings: currentSpendings,
            profit: currentProfit,
            margin: profitMargin,
            dailyEarnings,
            dailySpendings
          });
        });
      });
    });
  },

  loadGrossEarningsData: (days = 30) => {
    return new Promise((resolve) => {
      firebaseService.getCompletedOrders((orders) => {
        const now = Date.now();
        const currentPeriodStart = days > 0 ? now - (days * 24 * 60 * 60 * 1000) : 0;
        
        let revenue = 0;
        let orderCount = 0;
        let items = {};
        let transactions = [];
        let dailyRevenue = {};

        if (orders) {
          Object.values(orders).forEach(order => {
            const orderTime = firebaseService.processTimestamp(order.timestamp);
            if (days === 0 || orderTime >= currentPeriodStart) {
              const orderDate = new Date(orderTime).toISOString().split('T')[0];
              const orderTotal = order.total || 0;
              
              revenue += orderTotal;
              orderCount++;
              
              // Track items sold
              if (order.items) {
                order.items.forEach(item => {
                  items[item.name] = (items[item.name] || 0) + (item.quantity || 1);
                });
              }
              
           // Add to transactions
transactions.push({
  date: new Date(orderTime).toLocaleDateString(),
  id: order.id || order.key || 'N/A', // Try both id and key properties
  amount: orderTotal.toFixed(2), // Format to 2 decimal places
  items: order.items 
    ? order.items
        .filter(i => i && i.name) // Filter out invalid items
        .map(i => `${i.name || 'Unknown'} (${i.quantity || 1}x)`)
        .join(', ')
    : 'No items',
  table: order.tableNumber || order.table || 'Takeout', // Multiple possible field names
  status: order.status || 'unknown'
});
              
              // Track daily revenue
              dailyRevenue[orderDate] = (dailyRevenue[orderDate] || 0) + orderTotal;
            }
          });
        }

        // Find most popular item
        let popularItem = { name: '-', count: 0 };
        Object.entries(items).forEach(([name, count]) => {
          if (count > popularItem.count) {
            popularItem = { name, count };
          }
        });

        resolve({
          revenue,
          orderCount,
          avgOrderValue: orderCount > 0 ? revenue / orderCount : 0,
          popularItem,
          transactions,
          dailyRevenue
        });
      });
    });
  }
};

// Initialize the app with proper error handling
function initApp() {
  // Monitor connection state
  database.ref('.info/connected').on('value', (snapshot) => {
    if (snapshot.val() === true) {
      console.log('Connected to Firebase');
    } else {
      console.warn('Not connected to Firebase');
    }
  });

  // Set up real-time listeners for updates
  const connectedRef = database.ref('.info/connected');
  connectedRef.on('value', (snapshot) => {
    if (snapshot.val() === true) {
      console.log('Firebase connection established');
      // Set up your real-time listeners here
    }
  });
}

// Start the app when DOM is ready
document.addEventListener('DOMContentLoaded', initApp);

// Export services for modular use
export { firebaseService, chartService };