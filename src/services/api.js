import { getData, saveData, removeData } from './db';

const ADMIN_EMAIL = "admin@ulab.edu.bd";
const ADMIN_PASSWORD = "admin123";

export const loginUser = async (email, password) => {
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

export const getAllUsers = async () => {
  return getData('cc_users') || [];
};

// Borrowing
export const getItems = async () => {
  const items = getData('cc_items') || [];
  return items.filter(i => i.status === 'available'); 
};

export const addItem = async (itemData) => {
  const items = getData('cc_items') || [];
  const newItem = { 
    ...itemData, 
    id: Date.now().toString(), 
    status: 'pending',
    createdAt: new Date().toISOString()
  };
  
  items.push(newItem);
  saveData('cc_items', items);
  return newItem;
};

// UPDATED: Now deletes from Borrow, Q&A, and Market as well!
export const deleteItem = async (itemId) => {
  // Delete from Borrow Items
  const items = getData('cc_items') || [];
  saveData('cc_items', items.filter(item => item.id !== itemId));

  // Delete from Q&A Questions
  const questions = getData('cc_questions') || [];
  saveData('cc_questions', questions.filter(q => q.id !== itemId));

  // Delete from Market Items
  const market = getData('cc_market') || [];
  saveData('cc_market', market.filter(m => m.id !== itemId));

  // Delete any borrow requests associated with this item
  const requests = getData('cc_requests') || [];
  saveData('cc_requests', requests.filter(req => req.itemId !== itemId));

  return true;
};

// BORROW REQUESTS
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

// Q&A FUNCTIONS
export const getMarketItems = async () => {
  const market = getData('cc_market') || [];
  return market.filter(m => m.status === 'available'); 
};

export const addMarketItem = async (itemData) => {
  const market = getData('cc_market') || [];
  const newItem = { ...itemData, id: Date.now().toString(), status: 'pending' }; 
  market.unshift(newItem);
  saveData('cc_market', market);
  return newItem;
};

export const getQuestions = async () => {
  const questions = getData('cc_questions') || [];
  return questions.filter(q => q.status === 'published'); 
};

export const addQuestion = async (questionData) => {
  const questions = getData('cc_questions') || [];
  const newQuestion = { ...questionData, id: Date.now().toString(), status: 'pending' }; 
  questions.unshift(newQuestion);
  saveData('cc_questions', questions);
  return newQuestion;
};

// Contacting Seller
export const createMarketRequest = async (requestData) => {
  const requests = getData('cc_market_requests') || [];
  const newRequest = {
    ...requestData,
    id: Date.now().toString(),
    status: 'pending',
    createdAt: new Date().toISOString()
  };
  
  requests.push(newRequest);
  saveData('cc_market_requests', requests);
  return newRequest;
};

export const getMarketRequests = async () => {
  return getData('cc_market_requests') || [];
};

// ADMIN FUNCTIONS
export const getAdminData = async () => {
  const items = getData('cc_items') || [];
  const market = getData('cc_market') || [];
  const questions = getData('cc_questions') || [];

  const pendingItems = items.filter(i => i.status === 'pending');
  const pendingMarket = market.filter(m => m.status === 'pending');
  const pendingQuestions = questions.filter(q => q.status === 'pending');

  return { pendingItems, pendingMarket, pendingQuestions };
};

export const approvePost = async (type, id) => {
  if (type === 'borrow') {
    const items = getData('cc_items') || [];
    const item = items.find(i => i.id === id);
    if (item) item.status = 'available';
    saveData('cc_items', items);
  } 
  else if (type === 'market') {
    const market = getData('cc_market') || [];
    const item = market.find(m => m.id === id);
    if (item) item.status = 'available';
    saveData('cc_market', market);
  } 
  else if (type === 'qa') {
    const questions = getData('cc_questions') || [];
    const q = questions.find(q => q.id === id);
    if (q) q.status = 'published';
    saveData('cc_questions', questions);
  }
};

export const rejectPost = async (type, id) => {
  if (type === 'borrow') {
    const items = getData('cc_items') || [];
    saveData('cc_items', items.filter(i => i.id !== id));
  } 
  else if (type === 'market') {
    const market = getData('cc_market') || [];
    saveData('cc_market', market.filter(m => m.id !== id));
  } 
  else if (type === 'qa') {
    const questions = getData('cc_questions') || [];
    saveData('cc_questions', questions.filter(q => q.id !== id));
  }
};

export const addCommentToQuestion = async (questionId, commentData) => {
  const questions = getData('cc_questions') || [];
  const qIndex = questions.findIndex(q => q.id === questionId);

  if (qIndex > -1) {
    if (!questions[qIndex].comments) {
      questions[qIndex].comments = [];
    }
    questions[qIndex].comments.push({
      id: Date.now().toString(),
      text: commentData.text,
      authorName: commentData.authorName,
      createdAt: new Date().toISOString()
    });
    saveData('cc_questions', questions);
  }
};

export const deleteComment = async (questionId, commentId) => {
  const questions = getData('cc_questions') || [];
  const qIndex = questions.findIndex(q => q.id === questionId);

  if (qIndex > -1) {
    const comments = questions[qIndex].comments || [];
    questions[qIndex].comments = comments.filter(c => c.id !== commentId);
    saveData('cc_questions', questions);
  }
};