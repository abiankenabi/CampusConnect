import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  getItems, addItem, deleteItem, 
  getMarketItems, addMarketItem, getQuestions, addQuestion,
  getRequests, createRequest, logoutUser, getCurrentUser, 
  getAdminData, approvePost, rejectPost, getAllUsers,
  createMarketRequest, getMarketRequests, addCommentToQuestion,
  deleteComment
} from "../services/api";
import "../styles/Home.css";

// CARD COMPONENTS
function ItemCard({ item, onLendClick, currentUser, offers, onDelete }) {
  const isOwner = item.owner === currentUser?.id;
  const hasAlreadyOffered = offers.some(offer => offer.itemId === item.id && offer.borrowerId === currentUser?.id);

  return (
    <div className="feed-card">
      <span className="badge">Borrow Request: {item.category}</span>
      <h3>{item.title}</h3>
      <p>{item.description}</p>
      <p className="meta">Asked by: {item.ownerName} · Needs for {item.maxDays} days</p>
      
      {isOwner ? (
        <div style={{ display: 'flex', gap: '10px', marginTop: 'auto' }}>
          <button className="action-btn" style={{ backgroundColor: '#777', cursor: 'not-allowed', flex: 1 }} disabled>Your Request</button>
          <button className="action-btn" style={{ backgroundColor: '#b3261e', flex: 1 }} onClick={() => onDelete(item.id)}>Delete Post</button>
        </div>
      ) : hasAlreadyOffered ? (
        <button className="action-btn" style={{ backgroundColor: '#1f7a4d', cursor: 'not-allowed' }} disabled>Offer Sent</button>
      ) : (
        <button className="action-btn" onClick={() => onLendClick(item)}>I can Lend This</button>
      )}
    </div>
  );
}

function MarketCard({ post, currentUser, onContactClick, marketOffers, onDelete }) {
  const isOwner = post.seller === currentUser?.id;
  const hasAlreadyContacted = marketOffers.some(offer => offer.itemId === post.id && offer.buyerId === currentUser?.id);

  return (
    <div className="feed-card">
      <span className="badge market-badge">Buy & Sell: {post.type}</span>
      <h3>{post.title}</h3>
      <p className="price">৳{post.price}</p>
      <p className="meta">Seller: {post.sellerName}</p>
      
      {isOwner ? (
        <div style={{ display: 'flex', gap: '10px', marginTop: 'auto' }}>
          <button className="action-btn" style={{ backgroundColor: '#777', cursor: 'not-allowed', flex: 1 }} disabled>Your Post</button>
          <button className="action-btn" style={{ backgroundColor: '#b3261e', flex: 1 }} onClick={() => onDelete(post.id)}>Delete</button>
        </div>
      ) : hasAlreadyContacted ? (
        <button className="action-btn" style={{ backgroundColor: '#1f7a4d', cursor: 'not-allowed' }} disabled>Contacted</button>
      ) : (
        <button className="action-btn" onClick={() => onContactClick(post)}>Contact Seller</button>
      )}
    </div>
  );
}

