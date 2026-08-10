import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';

export default function SarayaInventorySystem() {
  // ============ GLOBAL STATE ============
  const [user, setUser] = useState(null);
  const [showLogin, setShowLogin] = useState(true);
  const [loginData, setLoginData] = useState({ username: '', password: '' });

  // ============ INVENTORY ITEMS ============
  const items = [
    'Water 0.5L',
    'Water 1L',
    'Water 1.5L',
    'Gazuz',
    'Canettes',
    'Charbon',
    'Tombac',
    'Manga',
    'Tea',
    'Coffee Beans',
    'Rami Paper'
  ];

  // ============ GLOBAL STOCK (TOTAL) ============
  const [totalStock, setTotalStock] = useState(
    items.reduce((acc, item) => ({ ...acc, [item]: 0 }), {})
  );

  // ============ CURRENT SHIFT STATE ============
  const [currentShift, setCurrentShift] = useState(null);
  const [shiftOpening, setShiftOpening] = useState(null);
  const [shiftHistory, setShiftHistory] = useState([]);

  // ============ VIEWS ============
  const [adminView, setAdminView] = useState('dashboard');
  const [workerView, setWorkerView] = useState('idle');

  // ============ MODALS ============
  const [showStartShiftModal, setShowStartShiftModal] = useState(false);
  const [showAddConsumption, setShowAddConsumption] = useState(false);
  const [showEndShiftModal, setShowEndShiftModal] = useState(false);
  const [showAddStockModal, setShowAddStockModal] = useState(false);

  // ============ FORM DATA ============
  const [shiftStartData, setShiftStartData] = useState(items.reduce((acc, item) => ({ ...acc, [item]: 0 }), {}));
  const [midShiftAddition, setMidShiftAddition] = useState(items.reduce((acc, item) => ({ ...acc, [item]: 0 }), {}));
  const [shiftEndData, setShiftEndData] = useState(items.reduce((acc, item) => ({ ...acc, [item]: 0 }), {}));
  const [adminStockAdd, setAdminStockAdd] = useState(items.reduce((acc, item) => ({ ...acc, [item]: 0 }), {}));

  // ============ AUTHENTICATION ============
  const handleLogin = (e) => {
    e.preventDefault();
    if (!loginData.username || !loginData.password) {
      alert('Please enter credentials');
      return;
    }

    const isAdmin = loginData.username.toLowerCase() === 'admin';
    setUser({
      username: loginData.username,
      role: isAdmin ? 'admin' : 'worker'
    });
    setShowLogin(false);
    setLoginData({ username: '', password: '' });
  };

  const handleLogout = () => {
    setUser(null);
    setShowLogin(true);
    setCurrentShift(null);
    setShiftOpening(null);
  };

  // ============ SHIFT OPERATIONS ============
  const startShift = () => {
    const newShift = {
      id: Date.now(),
      workerName: user.username,
      startTime: new Date().toLocaleTimeString(),
      startDate: new Date().toLocaleDateString(),
      opening: { ...shiftStartData },
      midShiftAdds: [],
      closing: null,
      consumption: null
    };

    setCurrentShift(newShift);
    setShiftOpening({ ...shiftStartData });
    setWorkerView('working');
    setShowStartShiftModal(false);
    setShiftStartData(items.reduce((acc, item) => ({ ...acc, [item]: 0 }), {}));
  };

  const addMidShiftItem = () => {
    if (currentShift) {
      const updated = {
        ...currentShift,
        midShiftAdds: [...currentShift.midShiftAdds, { ...midShiftAddition, time: new Date().toLocaleTimeString() }]
      };
      setCurrentShift(updated);
      setMidShiftAddition(items.reduce((acc, item) => ({ ...acc, [item]: 0 }), {}));
      setShowAddConsumption(false);
    }
  };

  const endShift = () => {
    if (!currentShift) return;

    // Calculate total available
    let totalAvailable = { ...currentShift.opening };
    currentShift.midShiftAdds.forEach(add => {
      items.forEach(item => {
        totalAvailable[item] += add[item];
      });
    });

    // Calculate consumption
    const consumption = {};
    items.forEach(item => {
      consumption[item] = totalAvailable[item] - shiftEndData[item];
    });

    // Validate (no negative consumption)
    const isValid = Object.values(consumption).every(val => val >= 0);
    if (!isValid) {
      alert('Error: Remaining amounts cannot be more than opening + additions!');
      return;
    }

    // Complete the shift
    const completedShift = {
      ...currentShift,
      closing: { ...shiftEndData },
      consumption
    };

    // Update total stock by subtracting consumption
    const updatedTotalStock = { ...totalStock };
    items.forEach(item => {
      updatedTotalStock[item] = Math.max(0, updatedTotalStock[item] - consumption[item]);
    });

    setTotalStock(updatedTotalStock);
    setShiftHistory([...shiftHistory, completedShift]);

    // Reset shift
    setCurrentShift(null);
    setShiftOpening(null);
    setWorkerView('idle');
    setShowEndShiftModal(false);
    setShiftEndData(items.reduce((acc, item) => ({ ...acc, [item]: 0 }), {}));
  };

  // ============ ADMIN OPERATIONS ============
  const addToTotalStock = () => {
    const updated = { ...totalStock };
    items.forEach(item => {
      updated[item] += adminStockAdd[item];
    });
    setTotalStock(updated);
    setAdminStockAdd(items.reduce((acc, item) => ({ ...acc, [item]: 0 }), {}));
    setShowAddStockModal(false);
  };

  // ============ LOGIN VIEW ============
  if (showLogin) {
    return (
      <div style={styles.loginContainer}>
        <div style={styles.loginCard}>
          <div style={styles.logo}>☕</div>
          <h1 style={styles.title}>SARAYA</h1>
          <p style={styles.subtitle}>Shift Inventory Management</p>
          
          <form onSubmit={handleLogin} style={styles.form}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Username</label>
              <input
                type="text"
                placeholder="Enter username"
                value={loginData.username}
                onChange={(e) => setLoginData({ ...loginData, username: e.target.value })}
                style={styles.input}
              />
            </div>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Password</label>
              <input
                type="password"
                placeholder="Enter password"
                value={loginData.password}
                onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                style={styles.input}
              />
            </div>
            <button type="submit" style={styles.loginBtn}>Sign In</button>
          </form>

          <div style={styles.demoSection}>
            <p style={styles.demoTitle}>Demo Credentials:</p>
            <p style={styles.demoText}>👤 Worker: username "worker" + any password</p>
            <p style={styles.demoText}>👨‍💼 Admin: username "admin" + any password</p>
          </div>
        </div>
      </div>
    );
  }

  // ============ WORKER VIEW ============
  if (user?.role === 'worker') {
    return (
      <div style={styles.container}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.headerLeft}>
            <span style={styles.logo}>☕</span>
            <h1 style={styles.mainTitle}>SARAYA</h1>
          </div>
          <div style={styles.userInfo}>
            <span>👤 {user.username}</span>
            <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
          </div>
        </div>

        <div style={styles.content}>
          {/* IDLE STATE - No shift */}
          {workerView === 'idle' ? (
            <div style={styles.section}>
              <h2 style={styles.sectionTitle}>Ready to Start Your Shift?</h2>
              <button 
                onClick={() => setShowStartShiftModal(true)}
                style={{ ...styles.actionBtn, ...styles.primaryBtn }}
              >
                ▶ Start Shift
              </button>

              {/* Previous Shifts */}
              {shiftHistory.length > 0 && (
                <div style={styles.historySection}>
                  <h3 style={styles.historyTitle}>Your Completed Shifts</h3>
                  {shiftHistory.map(shift => (
                    <div key={shift.id} style={styles.shiftCard}>
                      <div style={styles.shiftHeader}>
                        <span>{shift.startDate} • {shift.startTime}</span>
                      </div>
                      <div style={styles.consumptionGrid}>
                        {Object.entries(shift.consumption).filter(([_, v]) => v > 0).map(([key, val]) => (
                          <div key={key} style={styles.consumptionItem}>
                            <span style={styles.itemLabel}>{key}</span>
                            <span style={styles.itemValue}>{val}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (

            /* WORKING STATE - Shift in progress */
            <div style={styles.section}>
              <div style={styles.shiftBanner}>
                <span style={styles.shiftStatus}>🟢 SHIFT IN PROGRESS</span>
                <span>{currentShift?.startTime}</span>
              </div>

              <div style={styles.buttonRow}>
                <button 
                  onClick={() => setShowAddConsumption(true)}
                  style={{ ...styles.actionBtn, ...styles.secondaryBtn }}
                >
                  ➕ Add Items During Shift
                </button>
                <button 
                  onClick={() => setShowEndShiftModal(true)}
                  style={{ ...styles.actionBtn, ...styles.dangerBtn }}
                >
                  ⏹ End Shift
                </button>
              </div>

              {/* Current Shift Summary */}
              <h3 style={styles.shiftTitle}>Opening Stock:</h3>
              <div style={styles.stockGrid}>
                {items.map(item => (
                  <div key={item} style={styles.stockItem}>
                    <span style={styles.stockLabel}>{item}</span>
                    <span style={styles.stockValue}>{currentShift?.opening[item] || 0}</span>
                  </div>
                ))}
              </div>

              {/* Mid-shift additions */}
              {currentShift?.midShiftAdds.length > 0 && (
                <div style={styles.additionsSection}>
                  <h3 style={styles.shiftTitle}>Items Added During Shift:</h3>
                  {currentShift.midShiftAdds.map((add, idx) => (
                    <div key={idx} style={styles.additionItem}>
                      <span style={styles.addTime}>{add.time}</span>
                      <span style={styles.addItems}>
                        {Object.entries(add).filter(([k, v]) => k !== 'time' && v > 0).map(([k, v]) => (
                          <span key={k}>{k}: {v} • </span>
                        ))}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* ============ MODALS ============ */}

        {/* START SHIFT MODAL */}
        {showStartShiftModal && (
          <div style={styles.modal}>
            <div style={styles.modalContent}>
              <h2 style={styles.modalTitle}>Start Shift - Set Opening Stock</h2>
              <div style={styles.formGrid}>
                {items.map(item => (
                  <div key={item} style={styles.formField}>
                    <label style={styles.formLabel}>{item}</label>
                    <input
                      type="number"
                      min="0"
                      step="0.1"
                      value={shiftStartData[item]}
                      onChange={(e) => setShiftStartData({ ...shiftStartData, [item]: parseFloat(e.target.value) || 0 })}
                      style={styles.formInput}
                      placeholder="0"
                    />
                  </div>
                ))}
              </div>
              <div style={styles.modalActions}>
                <button onClick={startShift} style={{ ...styles.btn, ...styles.successBtn }}>Start Shift</button>
                <button onClick={() => setShowStartShiftModal(false)} style={{ ...styles.btn, ...styles.cancelBtn }}>Cancel</button>
              </div>
            </div>
          </div>
        )}

        {/* ADD ITEMS MODAL */}
        {showAddConsumption && (
          <div style={styles.modal}>
            <div style={styles.modalContent}>
              <h2 style={styles.modalTitle}>Add Items During Shift</h2>
              <div style={styles.formGrid}>
                {items.map(item => (
                  <div key={item} style={styles.formField}>
                    <label style={styles.formLabel}>{item}</label>
                    <input
                      type="number"
                      min="0"
                      step="0.1"
                      value={midShiftAddition[item]}
                      onChange={(e) => setMidShiftAddition({ ...midShiftAddition, [item]: parseFloat(e.target.value) || 0 })}
                      style={styles.formInput}
                      placeholder="0"
                    />
                  </div>
                ))}
              </div>
              <div style={styles.modalActions}>
                <button onClick={addMidShiftItem} style={{ ...styles.btn, ...styles.successBtn }}>Add Items</button>
                <button onClick={() => setShowAddConsumption(false)} style={{ ...styles.btn, ...styles.cancelBtn }}>Cancel</button>
              </div>
            </div>
          </div>
        )}

        {/* END SHIFT MODAL */}
        {showEndShiftModal && (
          <div style={styles.modal}>
            <div style={styles.modalContent}>
              <h2 style={styles.modalTitle}>End Shift - Set Remaining Stock</h2>
              <p style={styles.modalInfo}>Enter remaining amounts for each item</p>
              <div style={styles.formGrid}>
                {items.map(item => (
                  <div key={item} style={styles.formField}>
                    <label style={styles.formLabel}>{item}</label>
                    <input
                      type="number"
                      min="0"
                      step="0.1"
                      value={shiftEndData[item]}
                      onChange={(e) => setShiftEndData({ ...shiftEndData, [item]: parseFloat(e.target.value) || 0 })}
                      style={styles.formInput}
                      placeholder="0"
                    />
                  </div>
                ))}
              </div>
              <div style={styles.modalActions}>
                <button onClick={endShift} style={{ ...styles.btn, ...styles.successBtn }}>End Shift & Calculate</button>
                <button onClick={() => setShowEndShiftModal(false)} style={{ ...styles.btn, ...styles.cancelBtn }}>Cancel</button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ============ ADMIN VIEW ============
  if (user?.role === 'admin') {
    return (
      <div style={styles.container}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.headerLeft}>
            <span style={styles.logo}>☕</span>
            <h1 style={styles.mainTitle}>SARAYA - Admin Panel</h1>
          </div>
          <div style={styles.userInfo}>
            <span>👨‍💼 {user.username}</span>
            <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
          </div>
        </div>

        <div style={styles.content}>
          {/* Tabs */}
          <div style={styles.tabs}>
            <button 
              onClick={() => setAdminView('dashboard')}
              style={{ ...styles.tabBtn, ...(adminView === 'dashboard' ? styles.tabBtnActive : {}) }}
            >
              📊 Dashboard
            </button>
            <button 
              onClick={() => setAdminView('stock')}
              style={{ ...styles.tabBtn, ...(adminView === 'stock' ? styles.tabBtnActive : {}) }}
            >
              📦 Stock Management
            </button>
            <button 
              onClick={() => setAdminView('shifts')}
              style={{ ...styles.tabBtn, ...(adminView === 'shifts' ? styles.tabBtnActive : {}) }}
            >
              👥 Completed Shifts
            </button>
          </div>

          {/* DASHBOARD TAB */}
          {adminView === 'dashboard' && (
            <>
              {/* Current Shift Status */}
              <div style={styles.section}>
                <h2 style={styles.sectionTitle}>Current Shift Status</h2>
                {currentShift ? (
                  <div style={styles.statusCard}>
                    <div style={styles.statusRow}>
                      <span style={styles.statusLabel}>Worker:</span>
                      <span style={styles.statusValue}>{currentShift.workerName}</span>
                    </div>
                    <div style={styles.statusRow}>
                      <span style={styles.statusLabel}>Start Time:</span>
                      <span style={styles.statusValue}>{currentShift.startTime}</span>
                    </div>
                    <div style={styles.statusRow}>
                      <span style={styles.statusLabel}>Status:</span>
                      <span style={{ ...styles.statusValue, color: '#10B981' }}>🟢 IN PROGRESS</span>
                    </div>
                  </div>
                ) : (
                  <p style={styles.noDataText}>No active shift</p>
                )}
              </div>

              {/* Total Stock Overview */}
              <div style={styles.section}>
                <h2 style={styles.sectionTitle}>Current Total Stock</h2>
                <div style={styles.stockGrid}>
                  {items.map(item => (
                    <div key={item} style={styles.stockCard}>
                      <span style={styles.stockLabel}>{item}</span>
                      <span style={styles.stockValue}>{totalStock[item]}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* STOCK MANAGEMENT TAB */}
          {adminView === 'stock' && (
            <div style={styles.section}>
              <h2 style={styles.sectionTitle}>Add Stock to Inventory</h2>
              <p style={styles.sectionSubtitle}>When owner receives new items, add them here</p>
              
              <button 
                onClick={() => setShowAddStockModal(true)}
                style={{ ...styles.actionBtn, ...styles.primaryBtn }}
              >
                ➕ Add Items to Stock
              </button>

              {/* Stock Summary */}
              <h3 style={styles.shiftTitle}>Current Stock Levels:</h3>
              <div style={styles.stockGrid}>
                {items.map(item => (
                  <div key={item} style={styles.stockCard}>
                    <span style={styles.stockLabel}>{item}</span>
                    <span style={styles.stockValue}>{totalStock[item]}</span>
                  </div>
                ))}
              </div>

              {/* Stock History Chart */}
              {shiftHistory.length > 0 && (
                <div style={styles.chartSection}>
                  <h3 style={styles.shiftTitle}>Stock Consumption Trend</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={shiftHistory.map((shift, idx) => ({
                      name: `Shift ${idx + 1}`,
                      total: Object.values(shift.consumption).reduce((a, b) => a + b, 0)
                    }))}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="total" fill="#B8860B" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          )}

          {/* SHIFTS TAB */}
          {adminView === 'shifts' && (
            <div style={styles.section}>
              <h2 style={styles.sectionTitle}>Completed Shifts</h2>
              {shiftHistory.length === 0 ? (
                <p style={styles.noDataText}>No completed shifts yet</p>
              ) : (
                shiftHistory.map((shift, idx) => (
                  <div key={shift.id} style={styles.shiftReportCard}>
                    <div style={styles.reportHeader}>
                      <span style={styles.reportTitle}>Shift #{idx + 1}</span>
                      <span style={styles.reportWorker}>{shift.workerName}</span>
                      <span style={styles.reportTime}>{shift.startDate} • {shift.startTime}</span>
                    </div>

                    <div style={styles.reportSection}>
                      <h4 style={styles.reportSubtitle}>Opening Stock:</h4>
                      <div style={styles.itemGrid}>
                        {Object.entries(shift.opening).filter(([_, v]) => v > 0).map(([key, val]) => (
                          <div key={key} style={styles.itemRow}>
                            <span>{key}:</span>
                            <span style={styles.itemValue}>{val}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div style={styles.reportSection}>
                      <h4 style={styles.reportSubtitle}>Consumption:</h4>
                      <div style={styles.itemGrid}>
                        {Object.entries(shift.consumption).filter(([_, v]) => v > 0).map(([key, val]) => (
                          <div key={key} style={styles.itemRow}>
                            <span>{key}:</span>
                            <span style={{ ...styles.itemValue, color: '#DC2626' }}>-{val}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div style={styles.reportSection}>
                      <h4 style={styles.reportSubtitle}>Remaining:</h4>
                      <div style={styles.itemGrid}>
                        {Object.entries(shift.closing).filter(([_, v]) => v > 0).map(([key, val]) => (
                          <div key={key} style={styles.itemRow}>
                            <span>{key}:</span>
                            <span style={{ ...styles.itemValue, color: '#10B981' }}>{val}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* ADD STOCK MODAL */}
        {showAddStockModal && (
          <div style={styles.modal}>
            <div style={styles.modalContent}>
              <h2 style={styles.modalTitle}>Add Items to Total Stock</h2>
              <p style={styles.modalInfo}>Enter quantities received from supplier</p>
              <div style={styles.formGrid}>
                {items.map(item => (
                  <div key={item} style={styles.formField}>
                    <label style={styles.formLabel}>{item}</label>
                    <input
                      type="number"
                      min="0"
                      step="0.1"
                      value={adminStockAdd[item]}
                      onChange={(e) => setAdminStockAdd({ ...adminStockAdd, [item]: parseFloat(e.target.value) || 0 })}
                      style={styles.formInput}
                      placeholder="0"
                    />
                  </div>
                ))}
              </div>
              <div style={styles.modalActions}>
                <button onClick={addToTotalStock} style={{ ...styles.btn, ...styles.successBtn }}>Add to Stock</button>
                <button onClick={() => setShowAddStockModal(false)} style={{ ...styles.btn, ...styles.cancelBtn }}>Cancel</button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }
}

// ============ STYLES ============
const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #F5F1E8 0%, #EDE5D8 100%)',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  },

  loginContainer: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #2C1810 0%, #4A2C1A 100%)',
  },

  loginCard: {
    background: '#F5F1E8',
    padding: '60px 40px',
    borderRadius: '12px',
    boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
    maxWidth: '400px',
    width: '90%',
    textAlign: 'center',
  },

  logo: {
    fontSize: '60px',
    marginBottom: '20px',
  },

  title: {
    fontSize: '36px',
    fontWeight: '700',
    color: '#2C1810',
    margin: '0 0 8px',
    letterSpacing: '2px',
  },

  subtitle: {
    fontSize: '14px',
    color: '#8B7B6B',
    margin: '0 0 30px',
    textTransform: 'uppercase',
    letterSpacing: '1px',
  },

  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },

  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },

  label: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#2C1810',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },

  input: {
    padding: '12px 16px',
    border: '2px solid #E8DED0',
    borderRadius: '6px',
    fontSize: '14px',
    fontFamily: 'inherit',
    backgroundColor: '#FAFAF8',
  },

  loginBtn: {
    padding: '14px 24px',
    background: 'linear-gradient(135deg, #B8860B 0%, #9B6F0A 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    fontSize: '15px',
    fontWeight: '600',
    cursor: 'pointer',
    marginTop: '10px',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    boxShadow: '0 4px 15px rgba(184, 134, 11, 0.3)',
  },

  demoSection: {
    marginTop: '30px',
    paddingTop: '20px',
    borderTop: '1px solid #E8DED0',
  },

  demoTitle: {
    fontSize: '12px',
    fontWeight: '600',
    color: '#2C1810',
    textTransform: 'uppercase',
    margin: '0 0 10px',
  },

  demoText: {
    fontSize: '12px',
    color: '#8B7B6B',
    margin: '6px 0',
  },

  header: {
    background: 'linear-gradient(135deg, #2C1810 0%, #3E2817 100%)',
    color: 'white',
    padding: '24px 40px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
  },

  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },

  mainTitle: {
    fontSize: '28px',
    fontWeight: '700',
    margin: '0',
    letterSpacing: '2px',
  },

  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    fontSize: '14px',
  },

  logoutBtn: {
    padding: '8px 16px',
    background: 'rgba(255,255,255,0.1)',
    color: 'white',
    border: '1px solid rgba(255,255,255,0.2)',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '12px',
    fontWeight: '600',
  },

  content: {
    padding: '40px',
    maxWidth: '1400px',
    margin: '0 auto',
  },

  section: {
    background: 'white',
    borderRadius: '10px',
    padding: '30px',
    marginBottom: '30px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
  },

  sectionTitle: {
    fontSize: '22px',
    fontWeight: '700',
    color: '#2C1810',
    margin: '0 0 24px',
    letterSpacing: '0.5px',
  },

  sectionSubtitle: {
    fontSize: '14px',
    color: '#8B7B6B',
    margin: '0 0 20px',
  },

  actionBtn: {
    padding: '16px 32px',
    border: 'none',
    borderRadius: '8px',
    fontSize: '15px',
    fontWeight: '600',
    cursor: 'pointer',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    marginBottom: '20px',
  },

  primaryBtn: {
    background: 'linear-gradient(135deg, #B8860B 0%, #9B6F0A 100%)',
    color: 'white',
    boxShadow: '0 4px 12px rgba(184, 134, 11, 0.3)',
  },

  secondaryBtn: {
    background: 'linear-gradient(135deg, #2C7A7B 0%, #235A5D 100%)',
    color: 'white',
    boxShadow: '0 4px 12px rgba(44, 122, 123, 0.3)',
  },

  dangerBtn: {
    background: 'linear-gradient(135deg, #DC2626 0%, #B91C1C 100%)',
    color: 'white',
    boxShadow: '0 4px 12px rgba(220, 38, 38, 0.3)',
  },

  formGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
    gap: '20px',
    marginBottom: '30px',
  },

  formField: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },

  formLabel: {
    fontSize: '12px',
    fontWeight: '600',
    color: '#2C1810',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },

  formInput: {
    padding: '10px 12px',
    border: '2px solid #E8DED0',
    borderRadius: '6px',
    fontSize: '14px',
    fontFamily: 'inherit',
    backgroundColor: 'white',
  },

  modal: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0,0,0,0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },

  modalContent: {
    background: 'white',
    borderRadius: '12px',
    padding: '40px',
    maxWidth: '700px',
    width: '90%',
    maxHeight: '90vh',
    overflowY: 'auto',
    boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
  },

  modalTitle: {
    fontSize: '20px',
    fontWeight: '700',
    color: '#2C1810',
    margin: '0 0 10px',
  },

  modalInfo: {
    fontSize: '13px',
    color: '#8B7B6B',
    margin: '0 0 25px',
  },

  modalActions: {
    display: 'flex',
    gap: '12px',
    marginTop: '30px',
  },

  btn: {
    padding: '12px 24px',
    border: 'none',
    borderRadius: '6px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    textTransform: 'uppercase',
    flex: 1,
  },

  successBtn: {
    background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
    color: 'white',
  },

  cancelBtn: {
    background: '#E8DED0',
    color: '#2C1810',
  },

  shiftBanner: {
    background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
    color: 'white',
    padding: '20px',
    borderRadius: '8px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '30px',
    fontWeight: '600',
  },

  shiftStatus: {
    fontSize: '16px',
    fontWeight: '700',
  },

  buttonRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '16px',
    marginBottom: '30px',
  },

  stockGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
    gap: '16px',
    marginTop: '20px',
  },

  stockItem: {
    background: '#FAFAF8',
    padding: '16px',
    borderRadius: '8px',
    border: '1px solid #E8DED0',
    textAlign: 'center',
  },

  stockCard: {
    background: 'linear-gradient(135deg, #F5F1E8 0%, #EDE5D8 100%)',
    padding: '20px 16px',
    borderRadius: '8px',
    border: '2px solid #E8DED0',
    textAlign: 'center',
  },

  stockLabel: {
    fontSize: '12px',
    fontWeight: '600',
    color: '#8B7B6B',
    textTransform: 'uppercase',
    display: 'block',
    marginBottom: '12px',
  },

  stockValue: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#B8860B',
  },

  itemLabel: {
    fontSize: '12px',
    color: '#8B7B6B',
  },

  itemValue: {
    fontSize: '14px',
    fontWeight: '700',
    color: '#2C1810',
  },

  historySection: {
    marginTop: '40px',
    paddingTop: '30px',
    borderTop: '2px solid #E8DED0',
  },

  historyTitle: {
    fontSize: '16px',
    fontWeight: '700',
    color: '#2C1810',
    marginBottom: '20px',
  },

  shiftCard: {
    background: '#FAFAF8',
    border: '1px solid #E8DED0',
    borderRadius: '8px',
    padding: '16px',
    marginBottom: '12px',
  },

  shiftHeader: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#8B7B6B',
    marginBottom: '12px',
  },

  consumptionGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))',
    gap: '8px',
  },

  consumptionItem: {
    background: 'white',
    padding: '8px 12px',
    borderRadius: '4px',
    fontSize: '11px',
  },

  shiftTitle: {
    fontSize: '14px',
    fontWeight: '700',
    color: '#2C1810',
    margin: '20px 0 16px',
  },

  additionsSection: {
    marginTop: '30px',
    paddingTop: '30px',
    borderTop: '2px solid #E8DED0',
  },

  additionItem: {
    background: '#FAFAF8',
    padding: '12px',
    borderRadius: '6px',
    marginBottom: '8px',
    fontSize: '12px',
    borderLeft: '4px solid #B8860B',
  },

  addTime: {
    fontWeight: '600',
    color: '#8B7B6B',
  },

  addItems: {
    marginLeft: '10px',
    color: '#2C1810',
  },

  tabs: {
    display: 'flex',
    gap: '12px',
    marginBottom: '30px',
    borderBottom: '2px solid #E8DED0',
    paddingBottom: '0',
  },

  tabBtn: {
    padding: '14px 20px',
    background: 'transparent',
    border: 'none',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    color: '#8B7B6B',
    borderBottom: '3px solid transparent',
    transition: 'all 0.2s',
  },

  tabBtnActive: {
    color: '#B8860B',
    borderBottomColor: '#B8860B',
  },

  statusCard: {
    background: '#FAFAF8',
    border: '2px solid #E8DED0',
    borderRadius: '8px',
    padding: '20px',
  },

  statusRow: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '12px 0',
    borderBottom: '1px solid #E8DED0',
  },

  statusLabel: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#8B7B6B',
  },

  statusValue: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#2C1810',
  },

  noDataText: {
    fontSize: '14px',
    color: '#8B7B6B',
    fontStyle: 'italic',
    textAlign: 'center',
    padding: '20px',
  },

  chartSection: {
    marginTop: '40px',
    paddingTop: '30px',
    borderTop: '2px solid #E8DED0',
  },

  shiftReportCard: {
    background: '#FAFAF8',
    border: '2px solid #E8DED0',
    borderRadius: '8px',
    padding: '20px',
    marginBottom: '20px',
  },

  reportHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
    paddingBottom: '15px',
    borderBottom: '2px solid #E8DED0',
  },

  reportTitle: {
    fontSize: '15px',
    fontWeight: '700',
    color: '#2C1810',
  },

  reportWorker: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#B8860B',
  },

  reportTime: {
    fontSize: '12px',
    color: '#8B7B6B',
  },

  reportSection: {
    marginBottom: '20px',
  },

  reportSubtitle: {
    fontSize: '13px',
    fontWeight: '700',
    color: '#2C1810',
    marginBottom: '12px',
    margin: '0 0 12px',
  },

  itemGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
    gap: '12px',
  },

  itemRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '12px',
    padding: '8px 12px',
    background: 'white',
    borderRadius: '4px',
    border: '1px solid #E8DED0',
  },
};
