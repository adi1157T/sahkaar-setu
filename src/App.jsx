import React, { useState, useEffect } from "react";
import { db } from "./firebase";
import { collection, onSnapshot, query, addDoc, updateDoc, doc, serverTimestamp } from "firebase/firestore";

const GOV_THEME = {
  navy: "#002B5B",
  blue: "#1565C0",
  orange: "#EF6C00",
  grayBg: "#F4F7FA",
  border: "#D1D9E6"
};

function App() {
  const [tasks, setTasks] = useState([]);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [filter, setFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ title: "", department: "", assignedTo: "", priority: "Medium" });

  useEffect(() => {
    if (isLoggedIn) {
      const q = query(collection(db, "tasks"));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        setTasks(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      });
      return () => unsubscribe();
    }
  }, [isLoggedIn]);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!formData.title) return;
    await addDoc(collection(db, "tasks"), { ...formData, status: "Pending", createdAt: serverTimestamp() });
    setShowModal(false);
  };

  if (!isLoggedIn) {
    return (
      <div style={styles.loginContainer}>
        <div style={styles.loginCard}>
          <img src="https://upload.wikimedia.org/wikipedia/commons/5/55/Emblem_of_India.svg" alt="Emblem" style={{height: '70px', marginBottom: '15px'}} />
          <h2 style={{color: GOV_THEME.navy, margin: '0 0 10px 0'}}>SAHKAAR SETU</h2>
          <p style={{fontSize: '13px', color: '#666', marginBottom: '25px'}}>National Governance Management Portal</p>
          
          {/* Centered Login Box Content */}
          <div style={{width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
            <input style={styles.input} placeholder="Officer Username" />
            <input type="password" style={styles.input} placeholder="Secure Password" />
            <button style={styles.primaryBtn} onClick={() => setIsLoggedIn(true)}>AUTHORIZED SIGN IN</button>
          </div>
          
          <p style={{fontSize: '10px', marginTop: '20px', color: '#999'}}>Secure Government Portal • Authorized Access Only</p>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.fullPage}>
      {/* 1. TOP UTILITY STRIP */}
      <div style={styles.topStrip}>
        <div>भारत सरकार | GOVERNMENT OF INDIA</div>
        <div style={{display: 'flex', gap: '20px'}}>
          <span>Skip to Main Content</span>
          <span>A+ A-</span>
          <span>English</span>
        </div>
      </div>

      {/* 2. MAIN HEADER */}
      <header style={styles.mainHeader}>
        <div style={styles.brandContainer}>
          <img src="https://upload.wikimedia.org/wikipedia/commons/5/55/Emblem_of_India.svg" alt="Emblem" style={{height: '60px'}} />
          <div style={styles.brandText}>
            <h1 style={{fontSize: '24px', margin: 0, fontWeight: '800'}}>SAHKAAR SETU</h1>
            <div style={{fontSize: '12px', letterSpacing: '0.5px'}}>MINISTRY OF COOPERATION PORTAL</div>
          </div>
        </div>
        <nav style={styles.navLinks}>
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#resources">Resources</a>
          <button onClick={() => setIsLoggedIn(false)} style={styles.logoutBtn}>Logout</button>
        </nav>
      </header>

      {/* 3. HERO BANNER */}
      <div style={styles.heroBanner}>
        <div style={styles.heroOverlay}>
          <h2 style={{fontSize: '32px', margin: 0}}>Operational Task Monitoring</h2>
          <p style={{fontSize: '16px', opacity: 0.9}}>Inter-departmental Coordination for Sustainable Development</p>
        </div>
      </div>

      <main style={styles.mainContent}>
        
        {/* ABOUT SECTION */}
        <section id="about" style={styles.aboutSection}>
          <div style={{flex: 1}}>
            <h2 style={{color: GOV_THEME.navy, borderLeft: `4px solid ${GOV_THEME.orange}`, paddingLeft: '15px'}}>About Sahkaar Setu</h2>
            <p style={{lineHeight: '1.6', color: '#444'}}>
              Sahkaar Setu is a centralized digital governance platform designed to streamline task allocation and 
              monitoring across various government departments. By ensuring transparency and real-time updates, 
              it bridges the gap between administrative planning and ground-level execution.
            </p>
          </div>
          <div style={styles.aboutStats}>
            <div style={{textAlign: 'center'}}><strong>100%</strong><br/><span style={{fontSize: '12px'}}>Secure</span></div>
            <div style={{textAlign: 'center'}}><strong>24/7</strong><br/><span style={{fontSize: '12px'}}>Monitoring</span></div>
          </div>
        </section>

        {/* 4. STATISTICS */}
        <div style={styles.statsGrid}>
          <StatBox label="TOTAL FILES" count={tasks.length} color={GOV_THEME.blue} icon="📊" />
          <StatBox label="PENDING REVIEW" count={tasks.filter(t => t.status === "Pending").length} color={GOV_THEME.orange} icon="⏳" />
          <StatBox label="CRITICAL TASKS" count={tasks.filter(t => t.priority === "High").length} color="#C62828" icon="🚨" />
          <StatBox label="SUCCESSFULLY CLOSED" count={tasks.filter(t => t.status === "Completed").length} color="#2E7D32" icon="🎯" />
        </div>

        {/* 5. CONTROL PANEL */}
        <div style={styles.panelHeader}>
          <div style={styles.filterTabs}>
            {["All", "Pending", "Completed"].map(f => (
              <button key={f} onClick={() => setFilter(f)} style={filter === f ? styles.tabActive : styles.tabInactive}>{f} Records</button>
            ))}
          </div>
          <button style={styles.createBtn} onClick={() => setShowModal(true)}>+ ADD OFFICIAL RECORD</button>
        </div>

        {/* 6. DATA CARDS */}
        <div style={styles.cardGrid}>
          {tasks.filter(t => filter === "All" || t.status === filter).map(task => (
            <div key={task.id} style={styles.dataCard}>
              <div style={styles.cardHeader}>
                <span style={priorityBadge(task.priority)}>{task.priority}</span>
                <span style={{fontSize: '11px', color: '#888'}}>#REF-{task.id.slice(-5).toUpperCase()}</span>
              </div>
              <h3 style={styles.cardTitle}>{task.title}</h3>
              <div style={styles.detailsRow}>
                <div>🏢 <b>Department:</b> {task.department}</div>
                <div>👤 <b>Assigned Officer:</b> {task.assignedTo}</div>
              </div>
              <div style={styles.cardActions}>
                <div style={{color: task.status === 'Completed' ? '#2E7D32' : '#E65100', fontWeight: 'bold', fontSize: '13px'}}>
                  STATUS: {task.status.toUpperCase()}
                </div>
                <button 
                  style={styles.updateBtn} 
                  onClick={() => updateDoc(doc(db, "tasks", task.id), {status: task.status === 'Completed' ? 'Pending' : 'Completed'})}
                >
                  {task.status === 'Completed' ? 'Re-open' : 'Mark Complete'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* FOOTER */}
      <footer style={styles.footer}>
        <div style={styles.footerContent}>
          <div style={{flex: 2}}>
            <h3 style={{margin: '0 0 10px 0'}}>SAHKAAR SETU</h3>
            <p style={{fontSize: '13px', opacity: 0.7}}>Ministry of Cooperation, Government of India.<br/>Digital India Initiative for seamless administration.</p>
          </div>
          <div style={{flex: 1}}>
            <h4 style={{margin: '0 0 10px 0'}}>Quick Links</h4>
            <div style={{display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '13px'}}>
              <span>Website Policies</span>
              <span>Help & Support</span>
              <span>Contact Us</span>
            </div>
          </div>
          <div style={{flex: 1, textAlign: 'right'}}>
            <h4 style={{margin: '0 0 10px 0'}}>Stay Connected</h4>
            <div style={{fontSize: '20px', gap: '15px', display: 'flex', justifyContent: 'flex-end'}}>
               🌐 📱 📧
            </div>
          </div>
        </div>
        <div style={styles.footerBottom}>
          © 2026 Sahkaar Setu Portal. All Rights Reserved.
        </div>
      </footer>

      {/* MODAL */}
      {showModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <h3 style={{borderBottom: '2px solid #002B5B', paddingBottom: '10px', marginTop: 0}}>New Official Entry</h3>
            <input style={styles.modalInput} placeholder="Subject / Task Title" onChange={e => setFormData({...formData, title: e.target.value})} />
            <input style={styles.modalInput} placeholder="Responsible Department" onChange={e => setFormData({...formData, department: e.target.value})} />
            <input style={styles.modalInput} placeholder="Assignee Officer Name" onChange={e => setFormData({...formData, assignedTo: e.target.value})} />
            <select style={styles.modalInput} onChange={e => setFormData({...formData, priority: e.target.value})}>
              <option value="Medium">Medium Priority</option>
              <option value="High">High Priority</option>
              <option value="Low">Low Priority</option>
            </select>
            <div style={{display: 'flex', gap: '10px', marginTop: '10px'}}>
              <button style={styles.saveBtn} onClick={handleCreateTask}>SUBMIT RECORD</button>
              <button style={styles.cancelBtn} onClick={() => setShowModal(false)}>DISCARD</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const StatBox = ({label, count, color, icon}) => (
  <div style={{...styles.statBox, borderTop: `5px solid ${color}`}}>
    <div style={{fontSize: '28px'}}>{icon}</div>
    <div>
      <div style={{fontSize: '11px', color: '#777', fontWeight: '800'}}>{label}</div>
      <div style={{fontSize: '28px', fontWeight: 'bold', color: '#333'}}>{count}</div>
    </div>
  </div>
);

const priorityBadge = (p) => ({
  fontSize: '10px', fontWeight: 'bold', padding: '4px 10px', borderRadius: '2px',
  background: p === 'High' ? '#FFEBEE' : '#F5F5F5', color: p === 'High' ? '#C62828' : '#616161',
  border: `1px solid ${p === 'High' ? '#FFCDD2' : '#E0E0E0'}`
});

const styles = {
  fullPage: { width: '100vw', minHeight: '100vh', background: '#F8FAFC', display: 'flex', flexDirection: 'column', overflowX: 'hidden', margin: 0, padding: 0 },
  topStrip: { background: '#001529', color: 'white', display: 'flex', justifyContent: 'space-between', padding: '6px 40px', fontSize: '11px', fontWeight: 'bold', width: '100%', boxSizing: 'border-box' },
  mainHeader: { background: 'white', padding: '15px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', position: 'sticky', top: 0, zIndex: 100, width: '100%', boxSizing: 'border-box' },
  brandContainer: { display: 'flex', alignItems: 'center', gap: '20px', color: '#002B5B' },
  navLinks: { display: 'flex', gap: '25px', alignItems: 'center', fontWeight: 'bold', color: '#444' },
  logoutBtn: { background: '#D32F2F', color: 'white', border: 'none', padding: '8px 18px', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' },
  heroBanner: { width: '100%', height: '220px', backgroundImage: 'url("https://images.unsplash.com/photo-1450101499163-c8848c66ca85?q=80&w=2070&auto=format&fit=crop")', backgroundSize: 'cover', backgroundPosition: 'center', position: 'relative' },
  heroOverlay: { position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(0,43,91,0.9) 0%, rgba(0,43,91,0.5) 100%)', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 40px', color: 'white' },
  mainContent: { padding: '40px', width: '100%', boxSizing: 'border-box', flex: 1 },
  aboutSection: { background: 'white', padding: '30px', borderRadius: '4px', marginBottom: '40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', gap: '40px' },
  aboutStats: { display: 'flex', gap: '30px', color: GOV_THEME.navy, fontSize: '20px' },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '40px' },
  statBox: { background: 'white', padding: '25px', display: 'flex', alignItems: 'center', gap: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', borderRadius: '4px' },
  panelHeader: { display: 'flex', justifyContent: 'space-between', marginBottom: '30px', alignItems: 'center' },
  filterTabs: { display: 'flex', gap: '10px' },
  tabActive: { background: '#002B5B', color: 'white', border: 'none', padding: '10px 25px', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer' },
  tabInactive: { background: '#E2E8F0', color: '#64748B', border: 'none', padding: '10px 25px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' },
  createBtn: { background: '#EF6C00', color: 'white', border: 'none', padding: '12px 30px', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer' },
  cardGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '25px' },
  dataCard: { background: 'white', padding: '25px', border: '1px solid #E2E8F0', borderRadius: '4px' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { color: '#002B5B', margin: '15px 0', fontSize: '18px', fontWeight: 'bold' },
  detailsRow: { fontSize: '13px', lineHeight: '1.6', color: '#555', marginBottom: '20px' },
  cardActions: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #F1F5F9', paddingTop: '20px' },
  updateBtn: { background: 'none', border: '1px solid #002B5B', color: '#002B5B', padding: '6px 14px', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer', fontSize: '11px' },
  footer: { background: '#001529', color: 'white', padding: '60px 40px 20px 40px', marginTop: 'auto' },
  footerContent: { display: 'flex', justifyContent: 'space-between', gap: '50px', marginBottom: '40px', maxWidth: '1400px', margin: '0 auto 40px auto' },
  footerBottom: { borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '20px', textAlign: 'center', fontSize: '12px', opacity: 0.6 },
  loginContainer: { height: '100vh', width: '100vw', display: 'flex', justifyContent: 'center', alignItems: 'center', background: '#F4F7FA' },
  loginCard: { background: 'white', padding: '50px', borderRadius: '8px', textAlign: 'center', width: '400px', boxShadow: '0 20px 40px rgba(0,0,0,0.1)', borderTop: '6px solid #002B5B', display: 'flex', flexDirection: 'column', alignItems: 'center' },
  input: { width: '100%', padding: '14px', margin: '10px 0', border: '1px solid #D1D9E6', borderRadius: '4px', boxSizing: 'border-box' },
  primaryBtn: { width: '100%', padding: '16px', background: '#002B5B', color: 'white', border: 'none', borderRadius: '4px', fontWeight: 'bold', marginTop: '20px', cursor: 'pointer' },
  modalOverlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 },
  modalContent: { background: 'white', padding: '40px', width: '500px', borderRadius: '4px' },
  modalInput: { width: '100%', padding: '12px', marginBottom: '15px', border: '1px solid #DDD', borderRadius: '4px', boxSizing: 'border-box' },
  saveBtn: { background: '#002B5B', color: 'white', padding: '12px 25px', border: 'none', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer' },
  cancelBtn: { background: '#EEE', color: '#444', padding: '12px 25px', border: 'none', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer' }
};

export default App;