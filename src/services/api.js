import { getData, saveData, removeData } from './db';

// 1. HARDCODE THE ADMIN HERE
const ADMIN_EMAIL = "admin@ulab.edu.bd";
const ADMIN_PASSWORD = "admin123";

// --- AUTHENTICATION ---

export const loginUser = async (email, password) => {
  // Check if it's the Admin
  if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
    const adminUser = {
      id: "admin-001",
      name: "System Admin",
      email: ADMIN_EMAIL,
      role: "admin",
    };
    saveData('cc_currentUser', adminUser);
    return adminUser;
  }

  // Otherwise, check normal users
  const users = getData('cc_users') || [];
  const user = users.find(u => u.email === email && u.password === password);
  
  if (!user) {
    throw new Error("Invalid email or password.");
  }
  
  const regularUser = { ...user, role: "student" };
  saveData('cc_currentUser', regularUser);
  return regularUser;
};

export const registerUser = async (userData) => {
  const users = getData('cc_users') || [];
  
  if (users.find(u => u.email === userData.email)) {
    throw new Error("An account with this email already exists.");
  }

  const newUser = { ...userData, id: Date.now().toString() };
  users.push(newUser);
  saveData('cc_users', users);
  
  return newUser;
};

export const logoutUser = () => {
  removeData('cc_currentUser');
};

export const getCurrentUser = () => {
  return getData('cc_currentUser');
};

// --- ITEMS ---

export const getItems = async () => {
  return getData('cc_items') || [];
};

export const addItem = async (itemData) => {
  const items = getData('cc_items') || [];
  const newItem = { 
    ...itemData, 
    id: Date.now().toString(), 
    status: 'available',
    createdAt: new Date().toISOString()
  };
  
  items.push(newItem);
  saveData('cc_items', items);
  return newItem;
};

export const updateItemStatus = async (itemId, newStatus) => {
  const items = getData('cc_items') || [];
  const itemIndex = items.findIndex(i => i.id === itemId);
  
  if (itemIndex > -1) {
    items[itemIndex].status = newStatus;
    saveData('cc_items', items);
    return items[itemIndex];
  }
  throw new Error("Item not found");
};

// --- REQUESTS ---

export const getRequests = async () => {
  return getData('cc_requests') || [];
};

export const createRequest = async (requestData) => {
  const requests = getData('cc_requests') || [];
  const newRequest = {
    ...requestData,
    id: Date.now().toString(),
    status: 'pending',
    createdAt: new Date().toISOString()
  };
  
  requests.push(newRequest);
  saveData('cc_requests', requests);
  return newRequest;
};

export const updateRequestStatus = async (requestId, newStatus) => {
  const requests = getData('cc_requests') || [];
  const reqIndex = requests.findIndex(r => r.id === requestId);
  
  if (reqIndex > -1) {
    requests[reqIndex].status = newStatus;
    saveData('cc_requests', requests);
    return requests[reqIndex];
  }
  throw new Error("Request not found");
};