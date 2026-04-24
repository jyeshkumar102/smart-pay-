
        // ================================================================
        // DB LAYER — simulates Node.js/Express + MongoDB via localStorage
        // In production: replace DB.* with fetch('/api/...') calls
        // ================================================================
        const DB = {
            _get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
            _set(k, v) { localStorage.setItem(k, JSON.stringify(v)); },

            // USER
            getUsers() { return this._get('sp_users') || []; },
            saveUser(u) {
                const users = this.getUsers();
                const idx = users.findIndex(x => x.id === u.id);
                if (idx >= 0) users[idx] = u; else users.push(u);
                this._set('sp_users', users);
            },
            findUser(identity) {
                return this.getUsers().find(u => u.email === identity || u.phone === identity);
            },
            getCurrentUser() { return this._get('sp_current_user'); },
            setCurrentUser(u) { this._set('sp_current_user', u); },
            clearCurrentUser() { localStorage.removeItem('sp_current_user'); },

            // TRANSACTIONS (per user)
            getTransactions(uid) { return this._get(`sp_txns_${uid}`) || defaultTransactions(); },
            saveTransactions(uid, txns) { this._set(`sp_txns_${uid}`, txns); },
            addTransaction(uid, txn) {
                const txns = this.getTransactions(uid);
                txns.unshift(txn);
                this.saveTransactions(uid, txns);
                return txn;
            },

            // BANKS (per user)
            getBanks(uid) { return this._get(`sp_banks_${uid}`) || [{ id: 'b1', name: 'HDFC Bank', last4: '4242', acno: 'XXXX4242', ifsc: 'HDFC0001234', primary: true }]; },
            saveBanks(uid, banks) { this._set(`sp_banks_${uid}`, banks); },

            // CARDS (per user)
            getCards(uid) { return this._get(`sp_cards_${uid}`) || [{ id: 'c1', type: 'Visa', last4: '5590', name: 'Aditya Sharma', expiry: '12/28' }]; },
            saveCards(uid, cards) { this._set(`sp_cards_${uid}`, cards); },

            // CONTACTS (per user)
            getContacts(uid) { return this._get(`sp_contacts_${uid}`) || defaultContacts(); },
            saveContacts(uid, contacts) { this._set(`sp_contacts_${uid}`, contacts); },

            // UPI IDs (per user)
            getUpiIds(uid) { return this._get(`sp_upi_${uid}`) || ['aditya@smartpay']; },
            saveUpiIds(uid, ids) { this._set(`sp_upi_${uid}`, ids); },

            // CATEGORIES (per user)
            getCategories(uid) { return this._get(`sp_cats_${uid}`) || defaultCategories(); },
            saveCategories(uid, cats) { this._set(`sp_cats_${uid}`, cats); },

            // UPI PIN (stored as simple hash simulation)
            getUpiPin(uid) { return this._get(`sp_upin_${uid}`); },
            saveUpiPin(uid, hashedPin) { this._set(`sp_upin_${uid}`, hashedPin); },
            clearUpiPin(uid) { localStorage.removeItem(`sp_upin_${uid}`); },

            // DAILY TRANSFER LIMIT
            getDailyLimit(uid) { 
                const d = this._get(`sp_dlimit_${uid}`);
                if (!d) return { date: null, used: 0 };
                const today = new Date().toDateString();
                if (d.date !== today) return { date: today, used: 0 }; // auto-reset
                return d;
            },
            saveDailyLimit(uid, data) { this._set(`sp_dlimit_${uid}`, data); },
            addDailyUsage(uid, amount) {
                const d = this.getDailyLimit(uid);
                const today = new Date().toDateString();
                const updated = { date: today, used: (d.date === today ? d.used : 0) + amount };
                this.saveDailyLimit(uid, updated);
                return updated;
            }
        };

        function defaultTransactions() {
            return [
                { id: 't1', type: 'expense', recipient: 'Amazon', amount: 1250, source: 'Card', category: 'Shopping', note: 'Order #AMZ123', time: 'Apr 22, 2026 • 10:30 AM', status: 'success' },
                { id: 't2', type: 'income', recipient: 'Salary Credited', amount: 25000, source: 'Bank', category: 'Income', note: 'Monthly salary', time: 'Apr 20, 2026 • 04:20 PM', status: 'success' },
                { id: 't3', type: 'expense', recipient: 'Swiggy', amount: 350, source: 'Wallet', category: 'Food & Dining', note: 'Lunch', time: 'Apr 19, 2026 • 01:15 PM', status: 'success' },
                { id: 't4', type: 'expense', recipient: 'Uber', amount: 250, source: 'Wallet', category: 'Transport', note: 'Airport ride', time: 'Mar 15, 2026 • 11:00 AM', status: 'success' },
                { id: 't5', type: 'expense', recipient: 'Netflix', amount: 499, source: 'Card', category: 'Entertainment', note: 'Monthly sub', time: 'Mar 10, 2026 • 08:45 PM', status: 'success' },
                { id: 't6', type: 'income', recipient: 'Freelance Payment', amount: 8000, source: 'Bank', category: 'Income', note: 'Design project', time: 'Feb 28, 2026 • 02:00 PM', status: 'success' },
                { id: 't7', type: 'expense', recipient: 'Zomato', amount: 420, source: 'Wallet', category: 'Food & Dining', note: 'Dinner', time: 'Feb 14, 2026 • 07:30 PM', status: 'success' },
                { id: 't8', type: 'expense', recipient: 'Electricity Bill', amount: 1800, source: 'Card', category: 'Bills & Utilities', note: 'Feb bill', time: 'Jan 30, 2026 • 10:00 AM', status: 'success' },
                { id: 't9', type: 'income', recipient: 'Salary Credited', amount: 25000, source: 'Bank', category: 'Income', note: 'Monthly salary', time: 'Jan 20, 2026 • 04:20 PM', status: 'success' },
                { id: 't10', type: 'expense', recipient: 'BookMyShow', amount: 600, source: 'Card', category: 'Entertainment', note: 'Movie tickets', time: 'Jan 12, 2026 • 06:00 PM', status: 'success' }
            ];
        }
        function defaultContacts() {
            return [
                { id: 'ct1', name: 'Rahul Kumar', phone: '+91 98001 12345', upi: 'rahul@hdfc' },
                { id: 'ct2', name: 'Priya Sharma', phone: '+91 99887 76655', upi: 'priya@upi' },
                { id: 'ct3', name: 'Arun Das', phone: '+91 87654 32100', upi: 'arun@sbi' }
            ];
        }
        function defaultCategories() {
            return [
                { name: 'Food & Dining', amt: 4250, budget: 5000, color: '#F97316' },
                { name: 'Shopping', amt: 2800, budget: 3000, color: '#2563EB' },
                { name: 'Transport', amt: 2150, budget: 2000, color: '#FDBA74' },
                { name: 'Entertainment', amt: 1650, budget: 1500, color: '#7C3AED' },
                { name: 'Bills & Utilities', amt: 4500, budget: 5000, color: '#16A34A' },
                { name: 'Others', amt: 2000, budget: 2500, color: '#DC2626' }
            ];
        }

        // ================================================================
        // STATE
        // ================================================================
        let currentUser = null;
        let state = {
            balance: 12450,
            transactions: [],
            banks: [], cards: [], contacts: [], upiIds: [],
            expenseCategories: [],
            upiPinSet: false,
            dailyLimitUsed: 0
        };

        function loadUserState(user) {
            currentUser = user;
            state.balance = user.balance || 12450;
            state.transactions = DB.getTransactions(user.id);
            state.banks = DB.getBanks(user.id);
            state.cards = DB.getCards(user.id);
            state.contacts = DB.getContacts(user.id);
            state.upiIds = DB.getUpiIds(user.id);
            state.expenseCategories = DB.getCategories(user.id);
            state.upiPinSet = !!DB.getUpiPin(user.id);
            const dl = DB.getDailyLimit(user.id);
            state.dailyLimitUsed = dl.date === new Date().toDateString() ? dl.used : 0;
        }

        function persistBalance() {
            if (!currentUser) return;
            currentUser.balance = state.balance;
            DB.saveUser(currentUser);
            DB.setCurrentUser(currentUser);
        }

        // ================================================================
        // AUTH
        // ================================================================
        function switchAuthTab(tab) {
            document.querySelectorAll('.auth-tab').forEach((t, i) => {
                t.classList.toggle('active', (i === 0 && tab === 'login') || (i === 1 && tab === 'signup'));
            });
            document.getElementById('form-login').classList.toggle('active', tab === 'login');
            document.getElementById('form-signup').classList.toggle('active', tab === 'signup');
        }

        function togglePass(inputId, icon) {
            const inp = document.getElementById(inputId);
            if (inp.type === 'password') { inp.type = 'text'; icon.setAttribute('data-lucide', 'eye-off'); }
            else { inp.type = 'password'; icon.setAttribute('data-lucide', 'eye'); }
            lucide.createIcons();
        }

        function handleLogin() {
            const identity = document.getElementById('login-identity').value.trim();
            const password = document.getElementById('login-password').value;
            let valid = true;

            if (!identity) {
                document.getElementById('login-identity-err').classList.add('show');
                valid = false;
            } else document.getElementById('login-identity-err').classList.remove('show');

            if (!password) {
                document.getElementById('login-pass-err').classList.add('show');
                valid = false;
            } else document.getElementById('login-pass-err').classList.remove('show');

            if (!valid) return;

            const btn = document.querySelector('#form-login .auth-btn');
            btn.classList.add('loading');
            btn.innerHTML = '<span class="auth-spinner"></span>Signing in...';

            // Simulate API call (replace with: fetch('/api/login', {method:'POST', body:JSON.stringify({identity,password})}) )
            setTimeout(() => {
                let user = DB.findUser(identity);

                // Demo account
                if (!user && (identity === 'demo@smartpay.in' || identity === 'demo') && password === 'demo1234') {
                    user = { id: 'demo', email: 'demo@smartpay.in', phone: '+91 98765 43210', firstName: 'Aditya', lastName: 'Sharma', balance: 12450, joinDate: 'January 2024', upiDefault: 'aditya@smartpay' };
                    DB.saveUser(user);
                }

                if (!user || user.password !== password) {
                    // Check demo case
                    if (user && !user.password && identity === 'demo@smartpay.in' && password === 'demo1234') {
                        // OK
                    } else {
                        btn.classList.remove('loading');
                        btn.innerHTML = 'Sign In to SmartPay';
                        showToast('error', 'Invalid credentials. Try demo@smartpay.in / demo1234');
                        return;
                    }
                }

                DB.setCurrentUser(user);
                loadUserState(user);
                btn.classList.remove('loading');
                btn.innerHTML = 'Sign In to SmartPay';
                launchApp(user);
            }, 1800);
        }

        function handleSignup() {
            const fname = document.getElementById('signup-fname').value.trim();
            const lname = document.getElementById('signup-lname').value.trim();
            const email = document.getElementById('signup-email').value.trim();
            const phone = document.getElementById('signup-phone').value.trim();
            const password = document.getElementById('signup-password').value;

            if (!fname || !lname || !email || !phone || !password) {
                showToast('error', 'Please fill in all fields.');
                return;
            }
            if (!isValidEmail(email)) {
                document.getElementById('signup-email-err').textContent = 'Enter a valid email address.';
                document.getElementById('signup-email-err').classList.add('show');
                return;
            }
            const rawPhone = phone.replace(/\D/g, '');
            if (rawPhone.length !== 10 || !/^[6-9]/.test(rawPhone)) {
                showToast('error', 'Enter a valid 10-digit Indian mobile number (starts with 6–9).');
                return;
            }
            if (password.length < 8) {
                showToast('error', 'Password must be at least 8 characters.');
                return;
            }
            if (DB.findUser(email)) {
                showToast('error', 'Account already exists with this email.');
                return;
            }

            const btn = document.querySelector('#form-signup .auth-btn');
            btn.classList.add('loading');
            btn.innerHTML = '<span class="auth-spinner"></span>Creating account...';

            // Simulate API call (replace with: fetch('/api/signup', {method:'POST', ...}) )
            setTimeout(() => {
                const user = {
                    id: 'u_' + Date.now(),
                    email, phone, password,
                    firstName: fname, lastName: lname,
                    balance: 0,
                    joinDate: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
                    upiDefault: fname.toLowerCase() + '@smartpay'
                };
                DB.saveUser(user);
                DB.setCurrentUser(user);
                loadUserState(user);
                btn.classList.remove('loading');
                btn.innerHTML = 'Create Account';
                launchApp(user);
            }, 2000);
        }

        function updateAvatars(user) {
            const initial = (user.firstName || 'A')[0].toUpperCase();
            const name = `${user.firstName || ''} ${user.lastName || ''}`.trim();
            document.getElementById('sidebar-avatar').textContent = initial;
            document.getElementById('sidebar-name').textContent = name;
            document.getElementById('header-avatar').textContent = initial;
            document.getElementById('profile-avatar-big').textContent = initial;
            document.getElementById('dash-greeting').textContent = `Hello, ${user.firstName || 'there'}! 👋`;
            document.getElementById('profile-name-display').textContent = name;
            document.getElementById('profile-email-display').textContent = user.email || '';
            document.getElementById('profile-phone-display').textContent = user.phone || '';
            const upiDefault = user.upiDefault || '';
            document.getElementById('profile-upi-display').textContent = upiDefault;
            document.getElementById('profile-upi-main').textContent = upiDefault;
            document.getElementById('card-holder-display').textContent = name;
            document.getElementById('profile-since').textContent = user.joinDate || 'Recently';
        }

        function logout() {
            if (!confirm('Sign out of SmartPay?')) return;
            DB.clearCurrentUser();
            document.getElementById('app-screen').style.display = 'none';
            document.getElementById('app-screen').classList.remove('visible');
            const authEl = document.getElementById('auth-screen');
            authEl.style.display = 'flex';
            authEl.classList.remove('screen-exit');
            document.getElementById('login-identity').value = '';
            document.getElementById('login-password').value = '';
            showToast('info', 'You have been signed out.');
        }

        // ================================================================
        // NAVIGATION
        // ================================================================
        function navigateTo(viewId) {
            document.querySelectorAll('.sidebar-item').forEach(el => {
                el.classList.remove('active');
                if (el.dataset.view === viewId) el.classList.add('active');
            });
            document.querySelectorAll('.view-content').forEach(el => el.classList.remove('active'));
            const viewEl = document.getElementById(`view-${viewId}`);
            if (viewEl) viewEl.classList.add('active');

            if (viewId === 'dashboard' || viewId === 'tracker') initCharts();
            if (viewId === 'tracker') { renderBudgetTracker(); renderCategoryManager(); }
            if (viewId === 'dashboard') renderDashboardBudgets();
            if (viewId === 'contacts') renderContacts();
            if (viewId === 'profile') { renderUpiIds(); updatePinStatusBadge(); updateDailyLimitBar(); }
            if (viewId === 'wallet') renderMethods();
            if (viewId === 'reports') { setTimeout(() => { populateReportYears(); renderReports(); lucide.createIcons(); }, 50); }
            closeMobileMenu();
        }

        // ================================================================
        // UI RENDERING
        // ================================================================
        function updateUI() {
            const fmt = (n) => `₹${n.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
            document.getElementById('header-balance').textContent = fmt(state.balance);
            document.querySelectorAll('.balance-val').forEach(el => el.textContent = fmt(state.balance));

            const totalExp = state.transactions.filter(t => t.type === 'expense').reduce((a, b) => a + b.amount, 0);
            document.getElementById('dash-total-expenses').textContent = fmt(totalExp);

            const totalBudget = state.expenseCategories.reduce((a, b) => a + b.budget, 0);
            const totalSpent = state.expenseCategories.reduce((a, b) => a + b.amt, 0);
            const remaining = totalBudget - totalSpent;

            const remEl = document.getElementById('dash-budget-remain');
            remEl.textContent = `₹${Math.max(0, remaining).toLocaleString()}`;
            remEl.style.color = remaining < 0 ? 'var(--red)' : 'var(--text-primary)';

            const statusEl = document.getElementById('dash-budget-status');
            statusEl.textContent = remaining < 0 ? 'Budget Overspent' : 'Within Limits';
            statusEl.style.color = remaining < 0 ? 'var(--red)' : 'var(--green)';

            renderTransactions();
            renderMethods();
            renderDashboardBudgets();
            renderBudgetTracker();
            renderUpiIds();

            if (document.getElementById('view-dashboard').classList.contains('active') ||
                document.getElementById('view-tracker').classList.contains('active')) initCharts();

            lucide.createIcons();
        }

        function renderDashboardBudgets() {
            const container = document.getElementById('dash-budget-bars');
            const sorted = [...state.expenseCategories].sort((a, b) => (b.amt / b.budget) - (a.amt / a.budget)).slice(0, 4);
            container.innerHTML = sorted.map(c => {
                const pct = Math.min(100, (c.amt / c.budget) * 100);
                const clr = pct > 90 ? 'var(--red)' : c.color;
                return `<div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.4rem;">
                <span style="font-size:0.68rem;color:var(--text-secondary);font-weight:600;">${c.name}</span>
                <span style="font-size:0.68rem;font-weight:700;color:${pct > 100 ? 'var(--red)' : 'var(--text-primary)'};">₹${c.amt}/₹${c.budget}</span>
            </div>
            <div class="progress-bar"><div class="progress-fill" style="width:${pct}%;background:${clr};"></div></div>
        </div>`;
            }).join('');
        }

        function renderBudgetTracker() {
            const list = document.getElementById('budget-detailed-list');
            const legend = document.getElementById('tracker-legend');
            if (!list) return;

            list.innerHTML = state.expenseCategories.map(c => {
                const pct = (c.amt / c.budget) * 100;
                const isOver = c.amt > c.budget;
                return `<div style="display:grid;grid-template-columns:1fr 2fr 1fr;gap:1rem;align-items:center;">
            <div>
                <div style="display:flex;align-items:center;gap:0.5rem;margin-bottom:0.25rem;">
                    <div style="width:8px;height:8px;border-radius:50%;background:${c.color};flex-shrink:0;"></div>
                    <span style="font-size:0.82rem;font-weight:700;">${c.name}</span>
                </div>
                <span style="font-size:0.68rem;color:var(--text-muted);">Limit: ₹${c.budget.toLocaleString()}</span>
            </div>
            <div>
                <div class="progress-bar">
                    <div class="progress-fill" style="width:${Math.min(100, pct)}%;background:${isOver ? 'var(--red)' : c.color};"></div>
                </div>
                <div style="font-size:0.62rem;color:var(--text-muted);margin-top:0.3rem;">${Math.round(pct)}% used</div>
            </div>
            <div style="text-align:right;">
                <div style="font-size:0.9rem;font-weight:800;color:${isOver ? 'var(--red)' : 'var(--text-primary)'};">₹${c.amt.toLocaleString()}</div>
                <div style="font-size:0.68rem;font-weight:600;color:${isOver ? 'var(--red)' : 'var(--text-muted)'};">
                    ${isOver ? '⚠ +₹' + (c.amt - c.budget) : (Math.round(100 - pct) + '% left')}
                </div>
            </div>
        </div>`;
            }).join('');

            if (legend) {
                legend.innerHTML = state.expenseCategories.map(c => `
            <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.75rem;">
                <div style="display:flex;align-items:center;gap:0.5rem;">
                    <div style="width:8px;height:8px;border-radius:50%;background:${c.color};"></div>
                    <span style="color:var(--text-secondary);">${c.name}</span>
                </div>
                <span style="font-weight:700;">₹${c.amt.toLocaleString()}</span>
            </div>`).join('');
            }

            const totalBudget = state.expenseCategories.reduce((a, b) => a + b.budget, 0);
            const overspent = state.expenseCategories.filter(c => c.amt > c.budget);
            const insightEl = document.getElementById('budget-insight');
            if (insightEl) {
                insightEl.innerHTML = overspent.length > 0
                    ? `⚠ You've exceeded budget in <b>${overspent.length}</b> ${overspent.length === 1 ? 'category' : 'categories'}. Consider reducing <b>${overspent[0].name}</b> spending.`
                    : `✓ You're within your ₹${totalBudget.toLocaleString()} monthly budget. Saved about <b>₹${(totalBudget - state.expenseCategories.reduce((a, b) => a + b.amt, 0)).toLocaleString()}</b> so far.`;
            }
            renderCategoryManager();
        }

        function renderTransactions() {
            const mini = document.getElementById('mini-transactions');
            const full = document.getElementById('full-txn-table');

            const typeFilter = document.getElementById('txn-filter')?.value || 'all';
            const catFilter = document.getElementById('txn-cat-filter')?.value || 'all';

            let filtered = state.transactions;
            if (typeFilter !== 'all') filtered = filtered.filter(t => t.type === typeFilter);
            if (catFilter !== 'all') filtered = filtered.filter(t => t.category === catFilter);

            if (mini) {
                mini.innerHTML = state.transactions.slice(0, 5).map(t => `
            <div style="display:flex;align-items:center;justify-content:space-between;">
                <div style="display:flex;align-items:center;gap:0.625rem;">
                    <div style="width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:${t.type === 'income' ? 'rgba(22,163,74,0.1)' : 'rgba(249,115,22,0.1)'};border:1px solid ${t.type === 'income' ? 'rgba(22,163,74,0.2)' : 'rgba(249,115,22,0.2)'};">
                        <i data-lucide="${t.type === 'income' ? 'arrow-down-left' : 'arrow-up-right'}" style="width:14px;height:14px;color:${t.type === 'income' ? 'var(--green)' : 'var(--primary)'};display:block;"></i>
                    </div>
                    <div>
                        <div style="font-size:0.78rem;font-weight:700;">${t.recipient}</div>
                        <div style="font-size:0.65rem;color:var(--text-muted);">${t.category} · ${t.time.split('•')[0].trim()}</div>
                    </div>
                </div>
                <div style="text-align:right;">
                    <div style="font-size:0.8rem;font-weight:800;color:${t.type === 'income' ? 'var(--green)' : 'var(--red)'};">${t.type === 'income' ? '+' : '-'}₹${t.amount.toLocaleString()}</div>
                </div>
            </div>`).join('');
            }

            if (full) {
                full.innerHTML = filtered.length === 0
                    ? `<tr><td colspan="6" style="padding:2rem;text-align:center;color:var(--text-muted);">No transactions found.</td></tr>`
                    : filtered.map(t => `
            <tr style="border-bottom:1px solid var(--border);transition:background 0.15s;" onmouseover="this.style.background='#FFF7F0'" onmouseout="this.style.background=''">
                <td style="padding:1rem;color:var(--text-muted);font-size:0.75rem;">${t.time}</td>
                <td style="padding:1rem;">
                    <div style="font-weight:700;font-size:0.82rem;">${t.recipient}</div>
                    <div style="font-size:0.65rem;color:var(--text-muted);">${t.note || ''}</div>
                </td>
                <td style="padding:1rem;">
                    <span style="background:rgba(249,115,22,0.08);border:1px solid rgba(249,115,22,0.15);color:var(--primary);padding:0.2rem 0.6rem;border-radius:99px;font-size:0.65rem;font-weight:700;">${t.category}</span>
                </td>
                <td style="padding:1rem;font-size:0.78rem;color:var(--text-secondary);">${t.source || 'UPI'}</td>
                <td style="padding:1rem;">
                    <span class="status-badge ${t.status === 'success' ? 'status-success' : t.status === 'pending' ? 'status-pending' : 'status-failed'}">
                        ${t.status === 'success' ? '✓' : t.status === 'pending' ? '⏳' : '✗'} ${t.status || 'success'}
                    </span>
                </td>
                <td style="padding:1rem;text-align:right;font-weight:800;font-size:0.88rem;color:${t.type === 'income' ? 'var(--green)' : 'var(--red)'};">
                    ${t.type === 'income' ? '+' : '-'}₹${t.amount.toLocaleString()}
                </td>
            </tr>`).join('');
            }
            lucide.createIcons();
        }

        function renderMethods() {
            const bList = document.getElementById('bank-list');
            const cList = document.getElementById('card-list');
            const sourceSelect = document.getElementById('pay-source');
            if (!bList) return;

            bList.innerHTML = state.banks.map(b => `
        <div style="padding:0.75rem;background:var(--bg-base);border-radius:0.75rem;border:1px solid var(--border);display:flex;align-items:center;gap:0.625rem;justify-content:space-between;">
            <div style="display:flex;align-items:center;gap:0.625rem;">
                <i data-lucide="landmark" style="width:14px;height:14px;color:var(--blue);display:block;flex-shrink:0;"></i>
                <div>
                    <div style="font-size:0.78rem;font-weight:700;">${b.name}</div>
                    <div style="font-size:0.65rem;color:var(--text-muted);">•••• ${b.last4}${b.primary ? ' · Primary' : ''}</div>
                </div>
            </div>
            <button onclick="removeBank('${b.id}')" style="background:none;border:none;cursor:pointer;color:var(--text-muted);padding:0.25rem;" title="Remove">
                <i data-lucide="x" style="width:12px;height:12px;display:block;"></i>
            </button>
        </div>`).join('');

            cList.innerHTML = state.cards.map(c => `
        <div style="padding:0.75rem;background:var(--bg-base);border-radius:0.75rem;border:1px solid var(--border);display:flex;align-items:center;gap:0.625rem;justify-content:space-between;">
            <div style="display:flex;align-items:center;gap:0.625rem;">
                <i data-lucide="credit-card" style="width:14px;height:14px;color:var(--purple);display:block;flex-shrink:0;"></i>
                <div>
                    <div style="font-size:0.78rem;font-weight:700;">${c.type} Card</div>
                    <div style="font-size:0.65rem;color:var(--text-muted);">•••• ${c.last4} · ${c.expiry || '--/--'}</div>
                </div>
            </div>
            <button onclick="removeCard('${c.id}')" style="background:none;border:none;cursor:pointer;color:var(--text-muted);padding:0.25rem;" title="Remove">
                <i data-lucide="x" style="width:12px;height:12px;display:block;"></i>
            </button>
        </div>`).join('');

            if (sourceSelect) {
                sourceSelect.innerHTML = '<option value="Wallet Balance">Wallet Balance</option>';
                state.banks.forEach(b => sourceSelect.innerHTML += `<option value="${b.name}">${b.name}</option>`);
                state.cards.forEach(c => sourceSelect.innerHTML += `<option value="${c.type} •${c.last4}">${c.type} ••••${c.last4}</option>`);
            }
            lucide.createIcons();
        }

        function renderContacts() {
            const grid = document.getElementById('contacts-grid');
            if (!grid) return;
            grid.innerHTML = state.contacts.map(c => `
        <div class="glass-card" style="padding:1.25rem;display:flex;flex-direction:column;gap:0.75rem;">
            <div style="display:flex;align-items:center;gap:0.875rem;">
                <div class="contact-avatar">${(c.name || '?')[0].toUpperCase()}</div>
                <div>
                    <div style="font-size:0.85rem;font-weight:700;">${c.name}</div>
                    <div style="font-size:0.7rem;color:var(--text-muted);">${c.upi || 'No UPI'}</div>
                </div>
            </div>
            <div style="font-size:0.72rem;color:var(--text-secondary);">${c.phone || ''}</div>
            <div style="display:flex;gap:0.5rem;margin-top:0.25rem;">
                <button onclick="quickPayContact('${c.name}','${c.upi || c.phone}')" class="btn-gold" style="flex:1;padding:0.5rem;font-size:0.72rem;">Pay</button>
                <button onclick="removeContact('${c.id}')" class="btn-ghost" style="padding:0.5rem;font-size:0.72rem;color:var(--red);border-color:rgba(220,38,38,0.3);">Remove</button>
            </div>
        </div>`).join('');
            if (state.contacts.length === 0) grid.innerHTML = `<div style="color:var(--text-muted);font-size:0.82rem;padding:2rem;grid-column:1/-1;">No contacts yet. Add some to quickly send money!</div>`;
        }

        function renderUpiIds() {
            const list = document.getElementById('upi-id-list');
            if (!list) return;
            list.innerHTML = state.upiIds.map((upi, i) => `
        <div style="display:flex;align-items:center;justify-content:space-between;padding:0.75rem;background:var(--bg-base);border-radius:0.625rem;border:1px solid ${i === 0 ? 'var(--primary-border)' : 'var(--border)'};">
            <div style="display:flex;align-items:center;gap:0.625rem;">
                <i data-lucide="at-sign" style="width:14px;height:14px;color:${i === 0 ? 'var(--primary)' : 'var(--text-muted)'};display:block;"></i>
                <span style="font-size:0.82rem;font-weight:${i === 0 ? 700 : 500};color:${i === 0 ? 'var(--primary)' : 'var(--text-primary)'};">${upi}</span>
                ${i === 0 ? '<span style="font-size:0.6rem;background:var(--primary-glow);border:1px solid var(--primary-border);color:var(--primary);padding:1px 6px;border-radius:99px;font-weight:700;">Primary</span>' : ''}
            </div>
            ${state.upiIds.length > 1 ? `<button onclick="removeUpiId(${i})" style="background:none;border:none;cursor:pointer;color:var(--text-muted);"><i data-lucide="x" style="width:12px;height:12px;display:block;"></i></button>` : ''}
        </div>`).join('');
            lucide.createIcons();
        }

        // ================================================================
        // PAYMENT PROCESSING (simulates backend transaction API)
        // ================================================================
        function simulatePaymentSteps(cb) {
            const steps = ['proc-step1', 'proc-step2', 'proc-step3'];
            const lines = ['proc-line1', 'proc-line2'];
            const msgs = ['Initiating transaction...', 'Verifying with bank...', 'Completing transfer...'];

            steps.forEach(s => { const el = document.getElementById(s); if (el) { el.className = 'step-dot'; } });
            lines.forEach(l => { const el = document.getElementById(l); if (el) { el.className = 'step-line'; } });

            document.getElementById('proc-step1').classList.add('active');
            document.getElementById('processing-msg').textContent = msgs[0];

            setTimeout(() => {
                document.getElementById('proc-step1').className = 'step-dot done';
                document.getElementById('proc-line1').className = 'step-line done';
                document.getElementById('proc-step2').className = 'step-dot active';
                document.getElementById('processing-msg').textContent = msgs[1];
            }, 800);

            setTimeout(() => {
                document.getElementById('proc-step2').className = 'step-dot done';
                document.getElementById('proc-line2').className = 'step-line done';
                document.getElementById('proc-step3').className = 'step-dot active';
                document.getElementById('processing-msg').textContent = msgs[2];
            }, 1600);

            setTimeout(() => {
                document.getElementById('proc-step3').className = 'step-dot done';
                cb();
            }, 2400);
        }

        function handleQuickPay(e) {
            e.preventDefault();
            const to = document.getElementById('dash-pay-to').value.trim();
            const cat = document.getElementById('dash-pay-category').value;
            const amt = parseFloat(document.getElementById('dash-pay-amt').value);
            const pinInput = document.getElementById('dash-pay-upi-pin').value;

            // If a UPI PIN is set, validate it before processing
            if (state.upiPinSet) {
                const stored = DB.getUpiPin(currentUser.id);
                if (!pinInput) { showToast('error', 'Enter your UPI PIN to proceed.'); return; }
                if (simpleHash(pinInput) !== stored) {
                    showToast('error', 'Incorrect UPI PIN.');
                    document.getElementById('dash-pay-upi-pin').value = '';
                    return;
                }
            }

            if (processTransaction(to || 'Quick Pay', amt, cat, 'UPI')) {
                e.target.reset();
                document.getElementById('dash-pay-amt').value = 500;
                document.getElementById('btn-amt').textContent = '500';
            }
        }

        function submitPayment(e) {
            e.preventDefault();
            const to = document.getElementById('pay-to').value.trim();
            const amt = parseFloat(document.getElementById('pay-amt').value);
            const cat = document.getElementById('pay-category').value;
            const source = document.getElementById('pay-source').value;
            const note = document.getElementById('pay-note').value;
            const result = processTransaction(to, amt, cat, source, note);
            // Only reset form if payment went through immediately (no PIN pending)
            if (result && !state._pendingPayment) {
                hidePaymentForm();
                e.target.reset();
            }
        }

        // ================================================================
        // VALIDATION
        // ================================================================
        function isValidEmail(e) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e); }
        function isValidUPI(u) { return /^[\w.\-]{3,}@[\w]{3,}$/.test(u); }
        function isValidPhone(p) { return /^(\+91|0)?[6-9]\d{9}$/.test(p.replace(/\s/g, '')); }
        function isValidIFSC(i) { return /^[A-Z]{4}0[A-Z0-9]{6}$/.test(i.toUpperCase()); }
        function isValidAccountNo(a) { return /^\d{9,18}$/.test(a.replace(/\s/g, '')); }

        function validatePhone(input, msgId) {
            const el = msgId ? document.getElementById(msgId) : input.nextElementSibling;
            if (!el) return;
            if (isValidPhone(input.value)) {
                input.classList.add('field-valid'); input.classList.remove('field-invalid');
                el.className = 'field-msg valid'; el.textContent = '✓ Valid mobile number';
            } else if (input.value.length > 4) {
                input.classList.add('field-invalid'); input.classList.remove('field-valid');
                el.className = 'field-msg invalid'; el.textContent = 'Enter a valid Indian mobile number';
            } else { input.className = 'input-dark'; el.textContent = ''; }
        }

        function validateUPI(input, msgId) {
            const el = msgId ? document.getElementById(msgId) : null;
            if (!el) return;
            if (isValidUPI(input.value)) {
                input.classList.add('field-valid'); input.classList.remove('field-invalid');
                el.className = 'field-msg valid'; el.textContent = '✓ Valid UPI ID format';
            } else if (input.value.length > 3) {
                input.classList.add('field-invalid'); input.classList.remove('field-valid');
                el.className = 'field-msg invalid'; el.textContent = 'Format: username@bankhandle';
            } else { input.className = 'input-dark'; el.textContent = ''; }
        }

        function validateIFSC(input, msgId) {
            const val = input.value.toUpperCase();
            input.value = val;
            const el = msgId ? document.getElementById(msgId) : document.getElementById('ifsc-msg');
            if (!el) return;
            if (isValidIFSC(val)) {
                input.classList.add('field-valid'); input.classList.remove('field-invalid');
                el.className = 'field-msg valid'; el.textContent = `✓ IFSC: ${val.substring(0, 4)} Bank`;
            } else if (val.length > 4) {
                input.classList.add('field-invalid'); input.classList.remove('field-valid');
                el.className = 'field-msg invalid'; el.textContent = 'Format: ABCD0123456 (11 chars)';
            } else { input.className = 'input-dark'; el.textContent = ''; }
        }

        function validateAccountNo(input, msgId) {
            const el = msgId ? document.getElementById(msgId) : document.getElementById('account-no-msg');
            if (!el) return;
            if (isValidAccountNo(input.value)) {
                input.classList.add('field-valid'); input.classList.remove('field-invalid');
                el.className = 'field-msg valid'; el.textContent = '✓ Account number valid';
            } else if (input.value.length > 6) {
                input.classList.add('field-invalid'); input.classList.remove('field-valid');
                el.className = 'field-msg invalid'; el.textContent = 'Enter 9–18 digit account number';
            } else { input.className = 'input-dark'; el.textContent = ''; }
        }

        function validateAmount(input) {
            const el = document.getElementById('amt-msg');
            const amt = parseFloat(input.value);
            if (!el) return;
            if (amt > 0 && amt > state.balance) {
                input.classList.add('field-invalid');
                el.className = 'field-msg invalid'; el.textContent = `Exceeds balance (₹${state.balance.toLocaleString()})`;
            } else if (amt > 0) {
                input.classList.add('field-valid'); input.classList.remove('field-invalid');
                el.className = 'field-msg valid'; el.textContent = '';
            } else { input.className = 'input-dark'; el.textContent = ''; }
        }

        function validateSignupPass(input) {
            const el = document.getElementById('signup-pass-strength');
            if (!el) return;
            const val = input.value;
            if (val.length === 0) { el.textContent = ''; return; }
            let strength = 0;
            if (val.length >= 8) strength++;
            if (/[A-Z]/.test(val)) strength++;
            if (/[0-9]/.test(val)) strength++;
            if (/[^A-Za-z0-9]/.test(val)) strength++;
            const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
            const colors = ['', 'var(--red)', 'var(--primary-dark)', 'var(--primary)', 'var(--green)'];
            el.textContent = `Password strength: ${labels[strength]}`;
            el.style.color = colors[strength];
        }

        function verifyBankAccount() {
            const acno = document.getElementById('pay-account-no').value;
            const ifsc = document.getElementById('pay-ifsc').value.toUpperCase();
            const res = document.getElementById('bank-verify-result');
            if (!acno || !ifsc) { showToast('error', 'Enter account number and IFSC first.'); return; }
            if (!isValidAccountNo(acno) || !isValidIFSC(ifsc)) { showToast('error', 'Invalid account details.'); return; }

            res.style.display = 'block';
            res.innerHTML = '<span class="auth-spinner" style="border-color:rgba(249,115,22,0.3);border-top-color:var(--primary);"></span> Verifying...';

            // Simulate bank API call (replace with: fetch('/api/verify-bank', {method:'POST', body:JSON.stringify({acno,ifsc})}) )
            setTimeout(() => {
                res.innerHTML = `✓ Account verified · ${ifsc.substring(0, 4)} Bank · ••••${acno.slice(-4)}`;
                res.style.background = 'rgba(22,163,74,0.08)';
                res.style.borderColor = 'rgba(22,163,74,0.25)';
                res.style.color = 'var(--green)';
            }, 1500);
        }

        function formatCardNumber(input) {
            let val = input.value.replace(/\D/g, '').substring(0, 16);
            input.value = val.replace(/(.{4})/g, '$1 ').trim();
            const msgEl = document.getElementById('card-number-msg');
            if (msgEl) {
                if (val.length === 16) { msgEl.className = 'field-msg valid'; msgEl.textContent = '✓ Valid card number'; }
                else if (val.length > 0) { msgEl.className = 'field-msg invalid'; msgEl.textContent = `${16 - val.length} more digits needed`; }
                else msgEl.textContent = '';
            }
        }

        function formatExpiry(input) {
            let val = input.value.replace(/\D/g, '');
            if (val.length >= 2) val = val.substring(0, 2) + '/' + val.substring(2, 4);
            input.value = val;
            const msgEl = document.getElementById('card-expiry-msg');
            if (msgEl && val.length === 5) {
                const [mm, yy] = val.split('/');
                const now = new Date(); const m = parseInt(mm); const y = parseInt('20' + yy);
                if (m < 1 || m > 12) { msgEl.className = 'field-msg invalid'; msgEl.textContent = 'Invalid month'; }
                else if (y < now.getFullYear() || (y === now.getFullYear() && m <= now.getMonth())) { msgEl.className = 'field-msg invalid'; msgEl.textContent = 'Card expired'; }
                else { msgEl.className = 'field-msg valid'; msgEl.textContent = '✓ Valid expiry'; }
            }
        }

        // ================================================================
        // BUDGET / PROFILE / CONTACTS ACTIONS
        // ================================================================
        function populateBudgetForm() {
            const c = document.getElementById('budget-form-fields');
            c.innerHTML = state.expenseCategories.map(cat => `
        <div style="display:flex;align-items:center;gap:0.625rem;">
            <div style="width:10px;height:10px;border-radius:50%;background:${cat.color};flex-shrink:0;"></div>
            <div style="flex:1;">
                <label style="display:block;font-size:0.68rem;text-transform:uppercase;letter-spacing:0.08em;color:var(--text-secondary);font-weight:700;margin-bottom:0.3rem;">${cat.name} (₹)</label>
                <input type="number" id="budget-input-${cat.name.replace(/\s/g,'-')}" value="${cat.budget}" class="input-dark" min="0">
            </div>
        </div>`).join('');
        }

        function updateBudgets(e) {
            e.preventDefault();
            state.expenseCategories.forEach(cat => {
                const el = document.getElementById(`budget-input-${cat.name.replace(/\s/g,'-')}`);
                if (el) cat.budget = parseFloat(el.value) || 0;
            });
            DB.saveCategories(currentUser.id, state.expenseCategories);
            closeModal();
            updateUI();
            showToast('success', 'Budget limits updated!');
        }

        function saveProfile(e) {
            e.preventDefault();
            const fname = document.getElementById('edit-fname').value.trim();
            const lname = document.getElementById('edit-lname').value.trim();
            const email = document.getElementById('edit-email').value.trim();
            const phone = document.getElementById('edit-phone').value.trim();
            if (!fname) { showToast('error', 'Name required.'); return; }

            currentUser.firstName = fname;
            currentUser.lastName = lname;
            if (email) currentUser.email = email;
            if (phone) currentUser.phone = phone;
            DB.saveUser(currentUser);
            DB.setCurrentUser(currentUser);
            closeModal();
            updateAvatars(currentUser);
            showToast('success', 'Profile updated!');
        }

        function addBank(e) {
            e.preventDefault();
            const name = document.getElementById('bank-name-input').value;
            const acno = document.getElementById('bank-acno-input').value.trim();
            const ifsc = document.getElementById('bank-ifsc-input').value.trim().toUpperCase();
            const last4 = document.getElementById('bank-last4-input').value.trim();
            if (!isValidAccountNo(acno)) { showToast('error', 'Invalid account number.'); return; }
            if (!isValidIFSC(ifsc)) { showToast('error', 'Invalid IFSC code.'); return; }

            state.banks.push({ id: 'b_' + Date.now(), name, last4: last4 || acno.slice(-4), acno, ifsc });
            DB.saveBanks(currentUser.id, state.banks);
            closeModal();
            renderMethods();
            showToast('success', `${name} account added!`);
        }

        function removeBank(id) {
            state.banks = state.banks.filter(b => b.id !== id);
            DB.saveBanks(currentUser.id, state.banks);
            renderMethods();
            showToast('info', 'Bank account removed.');
        }

        function addCard(e) {
            e.preventDefault();
            const type = document.getElementById('card-type-input').value;
            const numRaw = document.getElementById('card-number-input').value.replace(/\s/g, '');
            const expiry = document.getElementById('card-expiry-input').value;
            const name = document.getElementById('card-name-input').value.trim();
            if (numRaw.length !== 16) { showToast('error', 'Enter a valid 16-digit card number.'); return; }
            state.cards.push({ id: 'c_' + Date.now(), type, last4: numRaw.slice(-4), expiry, name });
            DB.saveCards(currentUser.id, state.cards);
            closeModal();
            renderMethods();
            showToast('success', `${type} card added!`);
        }

        function removeCard(id) {
            state.cards = state.cards.filter(c => c.id !== id);
            DB.saveCards(currentUser.id, state.cards);
            renderMethods();
            showToast('info', 'Card removed.');
        }

        function addFunds(e) {
            e.preventDefault();
            const amt = parseFloat(document.getElementById('add-funds-input').value);
            const src = document.getElementById('add-funds-source').value;
            if (isNaN(amt) || amt <= 0) { showToast('error', 'Enter a valid amount.'); return; }
            state.balance += amt;
            persistBalance();
            DB.addTransaction(currentUser.id, {
                id: 'txn_' + Date.now(), type: 'income', recipient: 'Funds Added', amount: amt, source: src,
                category: 'Income', note: 'Added to wallet',
                time: new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true }),
                status: 'success'
            });
            state.transactions = DB.getTransactions(currentUser.id);
            closeModal();
            updateUI();
            showToast('success', `₹${amt.toLocaleString()} added to wallet!`);
        }

        function addContact(e) {
            e.preventDefault();
            const name = document.getElementById('contact-name-input').value.trim();
            const phone = document.getElementById('contact-phone-input').value.trim();
            const upi = document.getElementById('contact-upi-input').value.trim();
            if (!name) { showToast('error', 'Name required.'); return; }
            state.contacts.push({ id: 'ct_' + Date.now(), name, phone, upi });
            DB.saveContacts(currentUser.id, state.contacts);
            closeModal();
            renderContacts();
            showToast('success', `${name} added to contacts!`);
        }

        function removeContact(id) {
            state.contacts = state.contacts.filter(c => c.id !== id);
            DB.saveContacts(currentUser.id, state.contacts);
            renderContacts();
            showToast('info', 'Contact removed.');
        }

        function quickPayContact(name, upi) {
            navigateTo('payment');
            showPaymentForm('mobile');
            setTimeout(() => {
                document.getElementById('pay-to').value = upi || name;
            }, 300);
        }

        function addUpiId(e) {
            e.preventDefault();
            const upi = document.getElementById('new-upi-input').value.trim();
            if (!isValidUPI(upi)) { showToast('error', 'Enter a valid UPI ID.'); return; }
            if (state.upiIds.includes(upi)) { showToast('error', 'UPI ID already added.'); return; }
            state.upiIds.push(upi);
            DB.saveUpiIds(currentUser.id, state.upiIds);
            closeModal();
            renderUpiIds();
            showToast('success', `UPI ID ${upi} added!`);
        }

        function removeUpiId(idx) {
            if (state.upiIds.length <= 1) { showToast('error', 'Cannot remove primary UPI ID.'); return; }
            state.upiIds.splice(idx, 1);
            DB.saveUpiIds(currentUser.id, state.upiIds);
            renderUpiIds();
        }

        function setFundAmt(amt) {
            document.getElementById('add-funds-input').value = amt;
        }

        // ================================================================
        // PAYMENT FORM
        // ================================================================
        function showPaymentForm(type) {
            const titles = { mobile: 'Send to Mobile / UPI', bank: 'Bank Transfer (NEFT/IMPS)' };
            const labels = { mobile: 'UPI ID / Mobile Number', bank: 'Account Holder Name' };
            document.getElementById('payment-title').textContent = titles[type] || 'Payment Details';
            document.getElementById('recipient-label').textContent = labels[type] || 'Recipient';
            document.getElementById('bank-extra-fields').style.display = type === 'bank' ? 'flex' : 'none';
            document.getElementById('payment-form-container').style.display = 'block';
            document.getElementById('view-payment').scrollIntoView({ behavior: 'smooth' });
            document.getElementById('upi-validation-msg').textContent = '';

            // Add live UPI validation for mobile mode
            const payTo = document.getElementById('pay-to');
            if (type === 'mobile') {
                payTo.oninput = function () { validateUPI(this, 'upi-validation-msg'); };
                payTo.placeholder = 'user@upi or mobile number';
            } else {
                payTo.oninput = null;
                payTo.placeholder = 'Account holder name';
            }
        }

        function hidePaymentForm() {
            document.getElementById('payment-form-container').style.display = 'none';
        }

        // ================================================================
        // CHARTS
        // ================================================================
        let pieCharts = {}; let lineChart = null;
        function initCharts() {
            const ids = ['trackerPieChart'];
            ids.forEach(id => {
                const canvas = document.getElementById(id);
                if (!canvas) return;
                const ctx = canvas.getContext('2d');
                if (pieCharts[id]) pieCharts[id].destroy();
                pieCharts[id] = new Chart(ctx, {
                    type: 'doughnut',
                    data: {
                        datasets: [{
                            data: state.expenseCategories.map(c => c.amt),
                            backgroundColor: state.expenseCategories.map(c => c.color),
                            borderWidth: 2,
                            borderColor: '#fff',
                            hoverOffset: 8
                        }],
                        labels: state.expenseCategories.map(c => c.name)
                    },
                    options: {
                        maintainAspectRatio: false,
                        cutout: '72%',
                        plugins: {
                            legend: { display: false },
                            tooltip: {
                                callbacks: { label: (ctx) => ` ₹${ctx.raw.toLocaleString()}` }
                            }
                        }
                    }
                });
            });

            // Dashboard line chart (optional canvas)
            const ctxLine = document.getElementById('spendingLineChart')?.getContext('2d');
            if (ctxLine) {
                if (lineChart) lineChart.destroy();
                lineChart = new Chart(ctxLine, {
                    type: 'line',
                    data: {
                        labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
                        datasets: [{
                            data: [1200, 3100, 2400, 3800],
                            borderColor: '#F97316', tension: 0.4, fill: true,
                            backgroundColor: 'rgba(249,115,22,0.07)',
                            pointBackgroundColor: '#F97316', pointRadius: 4
                        }]
                    },
                    options: {
                        maintainAspectRatio: false,
                        plugins: { legend: { display: false } },
                        scales: {
                            x: { grid: { color: 'rgba(0,0,0,0.04)' }, ticks: { color: '#9CA3AF', font: { size: 10 } } },
                            y: { grid: { color: 'rgba(0,0,0,0.04)' }, ticks: { color: '#9CA3AF', font: { size: 10 }, callback: v => '₹' + v } }
                        }
                    }
                });
            }
        }

        // ================================================================
        // MODAL SYSTEM
        // ================================================================
        function openModal(type) {
            document.getElementById('modal-container').classList.remove('hidden');
            document.querySelectorAll('.modal-card').forEach(el => el.classList.add('hidden'));
            const el = document.getElementById(`modal-${type}`);
            if (el) el.classList.remove('hidden');
            if (type === 'edit-budget') populateBudgetForm();
            if (type === 'edit-profile') {
                document.getElementById('edit-fname').value = currentUser?.firstName || '';
                document.getElementById('edit-lname').value = currentUser?.lastName || '';
                document.getElementById('edit-email').value = currentUser?.email || '';
                document.getElementById('edit-phone').value = currentUser?.phone || '';
            }
            lucide.createIcons();
        }

        function closeModal() {
            document.getElementById('modal-container').classList.add('hidden');
            document.querySelectorAll('.modal-card').forEach(el => el.classList.add('hidden'));
        }

        // Close modal on backdrop click
        document.getElementById('modal-container').addEventListener('click', function (e) {
            if (e.target === this) closeModal();
        });

        // ================================================================
        // PAYMENT METHOD SELECTION
        // ================================================================
        function selectQuickMethod(id) {
            document.querySelectorAll('.method-btn').forEach(b => b.classList.remove('active'));
            document.getElementById(`q-${id}`).classList.add('active');
        }

        // ================================================================
        // TOAST NOTIFICATIONS
        // ================================================================
        function showToast(type, msg) {
            const container = document.getElementById('toast-container');
            const colors = { success: 'var(--green)', error: 'var(--red)', info: 'var(--primary)', warning: 'var(--primary-dark)' };
            const icons = { success: 'check-circle', error: 'alert-circle', info: 'info', warning: 'alert-triangle' };
            const toast = document.createElement('div');
            toast.className = 'toast';
            toast.innerHTML = `
        <div class="toast-icon" style="background:rgba(${type === 'success' ? '22,163,74' : type === 'error' ? '220,38,38' : '249,115,22'},0.1);">
            <i data-lucide="${icons[type] || 'info'}" style="width:16px;height:16px;color:${colors[type] || 'var(--primary)'};display:block;"></i>
        </div>
        <div style="flex:1;">
            <div style="font-size:0.8rem;font-weight:700;">${msg}</div>
        </div>
        <button onclick="this.parentElement.remove()" style="background:none;border:none;cursor:pointer;color:var(--text-muted);">
            <i data-lucide="x" style="width:14px;height:14px;display:block;"></i>
        </button>`;
            container.appendChild(toast);
            lucide.createIcons();
            setTimeout(() => {
                toast.classList.add('removing');
                setTimeout(() => toast.remove(), 300);
            }, 4000);
        }

        // ================================================================
        // MOBILE MENU
        // ================================================================
        function toggleMobileMenu() {
            document.getElementById('sidebar').classList.toggle('open');
            document.getElementById('sidebar-overlay').classList.toggle('open');
        }
        function closeMobileMenu() {
            document.getElementById('sidebar').classList.remove('open');
            document.getElementById('sidebar-overlay').classList.remove('open');
        }

        // ================================================================
        // TOGGLE SWITCH STYLES
        // ================================================================
        document.querySelectorAll('.toggle-switch').forEach(sw => {
            sw.addEventListener('click', function () {
                const isActive = this.classList.contains('active');
                this.style.background = isActive ? '#E5E7EB' : 'var(--primary)';
                const dot = this.children[0];
                dot.style.left = isActive ? '3px' : 'auto';
                dot.style.right = isActive ? 'auto' : '3px';
                dot.style.background = isActive ? 'var(--text-muted)' : '#000';
            });
        });

        // ================================================================
        // FEATURE 1: UPI PIN SETUP, RESET & VERIFICATION
        // ================================================================
        // Simple deterministic hash (simulates bcrypt in a real backend)
        function simpleHash(pin) {
            let h = 5381;
            for (let i = 0; i < pin.length; i++) h = ((h << 5) + h) + pin.charCodeAt(i);
            return 'sp_' + Math.abs(h).toString(36) + '_' + pin.length;
        }

        function openUpiPinModal(mode) {
            // mode: 'setup' | 'reset' | 'verify'
            document.getElementById('modal-container').classList.remove('hidden');
            document.querySelectorAll('.modal-card').forEach(el => el.classList.add('hidden'));
            document.getElementById('modal-upi-pin').classList.remove('hidden');
            document.getElementById('upi-pin-mode').value = mode;

            const titleEl = document.getElementById('upi-pin-title');
            const subtitleEl = document.getElementById('upi-pin-subtitle');
            const resetLink = document.getElementById('upi-pin-forgot-link');
            const recoverySection = document.getElementById('upi-pin-recovery');

            if (mode === 'setup') {
                titleEl.textContent = 'Set UPI PIN';
                subtitleEl.textContent = 'Create a secure 4–6 digit PIN to authorise payments';
                resetLink.style.display = 'none';
                recoverySection.style.display = 'none';
            } else if (mode === 'reset') {
                titleEl.textContent = 'Reset UPI PIN';
                subtitleEl.textContent = 'Verify your identity then set a new PIN';
                resetLink.style.display = 'none';
                recoverySection.style.display = 'block';
            } else if (mode === 'verify') {
                titleEl.textContent = 'Enter UPI PIN';
                subtitleEl.textContent = 'Confirm your PIN to proceed with the transaction';
                resetLink.style.display = 'block';
                recoverySection.style.display = 'none';
            }

            // Clear fields
            ['upi-pin-input', 'upi-pin-confirm', 'upi-pin-recovery-email'].forEach(id => {
                const el = document.getElementById(id); if (el) el.value = '';
            });
            document.getElementById('upi-pin-dots').innerHTML = renderPinDots('');
            document.getElementById('upi-pin-confirm-dots').innerHTML = mode === 'verify' ? '' : renderPinDots('');
            document.getElementById('upi-pin-confirm-row').style.display = mode === 'verify' ? 'none' : 'flex';
            document.getElementById('upi-pin-msg').textContent = '';
            lucide.createIcons();
        }

        function renderPinDots(val, maxLen = 6) {
            const len = val.length;
            return Array.from({ length: 6 }, (_, i) => {
                const filled = i < len;
                return `<div style="width:14px;height:14px;border-radius:50%;border:2px solid ${filled ? 'var(--primary)' : 'var(--border)'};background:${filled ? 'var(--primary)' : 'transparent'};transition:all 0.2s;"></div>`;
            }).join('');
        }

        function onPinInput(inputId, dotsId) {
            const inp = document.getElementById(inputId);
            // Keep only digits, max 6
            inp.value = inp.value.replace(/\D/g, '').substring(0, 6);
            document.getElementById(dotsId).innerHTML = renderPinDots(inp.value);
            validatePinStrength(inp.value);
        }

        function validatePinStrength(pin) {
            const msgEl = document.getElementById('upi-pin-msg');
            if (!msgEl) return;
            if (pin.length === 0) { msgEl.textContent = ''; return; }
            if (pin.length < 4) {
                msgEl.className = 'field-msg invalid'; msgEl.textContent = 'PIN must be at least 4 digits'; return;
            }
            // Weak patterns
            const seq = '0123456789012345';
            const rep = /^(.)\1+$/.test(pin);
            const seqFwd = seq.includes(pin);
            const seqBwd = seq.includes(pin.split('').reverse().join(''));
            if (rep) { msgEl.className = 'field-msg invalid'; msgEl.textContent = 'Avoid repeated digits (e.g. 1111)'; return; }
            if ((seqFwd || seqBwd) && pin.length <= 5) { msgEl.className = 'field-msg invalid'; msgEl.textContent = 'Avoid sequential PINs (e.g. 1234)'; return; }
            if (pin.length >= 6) { msgEl.className = 'field-msg valid'; msgEl.textContent = '✓ Strong PIN'; }
            else if (pin.length >= 4) { msgEl.className = 'field-msg'; msgEl.style.color = 'var(--primary)'; msgEl.textContent = '⚡ Good — use 6 digits for stronger security'; }
        }

        function submitUpiPin(e) {
            e.preventDefault();
            const mode = document.getElementById('upi-pin-mode').value;
            const pin = document.getElementById('upi-pin-input').value;
            const msgEl = document.getElementById('upi-pin-msg');

            if (mode === 'verify') {
                const stored = DB.getUpiPin(currentUser.id);
                if (!stored) { msgEl.className = 'field-msg invalid'; msgEl.textContent = 'No PIN set. Please set one first.'; return; }
                if (simpleHash(pin) !== stored) {
                    msgEl.className = 'field-msg invalid'; msgEl.textContent = 'Incorrect PIN. Try again.';
                    document.getElementById('upi-pin-input').value = '';
                    document.getElementById('upi-pin-dots').innerHTML = renderPinDots('');
                    // Shake animation
                    const card = document.getElementById('modal-upi-pin');
                    card.style.animation = 'pinShake 0.4s ease';
                    setTimeout(() => card.style.animation = '', 400);
                    return;
                }
                // PIN verified — proceed with pending payment
                closeModal();
                if (state._pendingPayment) {
                    const p = state._pendingPayment;
                    state._pendingPayment = null;
                    processTransactionConfirmed(p.to, p.amt, p.category, p.source, p.note);
                    // Clean up Send Money form if it was open
                    const payForm = document.getElementById('pay-form');
                    if (payForm) payForm.reset();
                    hidePaymentForm();
                }
                return;
            }

            if (mode === 'reset') {
                const recoveryEmail = document.getElementById('upi-pin-recovery-email').value.trim();
                if (!recoveryEmail || recoveryEmail !== currentUser.email) {
                    msgEl.className = 'field-msg invalid'; msgEl.textContent = 'Email does not match your account.'; return;
                }
            }

            if (pin.length < 4) { msgEl.className = 'field-msg invalid'; msgEl.textContent = 'PIN too short (min 4 digits)'; return; }
            const confirm = document.getElementById('upi-pin-confirm').value;
            if (pin !== confirm) { msgEl.className = 'field-msg invalid'; msgEl.textContent = 'PINs do not match!'; return; }

            DB.saveUpiPin(currentUser.id, simpleHash(pin));
            state.upiPinSet = true;
            closeModal();
            updatePinStatusBadge();
            showToast('success', mode === 'reset' ? 'UPI PIN reset successfully!' : 'UPI PIN set successfully!');
        }

        function updatePinStatusBadge() {
            const badge = document.getElementById('upi-pin-status-badge');
            const settingsBadge = document.getElementById('settings-pin-badge');
            const setupBtn = document.getElementById('upi-pin-setup-btn');
            const resetBtn = document.getElementById('upi-pin-reset-btn');
            if (state.upiPinSet) {
                if (badge) {
                    badge.textContent = '✓ PIN Active';
                    badge.style.background = 'rgba(22,163,74,0.12)';
                    badge.style.color = 'var(--green)';
                    badge.style.border = '1px solid rgba(22,163,74,0.25)';
                }
                if (settingsBadge) { settingsBadge.textContent = 'Active'; settingsBadge.style.background = 'rgba(22,163,74,0.12)'; settingsBadge.style.color = 'var(--green)'; }
                if (setupBtn) setupBtn.style.display = 'none';
                if (resetBtn) resetBtn.style.display = 'inline-flex';
            } else {
                if (badge) {
                    badge.textContent = '⚠ PIN Not Set';
                    badge.style.background = 'rgba(220,38,38,0.12)';
                    badge.style.color = 'var(--red)';
                    badge.style.border = '1px solid rgba(220,38,38,0.25)';
                }
                if (settingsBadge) { settingsBadge.textContent = 'Not Set'; settingsBadge.style.background = 'rgba(220,38,38,0.12)'; settingsBadge.style.color = 'var(--red)'; }
                if (setupBtn) setupBtn.style.display = 'inline-flex';
                if (resetBtn) resetBtn.style.display = 'none';
            }
        }

        // ================================================================
        // FEATURE 2: STRICT 10-DIGIT PHONE VALIDATION
        // ================================================================
        function strictPhoneInput(input, msgId) {
            // Strip all non-digits
            let raw = input.value.replace(/\D/g, '');
            // If user typed +91 prefix, strip it
            if (raw.startsWith('91') && raw.length > 10) raw = raw.substring(2);
            raw = raw.substring(0, 10);
            input.value = raw;
            const el = msgId ? document.getElementById(msgId) : null;
            if (!el) return;
            if (raw.length === 0) { el.textContent = ''; input.classList.remove('field-valid','field-invalid'); return; }
            if (raw.length < 10) {
                input.classList.add('field-invalid'); input.classList.remove('field-valid');
                el.className = 'field-msg invalid'; el.textContent = `${10 - raw.length} more digit${10 - raw.length > 1 ? 's' : ''} needed`;
            } else if (!/^[6-9]/.test(raw)) {
                input.classList.add('field-invalid'); input.classList.remove('field-valid');
                el.className = 'field-msg invalid'; el.textContent = 'Indian mobile numbers start with 6–9';
            } else {
                input.classList.add('field-valid'); input.classList.remove('field-invalid');
                el.className = 'field-msg valid'; el.textContent = '✓ Valid 10-digit mobile number';
            }
        }

        // ================================================================
        // FEATURE 3: UPI TRANSFER LIMITS (₹1 min, ₹1,00,000 max, daily ₹1L)
        // ================================================================
        const UPI_MIN = 1;
        const UPI_MAX = 100000;
        const UPI_DAILY_LIMIT = 100000;

        function validateTransferAmount(input, msgId) {
            const el = msgId ? document.getElementById(msgId) : null;
            const amt = parseFloat(input.value);
            if (!el) return;
            if (!input.value || isNaN(amt)) { el.textContent = ''; input.classList.remove('field-valid','field-invalid'); return; }

            const dailyUsed = state.dailyLimitUsed || 0;
            const dailyRemaining = UPI_DAILY_LIMIT - dailyUsed;

            if (amt < UPI_MIN) {
                input.classList.add('field-invalid'); input.classList.remove('field-valid');
                el.className = 'field-msg invalid'; el.textContent = `Minimum transfer is ₹${UPI_MIN}`;
            } else if (amt > UPI_MAX) {
                input.classList.add('field-invalid'); input.classList.remove('field-valid');
                el.className = 'field-msg invalid'; el.textContent = `Maximum per transaction: ₹${UPI_MAX.toLocaleString('en-IN')}`;
            } else if (amt > dailyRemaining) {
                input.classList.add('field-invalid'); input.classList.remove('field-valid');
                el.className = 'field-msg invalid'; el.textContent = `Exceeds daily limit. Remaining today: ₹${dailyRemaining.toLocaleString('en-IN')}`;
            } else if (amt > state.balance) {
                input.classList.add('field-invalid'); input.classList.remove('field-valid');
                el.className = 'field-msg invalid'; el.textContent = `Insufficient balance (₹${state.balance.toLocaleString('en-IN')})`;
            } else {
                input.classList.add('field-valid'); input.classList.remove('field-invalid');
                const remaining = UPI_MAX - amt;
                el.className = 'field-msg valid'; el.textContent = `✓ Valid · Daily remaining: ₹${(dailyRemaining - amt).toLocaleString('en-IN')}`;
            }
        }

        function getDailyLimitDisplay() {
            const used = state.dailyLimitUsed || 0;
            const remaining = UPI_DAILY_LIMIT - used;
            return { used, remaining, pct: Math.min(100, (used / UPI_DAILY_LIMIT) * 100) };
        }

        function updateDailyLimitBar() {
            const d = getDailyLimitDisplay();
            const bar = document.getElementById('daily-limit-bar');
            const used = document.getElementById('daily-limit-used');
            const rem = document.getElementById('daily-limit-rem');
            if (bar) bar.style.width = d.pct + '%';
            if (bar) bar.style.background = d.pct > 90 ? 'var(--red)' : d.pct > 70 ? 'var(--primary)' : 'var(--green)';
            if (used) used.textContent = `₹${d.used.toLocaleString('en-IN')}`;
            if (rem) rem.textContent = `₹${d.remaining.toLocaleString('en-IN')}`;
        }

        // ================================================================
        // OVERRIDE processTransaction to inject PIN verify + limits
        // ================================================================
        function processTransaction(to, amt, category, source, note = '') {
            if (!to || !to.trim()) { showToast('error', 'Please enter a recipient.'); return false; }
            if (isNaN(amt) || amt < UPI_MIN) { showToast('error', `Minimum transfer is ₹${UPI_MIN}`); return false; }
            if (amt > UPI_MAX) { showToast('error', `Maximum per transaction is ₹${UPI_MAX.toLocaleString('en-IN')}`); return false; }

            const dailyUsed = state.dailyLimitUsed || 0;
            if (amt + dailyUsed > UPI_DAILY_LIMIT) {
                const remaining = UPI_DAILY_LIMIT - dailyUsed;
                showToast('error', `Daily limit reached! Remaining: ₹${remaining.toLocaleString('en-IN')}`);
                return false;
            }

            if (source === 'Wallet Balance' && amt > state.balance) {
                showToast('error', `Insufficient balance. Available: ₹${state.balance.toLocaleString('en-IN')}`);
                return false;
            }

            // If UPI PIN is set, require PIN verification
            if (state.upiPinSet) {
                state._pendingPayment = { to, amt, category, source, note };
                openUpiPinModal('verify');
                return true;
            }

            // No PIN set — proceed
            processTransactionConfirmed(to, amt, category, source, note);
            return true;
        }

        function processTransactionConfirmed(to, amt, category, source, note = '') {
            openModal('processing');
            simulatePaymentSteps(() => {
                if (source === 'Wallet Balance') state.balance -= amt;
                persistBalance();

                // Update daily limit
                const dl = DB.addDailyUsage(currentUser.id, amt);
                state.dailyLimitUsed = dl.used;

                const txn = {
                    id: 'txn_' + Date.now(),
                    type: 'expense',
                    recipient: to,
                    amount: amt,
                    source: source,
                    category: category,
                    note: note,
                    time: new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true }),
                    status: 'success'
                };

                DB.addTransaction(currentUser.id, txn);
                state.transactions = DB.getTransactions(currentUser.id);

                const catObj = state.expenseCategories.find(c => c.name === category);
                if (catObj) catObj.amt += amt;
                DB.saveCategories(currentUser.id, state.expenseCategories);

                closeModal();
                setTimeout(() => {
                    document.getElementById('success-msg').textContent = `₹${amt.toLocaleString()} sent to ${to}`;
                    document.getElementById('success-detail').innerHTML = `
                <div style="display:flex;flex-direction:column;gap:0.5rem;">
                    <div style="display:flex;justify-content:space-between;"><span style="color:var(--text-muted);">To</span><span style="font-weight:700;">${to}</span></div>
                    <div style="display:flex;justify-content:space-between;"><span style="color:var(--text-muted);">Amount</span><span style="font-weight:700;color:var(--red);">-₹${amt.toLocaleString()}</span></div>
                    <div style="display:flex;justify-content:space-between;"><span style="color:var(--text-muted);">Via</span><span style="font-weight:700;">${source}</span></div>
                    <div style="display:flex;justify-content:space-between;"><span style="color:var(--text-muted);">Category</span><span style="font-weight:700;">${category}</span></div>
                    <div style="display:flex;justify-content:space-between;"><span style="color:var(--text-muted);">Daily Remaining</span><span style="font-weight:700;color:var(--primary);">₹${(UPI_DAILY_LIMIT - state.dailyLimitUsed).toLocaleString('en-IN')}</span></div>
                    <div style="display:flex;justify-content:space-between;"><span style="color:var(--text-muted);">Ref ID</span><span style="font-weight:600;color:var(--primary);font-family:'DM Mono',monospace;font-size:0.72rem;">${txn.id}</span></div>
                </div>`;
                    openModal('success');
                    updateUI();
                    updateDailyLimitBar();
                }, 100);
            });
        }

        // ================================================================
        // REPORTS — Full Year Spending Analytics
        // ================================================================
        let rptTrendChart = null, rptCatChart = null, rptYearlyChart = null;

        function parseTransactionDate(timeStr) {
            if (!timeStr) return null;
            // Strip bullet separator used in display: "May 26, 2025 • 10:30 AM" → "May 26, 2025 10:30 AM"
            const cleaned = timeStr.replace(/\s*[•·]\s*/g, ' ').trim();
            const d = new Date(cleaned);
            return isNaN(d) ? null : d;
        }

        function getReportTransactions() {
            const txns = state.transactions || [];
            const yearSel = document.getElementById('report-year-select');
            const catSel = document.getElementById('rpt-cat-filter');
            const year = yearSel ? yearSel.value : 'all';
            const cat = catSel ? catSel.value : 'all';
            return txns.filter(t => {
                const d = parseTransactionDate(t.time);
                const matchYear = year === 'all' || (d && d.getFullYear().toString() === year);
                const matchCat = cat === 'all' || t.category === cat;
                return matchYear && matchCat;
            });
        }

        function populateReportYears() {
            const txns = state.transactions || [];
            const years = [...new Set(txns.map(t => {
                const d = parseTransactionDate(t.time);
                return d ? d.getFullYear() : null;
            }).filter(Boolean))].sort((a,b) => b - a);

            const sel = document.getElementById('report-year-select');
            if (!sel) return;
            const cur = sel.value;
            sel.innerHTML = '<option value="all">All Years</option>' + years.map(y => `<option value="${y}">${y}</option>`).join('');
            if (years.map(String).includes(cur)) sel.value = cur;

            const catSel = document.getElementById('rpt-cat-filter');
            if (catSel) {
                const cats = [...new Set(txns.filter(t=>t.type==='expense').map(t=>t.category).filter(Boolean))];
                catSel.innerHTML = '<option value="all">All Categories</option>' + cats.map(c=>`<option value="${c}">${c}</option>`).join('');
            }
        }

        function getPeriodGroups(txns) {
            const period = document.getElementById('report-period-select')?.value || 'monthly';
            const groups = {};
            const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
            txns.forEach(t => {
                const d = parseTransactionDate(t.time);
                if (!d) return;
                let key;
                if (period === 'monthly') key = `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
                else if (period === 'quarterly') {
                    const q = Math.floor(d.getMonth() / 3) + 1;
                    key = `Q${q} ${d.getFullYear()}`;
                } else key = `${d.getFullYear()}`;
                if (!groups[key]) groups[key] = { income: 0, expense: 0, txns: [], cats: {} };
                if (t.type === 'income') groups[key].income += t.amount;
                else if (t.type === 'expense') {
                    groups[key].expense += t.amount;
                    groups[key].cats[t.category] = (groups[key].cats[t.category] || 0) + t.amount;
                }
                groups[key].txns.push(t);
            });

            // Sort keys chronologically
            const sorted = Object.entries(groups).sort(([a],[b]) => {
                return sortPeriodKey(a) - sortPeriodKey(b);
            });
            return sorted;
        }

        function sortPeriodKey(k) {
            const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
            if (/^\d{4}$/.test(k)) return parseInt(k) * 100;
            const qm = k.match(/Q(\d) (\d{4})/);
            if (qm) return parseInt(qm[2]) * 100 + parseInt(qm[1]) * 3;
            const parts = k.split(' ');
            return parseInt(parts[1]) * 100 + MONTHS.indexOf(parts[0]);
        }

        function renderReports() {
            populateReportYears();
            const allTxns = getReportTransactions();
            const groups = getPeriodGroups(allTxns);

            const totalExp = allTxns.filter(t=>t.type==='expense').reduce((a,t)=>a+t.amount,0);
            const totalInc = allTxns.filter(t=>t.type==='income').reduce((a,t)=>a+t.amount,0);
            const net = totalInc - totalExp;
            const months = groups.length || 1;
            const fmt = n => `₹${Math.abs(n).toLocaleString('en-IN')}`;

            document.getElementById('rpt-total-spent').textContent = fmt(totalExp);
            document.getElementById('rpt-total-income').textContent = fmt(totalInc);
            const netEl = document.getElementById('rpt-net-savings');
            netEl.textContent = (net < 0 ? '−' : '') + fmt(net);
            netEl.style.color = net < 0 ? 'var(--red)' : 'var(--blue)';
            document.getElementById('rpt-avg-monthly').textContent = fmt(totalExp / months);
            document.getElementById('rpt-txn-count').textContent = allTxns.length;

            const yearSel = document.getElementById('report-year-select')?.value || 'all';
            document.getElementById('rpt-period-label').textContent = yearSel === 'all' ? 'All time' : `Year ${yearSel}`;

            renderTrendChart(groups);
            renderCategoryPie(allTxns);
            renderYearlyChart();
            renderReportTable();
        }

        function renderTrendChart(groups) {
            const labels = groups.map(([k])=>k);
            const expData = groups.map(([,v])=>v.expense);
            const incData = groups.map(([,v])=>v.income);
            const ctx = document.getElementById('rpt-trend-chart')?.getContext('2d');
            if (!ctx) return;
            if (rptTrendChart) rptTrendChart.destroy();
            rptTrendChart = new Chart(ctx, {
                type: 'line',
                data: {
                    labels,
                    datasets: [
                        { label: 'Expenses', data: expData, borderColor: '#F97316', backgroundColor: 'rgba(249,115,22,0.08)', tension: 0.4, fill: true, pointRadius: 4, pointBackgroundColor: '#F97316', borderWidth: 2 },
                        { label: 'Income', data: incData, borderColor: '#16A34A', backgroundColor: 'rgba(22,163,74,0.06)', tension: 0.4, fill: true, pointRadius: 4, pointBackgroundColor: '#16A34A', borderWidth: 2 }
                    ]
                },
                options: {
                    responsive: true, maintainAspectRatio: true,
                    plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => ` ₹${ctx.parsed.y.toLocaleString('en-IN')}` } } },
                    scales: {
                        x: { grid: { color: 'rgba(0,0,0,0.04)' }, ticks: { font: { size: 10 }, color: '#9CA3AF' } },
                        y: { grid: { color: 'rgba(0,0,0,0.04)' }, ticks: { font: { size: 10 }, color: '#9CA3AF', callback: v => `₹${(v/1000).toFixed(0)}k` } }
                    }
                }
            });
        }

        function renderCategoryPie(txns) {
            const expTxns = txns.filter(t=>t.type==='expense');
            const catMap = {};
            expTxns.forEach(t => { catMap[t.category] = (catMap[t.category]||0) + t.amount; });
            const sorted = Object.entries(catMap).sort(([,a],[,b])=>b-a).slice(0,8);
            const COLORS = ['#F97316','#2563EB','#FDBA74','#7C3AED','#16A34A','#DC2626','#FF8C42','#6ECFF6'];
            const labels = sorted.map(([k])=>k);
            const data = sorted.map(([,v])=>v);

            const ctx = document.getElementById('rpt-cat-chart')?.getContext('2d');
            if (!ctx) return;
            if (rptCatChart) rptCatChart.destroy();
            rptCatChart = new Chart(ctx, {
                type: 'doughnut',
                data: { labels, datasets: [{ data, backgroundColor: COLORS.slice(0,data.length), borderWidth: 0, hoverOffset: 4 }] },
                options: {
                    responsive: true, maintainAspectRatio: true, cutout: '65%',
                    plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => ` ₹${c.parsed.toLocaleString('en-IN')}` } } }
                }
            });

            const total = data.reduce((a,b)=>a+b,0) || 1;
            document.getElementById('rpt-cat-legend').innerHTML = sorted.map(([k,v],i) =>
                `<div style="display:flex;align-items:center;justify-content:space-between;font-size:0.7rem;">
                    <span style="display:flex;align-items:center;gap:0.4rem;"><span style="width:8px;height:8px;border-radius:50%;background:${COLORS[i]||'#ccc'};flex-shrink:0;display:inline-block;"></span><span style="color:var(--text-secondary);">${k}</span></span>
                    <span style="font-weight:700;color:var(--text-primary);">${((v/total)*100).toFixed(1)}%</span>
                </div>`
            ).join('');
        }

        function renderYearlyChart() {
            const txns = state.transactions || [];
            const yearMap = {};
            txns.forEach(t => {
                const d = parseTransactionDate(t.time);
                if (!d) return;
                const yr = d.getFullYear().toString();
                if (!yearMap[yr]) yearMap[yr] = { income: 0, expense: 0 };
                if (t.type === 'income') yearMap[yr].income += t.amount;
                else if (t.type === 'expense') yearMap[yr].expense += t.amount;
            });

            const years = Object.keys(yearMap).sort();
            const ctx = document.getElementById('rpt-yearly-chart')?.getContext('2d');
            if (!ctx) return;
            if (rptYearlyChart) rptYearlyChart.destroy();
            rptYearlyChart = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: years,
                    datasets: [
                        { label: 'Income', data: years.map(y=>yearMap[y].income), backgroundColor: 'rgba(22,163,74,0.75)', borderRadius: 6, borderSkipped: false },
                        { label: 'Expenses', data: years.map(y=>yearMap[y].expense), backgroundColor: 'rgba(249,115,22,0.75)', borderRadius: 6, borderSkipped: false }
                    ]
                },
                options: {
                    responsive: true, maintainAspectRatio: true,
                    plugins: { legend: { labels: { font: { size: 11 }, color: '#6B7280', boxWidth: 12 } }, tooltip: { callbacks: { label: c => ` ₹${c.parsed.y.toLocaleString('en-IN')}` } } },
                    scales: {
                        x: { grid: { display: false }, ticks: { font: { size: 11 }, color: '#9CA3AF' } },
                        y: { grid: { color: 'rgba(0,0,0,0.04)' }, ticks: { font: { size: 10 }, color: '#9CA3AF', callback: v => `₹${(v/1000).toFixed(0)}k` } }
                    }
                }
            });
        }

        function renderReportTable() {
            const allTxns = getReportTransactions();
            const groups = getPeriodGroups(allTxns);
            const body = document.getElementById('rpt-table-body');
            if (!body) return;
            const fmt = n => `₹${n.toLocaleString('en-IN')}`;
            if (!groups.length) {
                body.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:2rem;color:var(--text-muted);font-size:0.8rem;">No transactions found for selected filters.</td></tr>`;
                return;
            }
            body.innerHTML = groups.reverse().map(([period, v]) => {
                const net = v.income - v.expense;
                const topCat = Object.entries(v.cats).sort(([,a],[,b])=>b-a)[0];
                return `<tr style="border-bottom:1px solid var(--border);transition:background 0.15s;" onmouseenter="this.style.background='var(--bg-hover)'" onmouseleave="this.style.background=''">
                    <td style="padding:0.75rem;font-size:0.78rem;font-weight:600;">${period}</td>
                    <td style="padding:0.75rem;font-size:0.78rem;text-align:right;color:var(--green);font-weight:600;">${fmt(v.income)}</td>
                    <td style="padding:0.75rem;font-size:0.78rem;text-align:right;color:var(--red);font-weight:600;">${fmt(v.expense)}</td>
                    <td style="padding:0.75rem;font-size:0.78rem;text-align:right;font-weight:700;color:${net>=0?'var(--blue)':'var(--red)'};">${net<0?'−':''}${fmt(Math.abs(net))}</td>
                    <td style="padding:0.75rem;font-size:0.78rem;text-align:right;color:var(--text-secondary);">${v.txns.length}</td>
                    <td style="padding:0.75rem;font-size:0.75rem;text-align:right;color:var(--text-secondary);">${topCat ? topCat[0] : '—'}</td>
                </tr>`;
            }).join('');
        }

        function exportReport(type) {
            const allTxns = getReportTransactions();
            const groups = getPeriodGroups(allTxns);
            const year = document.getElementById('report-year-select')?.value || 'all';
            const period = document.getElementById('report-period-select')?.value || 'monthly';

            if (type === 'csv') {
                const rows = [['Period','Income','Expenses','Net Savings','Transactions','Top Category']];
                groups.forEach(([p, v]) => {
                    const net = v.income - v.expense;
                    const topCat = Object.entries(v.cats).sort(([,a],[,b])=>b-a)[0];
                    rows.push([p, v.income, v.expense, net, v.txns.length, topCat?topCat[0]:'—']);
                });
                const csv = rows.map(r => r.map(c => `"${c}"`).join(',')).join('\n');
                downloadFile(`smartpay_report_${year}_${period}.csv`, 'text/csv', csv);
                showToast('success', 'CSV report exported!');
            } else if (type === 'json') {
                const data = {
                    generated: new Date().toISOString(),
                    user: currentUser?.firstName || 'User',
                    year, period,
                    summary: {
                        totalExpenses: allTxns.filter(t=>t.type==='expense').reduce((a,t)=>a+t.amount,0),
                        totalIncome: allTxns.filter(t=>t.type==='income').reduce((a,t)=>a+t.amount,0),
                        transactions: allTxns.length
                    },
                    periods: groups.map(([p,v]) => ({
                        period: p,
                        income: v.income,
                        expenses: v.expense,
                        net: v.income - v.expense,
                        transactionCount: v.txns.length,
                        categoryBreakdown: v.cats
                    })),
                    transactions: allTxns
                };
                downloadFile(`smartpay_report_${year}_${period}.json`, 'application/json', JSON.stringify(data, null, 2));
                showToast('success', 'JSON report exported!');
            } else if (type === 'print') {
                const totalExp = allTxns.filter(t=>t.type==='expense').reduce((a,t)=>a+t.amount,0);
                const totalInc = allTxns.filter(t=>t.type==='income').reduce((a,t)=>a+t.amount,0);
                const fmt = n => `₹${n.toLocaleString('en-IN')}`;
                const tableRows = groups.reverse().map(([p,v]) => {
                    const net = v.income - v.expense;
                    const topCat = Object.entries(v.cats).sort(([,a],[,b])=>b-a)[0];
                    return `<tr><td>${p}</td><td>${fmt(v.income)}</td><td>${fmt(v.expense)}</td><td style="color:${net>=0?'green':'red'}">${fmt(net)}</td><td>${v.txns.length}</td><td>${topCat?topCat[0]:'—'}</td></tr>`;
                }).join('');
                const w = window.open('', '_blank');
                w.document.write(`<!DOCTYPE html><html><head><title>SmartPay Report</title><style>
                    body{font-family:sans-serif;padding:2rem;color:#111;}
                    h1{color:#F97316;font-size:1.5rem;} h2{font-size:1rem;color:#6B7280;margin-bottom:1rem;}
                    .stats{display:flex;gap:2rem;margin:1.5rem 0;flex-wrap:wrap;}
                    .stat{background:#f9fafb;padding:1rem 1.5rem;border-radius:8px;border-left:4px solid #F97316;}
                    .stat-val{font-size:1.3rem;font-weight:800;} .stat-lbl{font-size:0.7rem;color:#9CA3AF;text-transform:uppercase;}
                    table{width:100%;border-collapse:collapse;margin-top:1rem;}
                    th{text-align:left;padding:0.5rem 0.75rem;font-size:0.7rem;text-transform:uppercase;color:#6B7280;border-bottom:2px solid #e5e7eb;}
                    td{padding:0.625rem 0.75rem;font-size:0.82rem;border-bottom:1px solid #f3f4f6;}
                    tr:nth-child(even){background:#f9fafb;}
                </style></head><body>
                <h1>SmartPay — Spending Report</h1>
                <h2>Period: ${year === 'all' ? 'All Time' : year} &bull; View: ${period.charAt(0).toUpperCase()+period.slice(1)}</h2>
                <p style="font-size:0.75rem;color:#9CA3AF;">Generated: ${new Date().toLocaleString('en-IN')} &bull; User: ${currentUser?.firstName||'User'}</p>
                <div class="stats">
                    <div class="stat"><div class="stat-lbl">Total Expenses</div><div class="stat-val" style="color:#F97316;">${fmt(totalExp)}</div></div>
                    <div class="stat"><div class="stat-lbl">Total Income</div><div class="stat-val" style="color:#16A34A;">${fmt(totalInc)}</div></div>
                    <div class="stat"><div class="stat-lbl">Net Savings</div><div class="stat-val" style="color:#2563EB;">${fmt(totalInc-totalExp)}</div></div>
                    <div class="stat"><div class="stat-lbl">Transactions</div><div class="stat-val">${allTxns.length}</div></div>
                </div>
                <table><thead><tr><th>Period</th><th>Income</th><th>Expenses</th><th>Net</th><th>Txns</th><th>Top Category</th></tr></thead>
                <tbody>${tableRows}</tbody></table></body></html>`);
                w.document.close();
                w.print();
            }
        }

        function downloadFile(filename, mime, content) {
            const blob = new Blob([content], { type: mime });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url; a.download = filename;
            document.body.appendChild(a); a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }

        // ================================================================
        // FEATURE 4: CUSTOM BUDGET CATEGORIES — Create / Edit / Delete
        // ================================================================
        const CATEGORY_COLORS = ['#F97316','#2563EB','#FDBA74','#7C3AED','#16A34A','#DC2626','#FF8C42','#6ECFF6','#F06292','#AED581'];

        function openAddCategoryModal(editIdx) {
            document.getElementById('modal-container').classList.remove('hidden');
            document.querySelectorAll('.modal-card').forEach(el => el.classList.add('hidden'));
            document.getElementById('modal-custom-cat').classList.remove('hidden');
            document.getElementById('cat-edit-idx').value = editIdx !== undefined ? editIdx : '';
            document.getElementById('cat-modal-title').textContent = editIdx !== undefined ? 'Edit Category' : 'Add Category';

            // Populate color picker
            const picker = document.getElementById('cat-color-picker');
            picker.innerHTML = CATEGORY_COLORS.map((c, i) => `
                <div onclick="selectCategoryColor('${c}')" id="cpick-${i}" style="width:24px;height:24px;border-radius:50%;background:${c};cursor:pointer;border:2px solid transparent;transition:all 0.2s;outline:2px solid transparent;outline-offset:2px;" title="${c}"></div>
            `).join('');
            document.getElementById('cat-color-value').value = CATEGORY_COLORS[0];
            selectCategoryColor(CATEGORY_COLORS[0]);

            if (editIdx !== undefined) {
                const cat = state.expenseCategories[editIdx];
                document.getElementById('cat-name-input').value = cat.name;
                document.getElementById('cat-budget-input').value = cat.budget;
                selectCategoryColor(cat.color);
            } else {
                document.getElementById('cat-name-input').value = '';
                document.getElementById('cat-budget-input').value = '';
            }
            document.getElementById('cat-name-msg').textContent = '';
            lucide.createIcons();
        }

        function selectCategoryColor(color) {
            document.getElementById('cat-color-value').value = color;
            // Highlight selected
            document.querySelectorAll('[id^="cpick-"]').forEach(el => {
                el.style.borderColor = el.style.background === color || el.style.backgroundColor === color ? '#fff' : 'transparent';
                el.style.transform = el.style.background === color || el.style.backgroundColor === color ? 'scale(1.25)' : 'scale(1)';
            });
            // Match by color
            CATEGORY_COLORS.forEach((c, i) => {
                const el = document.getElementById(`cpick-${i}`);
                if (el) {
                    el.style.borderColor = c === color ? '#fff' : 'transparent';
                    el.style.transform = c === color ? 'scale(1.25)' : 'scale(1)';
                }
            });
        }

        function submitCustomCategory(e) {
            e.preventDefault();
            const name = document.getElementById('cat-name-input').value.trim();
            const budget = parseFloat(document.getElementById('cat-budget-input').value);
            const color = document.getElementById('cat-color-value').value || CATEGORY_COLORS[0];
            const editIdx = document.getElementById('cat-edit-idx').value;
            const msgEl = document.getElementById('cat-name-msg');

            if (!name || name.length < 2) { msgEl.className = 'field-msg invalid'; msgEl.textContent = 'Category name must be at least 2 characters'; return; }
            if (isNaN(budget) || budget < 0) { msgEl.className = 'field-msg invalid'; msgEl.textContent = 'Enter a valid budget amount'; return; }

            const existing = state.expenseCategories.findIndex(c => c.name.toLowerCase() === name.toLowerCase());
            if (editIdx === '' && existing >= 0) { msgEl.className = 'field-msg invalid'; msgEl.textContent = 'Category already exists'; return; }

            if (editIdx !== '') {
                const idx = parseInt(editIdx);
                const oldName = state.expenseCategories[idx].name;
                state.expenseCategories[idx] = { ...state.expenseCategories[idx], name, budget, color };
                // Update transactions with old name
                state.transactions.forEach(t => { if (t.category === oldName) t.category = name; });
                DB.saveTransactions(currentUser.id, state.transactions);
                showToast('success', `Category "${name}" updated!`);
            } else {
                state.expenseCategories.push({ name, amt: 0, budget, color });
                showToast('success', `Category "${name}" created!`);
            }

            DB.saveCategories(currentUser.id, state.expenseCategories);
            closeModal();
            updateUI();
            updateCategoryDropdowns();
        }

        function deleteCategory(idx) {
            const cat = state.expenseCategories[idx];
            if (['Food & Dining','Shopping','Transport','Entertainment','Bills & Utilities','Others'].includes(cat.name)) {
                showToast('error', 'Cannot delete default categories.'); return;
            }
            if (!confirm(`Delete "${cat.name}"? Transactions in this category will be moved to Others.`)) return;
            state.transactions.forEach(t => { if (t.category === cat.name) t.category = 'Others'; });
            DB.saveTransactions(currentUser.id, state.transactions);
            state.expenseCategories.splice(idx, 1);
            DB.saveCategories(currentUser.id, state.expenseCategories);
            updateUI();
            updateCategoryDropdowns();
            showToast('info', `Category "${cat.name}" deleted.`);
        }

        function updateCategoryDropdowns() {
            const cats = state.expenseCategories.map(c => c.name);
            ['dash-pay-category', 'pay-category', 'txn-cat-filter'].forEach(id => {
                const sel = document.getElementById(id);
                if (!sel) return;
                const currentVal = sel.value;
                if (id === 'txn-cat-filter') {
                    sel.innerHTML = '<option value="all">All Categories</option>' + cats.map(c => `<option value="${c}">${c}</option>`).join('');
                } else {
                    sel.innerHTML = cats.map(c => `<option value="${c}">${c}</option>`).join('');
                }
                if (cats.includes(currentVal)) sel.value = currentVal;
            });
        }

        function renderCategoryManager() {
            const container = document.getElementById('category-manager-list');
            if (!container) return;
            container.innerHTML = state.expenseCategories.map((c, i) => {
                const pct = c.budget > 0 ? Math.min(100, (c.amt / c.budget) * 100) : 0;
                const isDefault = ['Food & Dining','Shopping','Transport','Entertainment','Bills & Utilities','Others'].includes(c.name);
                return `<div style="display:flex;align-items:center;gap:0.75rem;padding:0.875rem;background:var(--bg-base);border:1px solid var(--border);border-radius:0.75rem;margin-bottom:0.5rem;">
                    <div style="width:12px;height:12px;border-radius:50%;background:${c.color};flex-shrink:0;"></div>
                    <div style="flex:1;min-width:0;">
                        <div style="display:flex;justify-content:space-between;margin-bottom:0.3rem;">
                            <span style="font-size:0.82rem;font-weight:700;">${c.name}${isDefault ? ' <span style="font-size:0.6rem;color:var(--text-muted);">DEFAULT</span>' : ''}</span>
                            <span style="font-size:0.78rem;font-weight:700;color:var(--primary);">₹${c.amt.toLocaleString()} / ₹${c.budget.toLocaleString()}</span>
                        </div>
                        <div class="progress-bar"><div class="progress-fill" style="width:${pct}%;background:${pct>90?'var(--red)':c.color};"></div></div>
                    </div>
                    <div style="display:flex;gap:0.375rem;flex-shrink:0;">
                        <button onclick="openAddCategoryModal(${i})" style="background:var(--bg-base);border:1px solid var(--border-bright);border-radius:6px;padding:5px 8px;cursor:pointer;color:var(--primary);" title="Edit">
                            <i data-lucide="pencil" style="width:12px;height:12px;display:block;"></i>
                        </button>
                        ${!isDefault ? `<button onclick="deleteCategory(${i})" style="background:rgba(220,38,38,0.1);border:1px solid rgba(220,38,38,0.25);border-radius:6px;padding:5px 8px;cursor:pointer;color:var(--red);" title="Delete">
                            <i data-lucide="trash-2" style="width:12px;height:12px;display:block;"></i>
                        </button>` : ''}
                    </div>
                </div>`;
            }).join('');
            lucide.createIcons();
        }

        // ================================================================
        // LIVE CLOCK
        // ================================================================
        function updateClock() {
            const now = new Date();
            const timeEl = document.getElementById('live-time');
            const dateEl = document.getElementById('live-date');
            if (!timeEl || !dateEl) return;
            const h = now.getHours(), m = now.getMinutes(), s = now.getSeconds();
            const ampm = h >= 12 ? 'PM' : 'AM';
            const hh = String(h % 12 || 12).padStart(2, '0');
            const mm = String(m).padStart(2, '0');
            const ss = String(s).padStart(2, '0');
            timeEl.textContent = `${hh}:${mm}:${ss} ${ampm}`;
            const days = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
            const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
            dateEl.textContent = `${days[now.getDay()]}, ${months[now.getMonth()]} ${now.getDate()}`;
        }
        updateClock();
        setInterval(updateClock, 1000);

        // ================================================================
        // window.onload — check for existing session
        // ================================================================
        window.onload = () => {
            lucide.createIcons();
            const savedUser = DB.getCurrentUser();
            if (savedUser) {
                loadUserState(savedUser);
                launchApp(savedUser);
            }
        };

        function launchApp(user) {
            const authEl = document.getElementById('auth-screen');
            authEl.classList.add('screen-exit');
            setTimeout(() => {
                authEl.style.display = 'none';
                const appEl = document.getElementById('app-screen');
                appEl.classList.add('visible');
                updateAvatars(user);
                updateUI();
                updatePinStatusBadge();
                updateDailyLimitBar();
                updateCategoryDropdowns();
                lucide.createIcons();
            }, 600);
        }
    