function QnACard({ question, currentUser, onAddComment, onDeleteComment, onDeletePost }) {
  const [commentText, setCommentText] = useState("");
  const isOwner = question.author === currentUser?.id;

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    onAddComment(question.id, commentText);
    setCommentText("");
  };

  return (
    <div className="feed-card">
      <span className="badge qa-badge">Q&A</span>
      <h3>{question.text}</h3>
      <p className="meta">Asked by: {question.authorName}</p>
      
      {isOwner && (
        <button 
          onClick={() => onDeletePost(question.id)}
          style={{ background: '#b3261e', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer', marginTop: '10px', fontSize: '0.8rem', width: 'fit-content' }}
        >
          Delete Question
        </button>
      )}

      {question.comments && question.comments.length > 0 && (
        <div style={{ marginTop: '15px', borderTop: '1px solid #eee', paddingTop: '10px' }}>
          <h4 style={{ margin: '0 0 10px 0', fontSize: '0.9rem', color: '#555' }}>Answers ({question.comments.length})</h4>
          {question.comments.map(c => (
            <div key={c.id} style={{ background: '#f6f8fb', padding: '8px', borderRadius: '4px', marginBottom: '5px', fontSize: '0.9rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span><strong>{c.authorName}:</strong> {c.text}</span>
              
              {c.authorName === currentUser?.name && (
                <button 
                  onClick={() => onDeleteComment(question.id, c.id)}
                  style={{ background: 'none', border: 'none', color: '#b3261e', cursor: 'pointer', fontSize: '0.8rem', textDecoration: 'underline' }}
                >
                  Delete
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      <form onSubmit={handleCommentSubmit} style={{ marginTop: '15px', display: 'flex', gap: '5px' }}>
        <input 
          type="text" 
          placeholder="Write an answer..." 
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
          style={{ flex: 1, padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }}
        />
        <button type="submit" className="action-btn" style={{ padding: '8px 15px', margin: 0 }}>Comment</button>
      </form>
    </div>
  );
}

// MAIN COMPONENT

export default function Home() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("all"); 
  const [loading, setLoading] = useState(true);
  
  const [user, setUser] = useState(null);
  
  // Data State
  const [items, setItems] = useState([]);
  const [market, setMarket] = useState([]);
  const [questions, setQuestions] = useState([]);
  
  // Requests State
  const [myRequests, setMyRequests] = useState([]); 
  const [incomingOffers, setIncomingOffers] = useState([]); 
  const [myMarketOffers, setMyMarketOffers] = useState([]); 
  const [receivedMarketOffers, setReceivedMarketOffers] = useState([]); 

  // Admin State
  const [pendingBorrows, setPendingBorrows] = useState([]);
  const [pendingMarkets, setPendingMarkets] = useState([]);
  const [pendingQuestions, setPendingQuestions] = useState([]);
  const [allUsers, setAllUsers] = useState([]);

  // Form State
  const [postType, setPostType] = useState("borrow");
  const [formData, setFormData] = useState({});

  // Modal State
  const [selectedItemToLend, setSelectedItemToLend] = useState(null);
  const [selectedMarketToContact, setSelectedMarketToContact] = useState(null); 
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      navigate("/"); 
      return;
    }
    setUser(currentUser);
    loadAllData(currentUser);
  }, [navigate]);

  async function loadAllData(currentUser) {
    setLoading(true);
    try {
      const allRequests = await getRequests();
      const allMarketReqs = await getMarketRequests();
      
      setItems(await getItems());
      setMarket(await getMarketItems());
      setQuestions(await getQuestions());
      
      setMyRequests(allRequests.filter(req => req.ownerId === currentUser.id));
      setIncomingOffers(allRequests.filter(req => req.borrowerId === currentUser.id));

      setMyMarketOffers(allMarketReqs.filter(req => req.buyerId === currentUser.id)); 
      setReceivedMarketOffers(allMarketReqs.filter(req => req.sellerId === currentUser.id)); 

      if (currentUser.role === "admin") {
        const adminData = await getAdminData();
        setPendingBorrows(adminData.pendingItems);
        setPendingMarkets(adminData.pendingMarket);
        setPendingQuestions(adminData.pendingQuestions);
        setAllUsers(await getAllUsers());
      }
    } catch (err) {
      console.error("Failed to load data", err);
    } finally {
      setLoading(false);
    }
  }

  const handleLogout = () => {
    logoutUser();
    navigate("/");
  };

  const handleDelete = async (itemId) => {
    if (window.confirm("Are you sure you want to delete this post? All offers will be removed too.")) {
      await deleteItem(itemId);
      loadAllData(user);
    }
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    try {
      if (postType === "borrow") {
        await addItem({ ...formData, owner: user.id, ownerName: user.name, ownerEmail: user.email, maxDays: Number(formData.maxDays) || 7 });
      } else if (postType === "market") {
        await addMarketItem({ ...formData, seller: user.id, sellerName: user.name, sellerEmail: user.email, price: Number(formData.price) || 0 });
      } else if (postType === "qa") {
        await addQuestion({ ...formData, author: user.id, authorName: user.name });
      }
      setFormData({});
      loadAllData(user);
      setActiveTab("all"); 
      
      if (user.role !== "admin") {
        setShowSuccessModal(true); 
      }
    } catch (err) {
      alert("Failed to create post");
    }
  };

  const confirmLend = async () => {
    if (!selectedItemToLend) return;
    try {
      await createRequest({
        itemId: selectedItemToLend.id, 
        itemTitle: selectedItemToLend.title,
        ownerId: selectedItemToLend.owner, 
        ownerName: selectedItemToLend.ownerName, 
        ownerEmail: selectedItemToLend.ownerEmail, 
        borrowerId: user.id, 
        borrowerName: user.name, 
        borrowerEmail: user.email
      });
      setSelectedItemToLend(null); 
      setTimeout(() => { loadAllData(user); setActiveTab("offers"); }, 100);
    } catch (err) { alert("Failed to send offer"); }
  };

  const confirmContactSeller = async () => {
    if (!selectedMarketToContact) return;
    try {
      await createMarketRequest({
        itemId: selectedMarketToContact.id, itemTitle: selectedMarketToContact.title, price: selectedMarketToContact.price,
        sellerId: selectedMarketToContact.seller, sellerName: selectedMarketToContact.sellerName, sellerEmail: selectedMarketToContact.sellerEmail,
        buyerId: user.id, buyerName: user.name, buyerEmail: user.email
      });
      setSelectedMarketToContact(null); 
      setTimeout(() => { loadAllData(user); setActiveTab("offers"); }, 100);
    } catch (err) { alert("Failed to contact seller"); }
  };

  const handleAddComment = async (questionId, text) => {
    await addCommentToQuestion(questionId, { text, authorName: user.name });
    loadAllData(user);
  };

  const handleDeleteComment = async (questionId, commentId) => {
    if (window.confirm("Delete this comment?")) {
      await deleteComment(questionId, commentId);
      loadAllData(user);
    }
  };

  const handleApprove = async (type, id) => {
    await approvePost(type, id);
    loadAllData(user);
  };

  const handleReject = async (type, id) => {
    if (window.confirm("Are you sure you want to reject and delete this post?")) {
      await rejectPost(type, id);
      loadAllData(user);
    }
  };

  // Calculate total pending items for the admin badge
  const totalPending = pendingBorrows.length + pendingMarkets.length + pendingQuestions.length;

  if (loading) return <div className="loading-screen">Loading Campus Connect...</div>;

  return (
    <div className="home-layout">
      <header className="navbar">
        <h1>Campus Connect</h1>
        <div className="nav-user">
          <span>Hello, {user?.name}</span>
          {user?.role === "admin" && <span className="admin-tag">Admin</span>}
          <button onClick={handleLogout} className="logout-btn">Log out</button>
        </div>
      </header>

      <main className="home-content">
        <div className="home-tabs">
          <button className={activeTab === "all" ? "active" : ""} onClick={() => setActiveTab("all")}>All Activity</button>
          <button className={activeTab === "browse" ? "active" : ""} onClick={() => setActiveTab("browse")}>Browse Requests</button>
          <button className={activeTab === "market" ? "active" : ""} onClick={() => setActiveTab("market")}>Buy & Sell</button>
          <button className={activeTab === "qa" ? "active" : ""} onClick={() => setActiveTab("qa")}>Q&A</button>
          
          <button className={activeTab === "requests" ? "active" : ""} onClick={() => setActiveTab("requests")}>My Requests</button>
          <button className={activeTab === "offers" ? "active" : ""} onClick={() => setActiveTab("offers")}>My Offers</button>
          <button className={activeTab === "buyers" ? "active" : ""} onClick={() => setActiveTab("buyers")}>Interested Buyers</button>
          
          {user?.role === "admin" && (
            <>
              <button 
                className={activeTab === "pending" ? "active" : ""} 
                onClick={() => setActiveTab("pending")}
                style={{ display: 'flex', alignItems: 'center', gap: '8px', whiteSpace: 'nowrap' }}
              >
                Pending Approvals
                {totalPending > 0 && (
                  <span className="notification-badge">
                    {totalPending}
                  </span>
                )}
              </button>
              <button className={activeTab === "users" ? "active" : ""} onClick={() => setActiveTab("users")}>Registered Users</button>
            </>
          )}
        </div>

        {/* CREATE POST FORM */}
        {activeTab !== "pending" && activeTab !== "users" && activeTab !== "requests" && activeTab !== "offers" && activeTab !== "buyers" && (
          <div className="create-post-box">
            <h3>Create a new post</h3>
            <div className="post-type-selector">
              <label><input type="radio" value="borrow" checked={postType === "borrow"} onChange={() => {setPostType("borrow"); setFormData({});}} /> Ask to Borrow</label>
              <label><input type="radio" value="market" checked={postType === "market"} onChange={() => {setPostType("market"); setFormData({});}} /> Buy & Sell</label>
              <label><input type="radio" value="qa" checked={postType === "qa"} onChange={() => {setPostType("qa"); setFormData({});}} /> Q&A</label>
            </div>
            <form onSubmit={handleCreatePost} className="create-form">
              {postType === "borrow" && (
                <>
                  <input type="text" placeholder="What do you need? (e.g., Calculator)" required onChange={e => setFormData({...formData, title: e.target.value})} />
                  <input type="text" placeholder="Why do you need it?" onChange={e => setFormData({...formData, description: e.target.value})} />
                  <select required onChange={e => setFormData({...formData, category: e.target.value})}>
                    <option value="">Select Category</option>
                    <option value="Book">Book</option>
                    <option value="Notes">Notes</option>
                    <option value="Electronics">Electronics</option>
                  </select>
                  <input type="number" placeholder="How many days?" min="1" onChange={e => setFormData({...formData, maxDays: e.target.value})} />
                </>
              )}
              {postType === "market" && (
                <>
                  <input type="text" placeholder="Item Title" required onChange={e => setFormData({...formData, title: e.target.value})} />
                  <select required onChange={e => setFormData({...formData, type: e.target.value})}>
                    <option value="">Select Type</option>
                    <option value="Book">Book</option>
                    <option value="Notes">Notes</option>
                  </select>
                  <input type="number" placeholder="Price (৳)" min="0" required onChange={e => setFormData({...formData, price: e.target.value})} />
                </>
              )}
              {postType === "qa" && (
                <>
                  <input type="text" placeholder="Ask your question..." required onChange={e => setFormData({...formData, text: e.target.value})} />
                </>
              )}
              <button type="submit" className="action-btn" style={{maxWidth: '200px'}}>Post to Feed</button>
            </form>
          </div>
        )}

        {/* FEED */}
        <div className="feed-container">
          {activeTab === "all" && (
            <>
              <h2>Latest Activity</h2>
              <div className="grid">
                {items.map(item => <ItemCard key={item.id} item={item} onLendClick={setSelectedItemToLend} currentUser={user} offers={incomingOffers} onDelete={handleDelete} />)}
                {market.map(post => <MarketCard key={post.id} post={post} currentUser={user} onContactClick={setSelectedMarketToContact} marketOffers={myMarketOffers} onDelete={handleDelete} />)}
                {questions.map(q => <QnACard key={q.id} question={q} currentUser={user} onAddComment={handleAddComment} onDeleteComment={handleDeleteComment} onDeletePost={handleDelete} />)}
              </div>
            </>
          )}

          {activeTab === "browse" && (
            <>
              <h2>Items People Need</h2>
              <div className="grid">
                {items.length === 0 ? <p>No requests yet.</p> : items.map(item => <ItemCard key={item.id} item={item} onLendClick={setSelectedItemToLend} currentUser={user} offers={incomingOffers} onDelete={handleDelete} />)}
              </div>
            </>
          )}

          {activeTab === "market" && (
            <>
              <h2>Buy & Sell</h2>
              <div className="grid">
                {market.map(post => <MarketCard key={post.id} post={post} currentUser={user} onContactClick={setSelectedMarketToContact} marketOffers={myMarketOffers} onDelete={handleDelete} />)}
              </div>
            </>
          )}

          {activeTab === "qa" && (
            <>
              <h2>Academic Questions</h2>
              <div className="grid">
                {questions.map(q => <QnACard key={q.id} question={q} currentUser={user} onAddComment={handleAddComment} onDeleteComment={handleDeleteComment} onDeletePost={handleDelete} />)}
              </div>
            </>
          )}

          {/* MY REQUESTS TAB */}
          {activeTab === "requests" && (
            <>
              <h2>My Requests (People offering to lend to me)</h2>
              <div className="grid">
                {myRequests.length === 0 ? <p>You haven't posted any borrow requests yet.</p> : (
                  myRequests.map(req => (
                    <div key={req.id} className="feed-card" style={{ borderLeftColor: '#f6c21a' }}>
                      <h3>{req.itemTitle}</h3>
                      <p className="meta">Status: <strong>{req.status.toUpperCase()}</strong></p>
                      <div style={{ background: '#f6f8fb', padding: '10px', borderRadius: '4px', marginTop: '10px' }}>
                        <p style={{ margin: 0, fontSize: '0.9rem' }}><strong>Lender Info:</strong></p>
                        <p style={{ margin: 0, fontSize: '0.9rem' }}>👤 {req.borrowerName}</p>
                        <p style={{ margin: 0, fontSize: '0.9rem' }}>📧 {req.borrowerEmail}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </>
          )}

          {/* MY OFFERS TAB */}
          {activeTab === "offers" && (
            <>
              <h2>My Offers</h2>
              
              <h3>Lending Offers</h3>
              <div className="grid">
                {incomingOffers.length === 0 ? <p>You haven't offered to lend anything yet.</p> : (
                  incomingOffers.map(req => (
                    <div key={req.id} className="feed-card" style={{ borderLeftColor: '#0b4f9c' }}>
                      <h3>{req.itemTitle}</h3>
                      <p className="meta">Status: <strong>{req.status.toUpperCase()}</strong></p>
                      <div style={{ background: '#f6f8fb', padding: '10px', borderRadius: '4px', marginTop: '10px' }}>
                        <p style={{ margin: 0, fontSize: '0.9rem' }}><strong>Requester Info:</strong></p>
                        <p style={{ margin: 0, fontSize: '0.9rem' }}>👤 {req.ownerName}</p>
                        <p style={{ margin: 0, fontSize: '0.9rem' }}>📧 {req.ownerEmail || req.borrowerEmail || "No email provided"}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <h3 style={{ marginTop: '30px' }}>Items I want to Buy</h3>
              <div className="grid">
                {myMarketOffers.length === 0 ? <p>You haven't contacted any sellers yet.</p> : (
                  myMarketOffers.map(req => (
                    <div key={req.id} className="feed-card" style={{ borderLeftColor: '#f6c21a' }}>
                      <h3>{req.itemTitle}</h3>
                      <p className="meta">Status: <strong>{req.status.toUpperCase()}</strong></p>
                      <p className="meta">Seller: {req.sellerName}</p>
                      <div style={{ background: '#f6f8fb', padding: '10px', borderRadius: '4px', marginTop: '10px' }}>
                        <p style={{ margin: 0, fontSize: '0.9rem' }}><strong>Seller Info:</strong></p>
                        <p style={{ margin: 0, fontSize: '0.9rem' }}>📧 {req.sellerEmail}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </>
          )}

          {/* INTERESTED BUYERS TAB */}
          {activeTab === "buyers" && (
            <>
              <h2>Interested Buyers</h2>
              <div className="grid">
                {receivedMarketOffers.length === 0 ? <p>No one has contacted you about your items yet.</p> : (
                  receivedMarketOffers.map(req => (
                    <div key={req.id} className="feed-card" style={{ borderLeftColor: '#1f7a4d' }}>
                      <h3>{req.itemTitle}</h3>
                      <p className="meta">Status: <strong>{req.status.toUpperCase()}</strong></p>
                      <div style={{ background: '#f6f8fb', padding: '10px', borderRadius: '4px', marginTop: '10px' }}>
                        <p style={{ margin: 0, fontSize: '0.9rem' }}><strong>Buyer Info:</strong></p>
                        <p style={{ margin: 0, fontSize: '0.9rem' }}>👤 {req.buyerName}</p>
                        <p style={{ margin: 0, fontSize: '0.9rem' }}>📧 {req.buyerEmail}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </>
          )}

          {/* ADMIN TABS */}
          {activeTab === "pending" && user?.role === "admin" && (
            <>
              <h2 style={{ color: '#b3261e' }}>Pending Approvals</h2>
              
              <h3>Borrow Requests</h3>
              <div className="grid">
                {pendingBorrows.length === 0 ? <p>No pending borrow requests.</p> : (
                  pendingBorrows.map(item => (
                    <div key={item.id} className="feed-card" style={{ borderLeftColor: '#b3261e' }}>
                      <h3>{item.title}</h3>
                      <p className="meta">By: {item.ownerName} · {item.category}</p>
                      <div style={{ display: 'flex', gap: '10px', marginTop: 'auto' }}>
                        <button onClick={() => handleApprove('borrow', item.id)} className="action-btn" style={{ backgroundColor: '#1f7a4d', flex: 1 }}>Approve</button>
                        <button onClick={() => handleReject('borrow', item.id)} className="action-btn" style={{ backgroundColor: '#b3261e', flex: 1 }}>Reject</button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <h3 style={{ marginTop: '30px' }}>Buy & Sell Posts</h3>
              <div className="grid">
                {pendingMarkets.length === 0 ? <p>No pending market posts.</p> : (
                  pendingMarkets.map(item => (
                    <div key={item.id} className="feed-card" style={{ borderLeftColor: '#b3261e' }}>
                      <h3>{item.title}</h3>
                      <p className="meta">By: {item.sellerName} · ৳{item.price}</p>
                      <div style={{ display: 'flex', gap: '10px', marginTop: 'auto' }}>
                        <button onClick={() => handleApprove('market', item.id)} className="action-btn" style={{ backgroundColor: '#1f7a4d', flex: 1 }}>Approve</button>
                        <button onClick={() => handleReject('market', item.id)} className="action-btn" style={{ backgroundColor: '#b3261e', flex: 1 }}>Reject</button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <h3 style={{ marginTop: '30px' }}>Q&A</h3>
              <div className="grid">
                {pendingQuestions.length === 0 ? <p>No pending questions.</p> : (
                  pendingQuestions.map(q => (
                    <div key={q.id} className="feed-card" style={{ borderLeftColor: '#b3261e' }}>
                      <h3>{q.text}</h3>
                      <p className="meta">By: {q.authorName}</p>
                      <div style={{ display: 'flex', gap: '10px', marginTop: 'auto' }}>
                        <button onClick={() => handleApprove('qa', q.id)} className="action-btn" style={{ backgroundColor: '#1f7a4d', flex: 1 }}>Approve</button>
                        <button onClick={() => handleReject('qa', q.id)} className="action-btn" style={{ backgroundColor: '#b3261e', flex: 1 }}>Reject</button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </>
          )}

          {activeTab === "users" && user?.role === "admin" && (
            <>
              <h2 style={{ color: '#0b4f9c' }}>Registered Students</h2>
              <p>Total users: {allUsers.length}</p>
              <div className="grid">
                {allUsers.length === 0 ? <p>No students registered yet.</p> : (
                  allUsers.map(u => (
                    <div key={u.id} className="feed-card" style={{ borderLeftColor: '#0b4f9c' }}>
                      <h3>{u.name}</h3>
                      <p className="meta">Email: {u.email}</p>
                      <p className="meta">Student ID: {u.studentId}</p>
                      <p className="meta">Department: {u.department}</p>
                    </div>
                  ))
                )}
              </div>
            </>
          )}
        </div>
      </main>

      {/* MODAL FOR LENDING */}
      {selectedItemToLend && (
        <div className="modal-backdrop" onClick={() => setSelectedItemToLend(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Offer to Lend</h3>
            <p>You are offering <strong>{selectedItemToLend.title}</strong> to <strong>{selectedItemToLend.ownerName}</strong>.</p>
            <p className="meta">They will see your name and email so they can contact you.</p>
            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <button className="action-btn" onClick={confirmLend} style={{ flex: 1 }}>Confirm Offer</button>
              <button className="action-btn" style={{ backgroundColor: '#b3261e', flex: 1 }} onClick={() => setSelectedItemToLend(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL FOR CONTACTING SELLER */}
      {selectedMarketToContact && (
        <div className="modal-backdrop" onClick={() => setSelectedMarketToContact(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Contact Seller</h3>
            <p>You are contacting <strong>{selectedMarketToContact.sellerName}</strong> about <strong>{selectedMarketToContact.title}</strong>.</p>
            <p className="meta">They will see your name and email so they can reply to you.</p>
            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <button className="action-btn" onClick={confirmContactSeller} style={{ flex: 1 }}>Send Contact Info</button>
              <button className="action-btn" style={{ backgroundColor: '#b3261e', flex: 1 }} onClick={() => setSelectedMarketToContact(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* SUCCESS MODAL */}
      {showSuccessModal && (
        <div className="modal-backdrop" onClick={() => setShowSuccessModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ textAlign: 'center' }}>
            <h3 style={{ color: '#0b4f9c', marginTop: 0 }}>Post Submitted!</h3>
            <p>Your post has been created successfully.</p>
            <p className="meta" style={{ marginBottom: '20px' }}>
              It will appear on the public feed once the Admin approves it.
            </p>
            <button 
              className="action-btn" 
              onClick={() => setShowSuccessModal(false)} 
              style={{ width: '100%' }}
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  );
}