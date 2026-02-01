// ==========================================
// Firebase Configuration
// ==========================================
const firebaseConfig = {
    apiKey: "AIzaSyDdgN4A1W8vQcbkw0O8DToXE-r3055pNbA",
    authDomain: "abo-shair-shop.firebaseapp.com",
    projectId: "abo-shair-shop",
    storageBucket: "abo-shair-shop.firebasestorage.app",
    messagingSenderId: "619956757675",
    appId: "1:619956757675:web:ebda41b704b24695ec83ee"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// Enable offline persistence
db.enablePersistence()
    .catch((err) => {
        if (err.code === 'failed-precondition') {
            console.log('Persistence failed: Multiple tabs open');
        } else if (err.code === 'unimplemented') {
            console.log('Persistence not available');
        }
    });

// ==========================================
// App State
// ==========================================
let currentUser = null;
let products = [];
let invoices = [];
let isOnline = navigator.onLine;

// ==========================================
// Authentication
// ==========================================
const CREDENTIALS = {
    username: 'admin',
    password: 'shair123'
};

function login(username, password) {
    if (username === CREDENTIALS.username && password === CREDENTIALS.password) {
        currentUser = username;
        localStorage.setItem('currentUser', username);
        showScreen('mainApp');
        loadAllData();
        return true;
    }
    return false;
}

function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    showScreen('loginScreen');
    document.getElementById('loginForm').reset();
}

function checkAuth() {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = savedUser;
        showScreen('mainApp');
        loadAllData();
    } else {
        showScreen('loginScreen');
    }
}

// ==========================================
// Screen & Navigation Management
// ==========================================
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
}

function showSection(sectionId) {
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(sectionId).classList.add('active');
    
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-section="${sectionId.replace('Section', '')}"]`).classList.add('active');
}

// ==========================================
// Modal Management
// ==========================================
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.classList.add('active');
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.classList.remove('active');
}

function closeAllModals() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.classList.remove('active');
    });
}

// ==========================================
// Toast Notifications
// ==========================================
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// ==========================================
// Online/Offline Detection
// ==========================================
function updateOnlineStatus() {
    isOnline = navigator.onLine;
    const indicators = document.querySelectorAll('.offline-indicator');
    indicators.forEach(indicator => {
        indicator.style.display = isOnline ? 'none' : 'flex';
    });
}

window.addEventListener('online', () => {
    updateOnlineStatus();
    showToast('متصل بالإنترنت - جاري المزامنة...', 'success');
});

window.addEventListener('offline', () => {
    updateOnlineStatus();
    showToast('غير متصل - سيتم حفظ التغييرات محلياً', 'error');
});

// ==========================================
// Data Loading
// ==========================================
async function loadAllData() {
    try {
        await Promise.all([
            loadProducts(),
            loadInvoices()
        ]);
    } catch (error) {
        console.error('Error loading data:', error);
        showToast('حدث خطأ في تحميل البيانات', 'error');
    }
}

async function loadProducts() {
    try {
        const snapshot = await db.collection('products').orderBy('purchaseDate', 'desc').get();
        products = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        renderProducts();
    } catch (error) {
        console.error('Error loading products:', error);
    }
}

async function loadInvoices() {
    try {
        const snapshot = await db.collection('invoices').orderBy('dateTime', 'desc').get();
        invoices = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        renderInvoices();
        renderInstallments();
    } catch (error) {
        console.error('Error loading invoices:', error);
    }
}

// ==========================================
// Product Management
// ==========================================
function renderProducts(filter = 'all', searchTerm = '') {
    const container = document.getElementById('productsList');
    
    let filteredProducts = products;
    
    // Apply search filter
    if (searchTerm) {
        filteredProducts = filteredProducts.filter(p => 
            p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.serial.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }
    
    // Apply stock filter
    if (filter === 'outOfStock') {
        filteredProducts = filteredProducts.filter(p => p.quantity === 0);
    } else if (filter === 'lowStock') {
        filteredProducts = filteredProducts.filter(p => p.quantity > 0 && p.quantity <= 5);
    }
    
    if (filteredProducts.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📦</div>
                <h3>لا توجد منتجات</h3>
                <p>ابدأ بإضافة منتج جديد</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = filteredProducts.map(product => {
        const statusClass = product.quantity === 0 ? 'status-out-of-stock' :
                          product.quantity <= 5 ? 'status-low-stock' : 'status-in-stock';
        const statusText = product.quantity === 0 ? 'نفذ من المخزون' :
                         product.quantity <= 5 ? 'مخزون منخفض' : 'متوفر';
        
        return `
            <div class="product-card">
                <div class="product-header">
                    <div class="product-info">
                        <h3>${product.name}</h3>
                        <span class="product-serial">الرقم التسلسلي: ${product.serial}</span>
                    </div>
                    <span class="product-status ${statusClass}">${statusText}</span>
                </div>
                <div class="product-details">
                    <div class="detail-row">
                        <span class="detail-label">الكمية</span>
                        <span class="detail-value">${product.quantity}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">المورد</span>
                        <span class="detail-value">${product.supplier}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">تاريخ الشراء</span>
                        <span class="detail-value">${formatDate(product.purchaseDate)}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">سعر الشراء</span>
                        <span class="detail-value">${product.buyPrice.toFixed(2)} جنيه</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">سعر البيع</span>
                        <span class="detail-value">${product.sellPrice.toFixed(2)} جنيه</span>
                    </div>
                </div>
                <div class="product-actions">
                    <button class="btn btn-primary btn-sm" onclick="editProduct('${product.id}')">تعديل</button>
                    <button class="btn btn-danger btn-sm" onclick="deleteProduct('${product.id}')">حذف</button>
                </div>
            </div>
        `;
    }).join('');
}

async function saveProduct(productData) {
    try {
        if (productData.id) {
            // Update existing product
            await db.collection('products').doc(productData.id).update(productData);
            showToast('تم تحديث المنتج بنجاح');
        } else {
            // Add new product
            delete productData.id;
            await db.collection('products').add(productData);
            showToast('تم إضافة المنتج بنجاح');
        }
        await loadProducts();
        closeModal('productModal');
        document.getElementById('productForm').reset();
    } catch (error) {
        console.error('Error saving product:', error);
        showToast('حدث خطأ في حفظ المنتج', 'error');
    }
}

function editProduct(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    document.getElementById('productId').value = product.id;
    document.getElementById('productSerial').value = product.serial;
    document.getElementById('productPurchaseDate').value = product.purchaseDate;
    document.getElementById('productName').value = product.name;
    document.getElementById('productSupplier').value = product.supplier;
    document.getElementById('productQuantity').value = product.quantity;
    document.getElementById('productBuyPrice').value = product.buyPrice;
    document.getElementById('productSellPrice').value = product.sellPrice;
    document.getElementById('productModalTitle').textContent = 'تعديل منتج';
    
    openModal('productModal');
}

async function deleteProduct(productId) {
    if (!confirm('هل أنت متأكد من حذف هذا المنتج؟')) return;
    
    try {
        await db.collection('products').doc(productId).delete();
        showToast('تم حذف المنتج بنجاح');
        await loadProducts();
    } catch (error) {
        console.error('Error deleting product:', error);
        showToast('حدث خطأ في حذف المنتج', 'error');
    }
}

// ==========================================
// Invoice Management
// ==========================================
function renderInvoices(searchTerm = '', dateFrom = null, dateTo = null) {
    const container = document.getElementById('invoicesList');
    
    let filteredInvoices = invoices;
    
    // Apply search filter
    if (searchTerm) {
        filteredInvoices = filteredInvoices.filter(inv => 
            inv.customerName.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }
    
    // Apply date filter
    if (dateFrom) {
        filteredInvoices = filteredInvoices.filter(inv => {
            const invDate = inv.dateTime.split('T')[0];
            return invDate >= dateFrom;
        });
    }
    
    if (dateTo) {
        filteredInvoices = filteredInvoices.filter(inv => {
            const invDate = inv.dateTime.split('T')[0];
            return invDate <= dateTo;
        });
    }
    
    if (filteredInvoices.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">🧾</div>
                <h3>لا توجد فواتير</h3>
                <p>ابدأ بإنشاء فاتورة جديدة</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = filteredInvoices.map(invoice => {
        const paymentClass = invoice.paymentType === 'cash' ? 'payment-cash' : 'payment-installment';
        const paymentText = invoice.paymentType === 'cash' ? 'نقدي' : 'قسط';
        
        return `
            <div class="invoice-card">
                <div class="invoice-header">
                    <div>
                        <div class="invoice-customer">${invoice.customerName}</div>
                        <div class="invoice-date">${formatDateTime(invoice.dateTime)}</div>
                    </div>
                    <span class="payment-badge ${paymentClass}">${paymentText}</span>
                </div>
                <div class="invoice-products">
                    ${invoice.products.map(p => `
                        <div class="invoice-product-item">
                            <span>${p.name}</span>
                            <span>${p.quantity} × ${p.sellPrice.toFixed(2)} جنيه</span>
                        </div>
                    `).join('')}
                </div>
                <div class="invoice-total-section">
                    <div class="detail-row">
                        <span>الإجمالي:</span>
                        <span>${invoice.total.toFixed(2)} جنيه</span>
                    </div>
                    ${invoice.paymentType === 'installment' ? `
                        <div class="detail-row">
                            <span>المقدم:</span>
                            <span>${invoice.downPayment.toFixed(2)} جنيه</span>
                        </div>
                        <div class="detail-row">
                            <span>المدفوع:</span>
                            <span>${invoice.totalPaid.toFixed(2)} جنيه</span>
                        </div>
                        <div class="detail-row" style="color: var(--danger-color);">
                            <span>المتبقي:</span>
                            <span>${invoice.remaining.toFixed(2)} جنيه</span>
                        </div>
                    ` : ''}
                </div>
                <div class="invoice-actions">
                    <button class="btn btn-danger btn-sm" onclick="deleteInvoice('${invoice.id}')">حذف الفاتورة</button>
                </div>
            </div>
        `;
    }).join('');
}

async function createInvoice(invoiceData) {
    try {
        // Validate product quantities
        for (const product of invoiceData.products) {
            const dbProduct = products.find(p => p.id === product.productId);
            if (!dbProduct || dbProduct.quantity < product.quantity) {
                showToast(`الكمية المتاحة من ${product.name} غير كافية`, 'error');
                return;
            }
        }
        
        // Calculate totals
        invoiceData.total = invoiceData.products.reduce((sum, p) => sum + (p.quantity * p.sellPrice), 0);
        
        if (invoiceData.paymentType === 'installment') {
            invoiceData.totalPaid = invoiceData.downPayment;
            invoiceData.remaining = invoiceData.total - invoiceData.downPayment;
            invoiceData.payments = invoiceData.downPayment > 0 ? [{
                amount: invoiceData.downPayment,
                dateTime: invoiceData.dateTime,
                note: 'مقدم'
            }] : [];
        } else {
            invoiceData.totalPaid = invoiceData.total;
            invoiceData.remaining = 0;
        }
        
        // Save invoice
        await db.collection('invoices').add(invoiceData);
        
        // Update product quantities
        for (const product of invoiceData.products) {
            const dbProduct = products.find(p => p.id === product.productId);
            const newQuantity = dbProduct.quantity - product.quantity;
            await db.collection('products').doc(product.productId).update({
                quantity: newQuantity
            });
        }
        
        showToast('تم إنشاء الفاتورة بنجاح');
        await loadAllData();
        closeModal('invoiceModal');
        document.getElementById('invoiceForm').reset();
    } catch (error) {
        console.error('Error creating invoice:', error);
        showToast('حدث خطأ في إنشاء الفاتورة', 'error');
    }
}

async function deleteInvoice(invoiceId) {
    if (!confirm('هل أنت متأكد من حذف هذه الفاتورة؟ سيتم استرجاع الكميات إلى المخزون.')) return;
    
    try {
        const invoice = invoices.find(inv => inv.id === invoiceId);
        
        // Restore product quantities
        for (const product of invoice.products) {
            const dbProduct = products.find(p => p.id === product.productId);
            if (dbProduct) {
                const newQuantity = dbProduct.quantity + product.quantity;
                await db.collection('products').doc(product.productId).update({
                    quantity: newQuantity
                });
            }
        }
        
        // Delete invoice
        await db.collection('invoices').doc(invoiceId).delete();
        
        showToast('تم حذف الفاتورة واسترجاع الكميات');
        await loadAllData();
    } catch (error) {
        console.error('Error deleting invoice:', error);
        showToast('حدث خطأ في حذف الفاتورة', 'error');
    }
}

// ==========================================
// Installments Management
// ==========================================
function renderInstallments() {
    const container = document.getElementById('installmentsList');
    
    const installmentInvoices = invoices.filter(inv => inv.paymentType === 'installment');
    
    // Group by customer
    const customerGroups = {};
    installmentInvoices.forEach(inv => {
        if (!customerGroups[inv.customerName]) {
            customerGroups[inv.customerName] = [];
        }
        customerGroups[inv.customerName].push(inv);
    });
    
    if (Object.keys(customerGroups).length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">💰</div>
                <h3>لا توجد أقساط</h3>
                <p>لا توجد فواتير بنظام الأقساط</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = Object.entries(customerGroups).map(([customerName, customerInvoices]) => {
        const totalRemaining = customerInvoices.reduce((sum, inv) => sum + inv.remaining, 0);
        
        return `
            <div class="customer-card">
                <div class="customer-header">
                    <div class="customer-name">${customerName}</div>
                    <div class="customer-total-remaining">المتبقي الكلي: ${totalRemaining.toFixed(2)} جنيه</div>
                </div>
                <div class="customer-invoices">
                    ${customerInvoices.map(invoice => `
                        <div class="installment-invoice-card">
                            <div class="detail-row">
                                <span>تاريخ الفاتورة:</span>
                                <span>${formatDateTime(invoice.dateTime)}</span>
                            </div>
                            <div class="detail-row">
                                <span>الإجمالي:</span>
                                <span>${invoice.total.toFixed(2)} جنيه</span>
                            </div>
                            <div class="detail-row">
                                <span>المدفوع:</span>
                                <span>${invoice.totalPaid.toFixed(2)} جنيه</span>
                            </div>
                            <div class="detail-row" style="color: var(--danger-color); font-weight: 700;">
                                <span>المتبقي:</span>
                                <span>${invoice.remaining.toFixed(2)} جنيه</span>
                            </div>
                            
                            ${invoice.payments && invoice.payments.length > 0 ? `
                                <div class="installment-payments">
                                    <strong>الدفعات:</strong>
                                    ${invoice.payments.map(payment => `
                                        <div class="payment-item">
                                            <span>${payment.note || 'دفعة'} - ${formatDateTime(payment.dateTime)}</span>
                                            <span>${payment.amount.toFixed(2)} جنيه</span>
                                        </div>
                                    `).join('')}
                                </div>
                            ` : ''}
                            
                            ${invoice.remaining > 0 ? `
                                <div class="mt-2">
                                    <button class="btn btn-primary btn-sm" onclick="openPaymentModal('${invoice.id}')">
                                        إضافة دفعة
                                    </button>
                                </div>
                            ` : ''}
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }).join('');
}

function openPaymentModal(invoiceId) {
    document.getElementById('paymentInvoiceId').value = invoiceId;
    const now = new Date();
    document.getElementById('paymentDateTime').value = formatDateTimeInput(now);
    openModal('paymentModal');
}

async function addPayment(invoiceId, amount, dateTime) {
    try {
        const invoice = invoices.find(inv => inv.id === invoiceId);
        
        if (amount > invoice.remaining) {
            showToast('المبلغ المدفوع أكبر من المتبقي', 'error');
            return;
        }
        
        const payments = invoice.payments || [];
        payments.push({
            amount: parseFloat(amount),
            dateTime: dateTime,
            note: 'دفعة'
        });
        
        const totalPaid = invoice.totalPaid + parseFloat(amount);
        const remaining = invoice.total - totalPaid;
        
        await db.collection('invoices').doc(invoiceId).update({
            payments: payments,
            totalPaid: totalPaid,
            remaining: remaining
        });
        
        showToast('تم إضافة الدفعة بنجاح');
        await loadInvoices();
        closeModal('paymentModal');
        document.getElementById('paymentForm').reset();
    } catch (error) {
        console.error('Error adding payment:', error);
        showToast('حدث خطأ في إضافة الدفعة', 'error');
    }
}

// ==========================================
// Reports & Export
// ==========================================
function exportToCSV(data, filename) {
    const BOM = '\uFEFF';
    const csv = BOM + data;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function exportDailySales(date) {
    const dailyInvoices = invoices.filter(inv => inv.dateTime.startsWith(date));
    
    if (dailyInvoices.length === 0) {
        showToast('لا توجد فواتير في هذا التاريخ', 'error');
        return;
    }
    
    let csv = 'اسم العميل,التاريخ والوقت,نوع الدفع,الإجمالي,المدفوع,المتبقي\n';
    
    dailyInvoices.forEach(inv => {
        csv += `"${inv.customerName}","${formatDateTime(inv.dateTime)}","${inv.paymentType === 'cash' ? 'نقدي' : 'قسط'}",${inv.total},${inv.totalPaid},${inv.remaining}\n`;
    });
    
    exportToCSV(csv, `مبيعات_${date}.csv`);
    showToast('تم تصدير التقرير بنجاح');
}

function exportDailyProfit(date) {
    const dailyInvoices = invoices.filter(inv => inv.dateTime.startsWith(date));
    
    if (dailyInvoices.length === 0) {
        showToast('لا توجد فواتير في هذا التاريخ', 'error');
        return;
    }
    
    let totalProfit = 0;
    let csv = 'المنتج,الكمية المباعة,سعر الشراء,سعر البيع,الربح\n';
    
    dailyInvoices.forEach(inv => {
        inv.products.forEach(p => {
            const profit = (p.sellPrice - p.buyPrice) * p.quantity;
            totalProfit += profit;
            csv += `"${p.name}",${p.quantity},${p.buyPrice},${p.sellPrice},${profit.toFixed(2)}\n`;
        });
    });
    
    csv += `\n"الربح الإجمالي","","","",${totalProfit.toFixed(2)}\n`;
    
    exportToCSV(csv, `أرباح_يومية_${date}.csv`);
    showToast('تم تصدير التقرير بنجاح');
}

function exportMonthlyProfit(month) {
    const monthlyInvoices = invoices.filter(inv => inv.dateTime.startsWith(month));
    
    if (monthlyInvoices.length === 0) {
        showToast('لا توجد فواتير في هذا الشهر', 'error');
        return;
    }
    
    let totalProfit = 0;
    let csv = 'التاريخ,المنتج,الكمية,سعر الشراء,سعر البيع,الربح\n';
    
    monthlyInvoices.forEach(inv => {
        inv.products.forEach(p => {
            const profit = (p.sellPrice - p.buyPrice) * p.quantity;
            totalProfit += profit;
            csv += `"${inv.dateTime.split('T')[0]}","${p.name}",${p.quantity},${p.buyPrice},${p.sellPrice},${profit.toFixed(2)}\n`;
        });
    });
    
    csv += `\n"الربح الإجمالي","","","","",${totalProfit.toFixed(2)}\n`;
    
    exportToCSV(csv, `أرباح_شهرية_${month}.csv`);
    showToast('تم تصدير التقرير بنجاح');
}

function exportInstallmentsReport() {
    const installmentInvoices = invoices.filter(inv => inv.paymentType === 'installment');
    
    if (installmentInvoices.length === 0) {
        showToast('لا توجد فواتير بنظام الأقساط', 'error');
        return;
    }
    
    let csv = 'العميل,تاريخ الفاتورة,الإجمالي,المدفوع,المتبقي\n';
    
    installmentInvoices.forEach(inv => {
        csv += `"${inv.customerName}","${formatDateTime(inv.dateTime)}",${inv.total},${inv.totalPaid},${inv.remaining}\n`;
    });
    
    const totalRemaining = installmentInvoices.reduce((sum, inv) => sum + inv.remaining, 0);
    csv += `\n"المتبقي الكلي","","","",${totalRemaining.toFixed(2)}\n`;
    
    exportToCSV(csv, `تقرير_الأقساط.csv`);
    showToast('تم تصدير التقرير بنجاح');
}

function exportAllReports() {
    const today = new Date().toISOString().split('T')[0];
    const thisMonth = today.substring(0, 7);
    
    exportDailySales(today);
    setTimeout(() => exportDailyProfit(today), 500);
    setTimeout(() => exportMonthlyProfit(thisMonth), 1000);
    setTimeout(() => exportInstallmentsReport(), 1500);
    
    showToast('جاري تصدير كل التقارير...', 'success');
}

// ==========================================
// Utility Functions
// ==========================================
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('ar-EG');
}

function formatDateTime(dateTimeString) {
    const date = new Date(dateTimeString);
    return date.toLocaleString('ar-EG', {
        year: 'numeric',
        month: 'numeric',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function formatDateTimeInput(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
}

// ==========================================
// Service Worker Registration
// ==========================================
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('Service Worker registered:', registration);
            })
            .catch(error => {
                console.log('Service Worker registration failed:', error);
            });
    });
}

// ==========================================
// Event Listeners
// ==========================================
document.addEventListener('DOMContentLoaded', function() {
    // Check authentication on load
    checkAuth();
    updateOnlineStatus();
    
    // Login form
    document.getElementById('loginForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        const errorDiv = document.getElementById('loginError');
        
        if (login(username, password)) {
            errorDiv.classList.remove('show');
        } else {
            errorDiv.textContent = 'اسم المستخدم أو كلمة المرور غير صحيحة';
            errorDiv.classList.add('show');
        }
    });
    
    // Logout
    document.getElementById('logoutBtn').addEventListener('click', logout);
    
    // Navigation
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const section = this.dataset.section;
            showSection(section + 'Section');
        });
    });
    
    // Product Management
    document.getElementById('addProductBtn').addEventListener('click', function() {
        document.getElementById('productForm').reset();
        document.getElementById('productId').value = '';
        document.getElementById('productModalTitle').textContent = 'إضافة منتج جديد';
        openModal('productModal');
    });
    
    document.getElementById('productForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const productData = {
            id: document.getElementById('productId').value,
            serial: document.getElementById('productSerial').value,
            purchaseDate: document.getElementById('productPurchaseDate').value,
            name: document.getElementById('productName').value,
            supplier: document.getElementById('productSupplier').value,
            quantity: parseInt(document.getElementById('productQuantity').value),
            buyPrice: parseFloat(document.getElementById('productBuyPrice').value),
            sellPrice: parseFloat(document.getElementById('productSellPrice').value)
        };
        
        saveProduct(productData);
    });
    
    // Product search and filter
    document.getElementById('searchProducts').addEventListener('input', function(e) {
        const searchTerm = e.target.value;
        const activeFilter = document.querySelector('.filter-buttons .btn.active')?.dataset.filter || 'all';
        renderProducts(activeFilter, searchTerm);
    });
    
    document.querySelectorAll('.filter-buttons .btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.filter-buttons .btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            const filter = this.dataset.filter;
            const searchTerm = document.getElementById('searchProducts').value;
            renderProducts(filter, searchTerm);
        });
    });
    
    // Invoice Management
    document.getElementById('createInvoiceBtn').addEventListener('click', function() {
        document.getElementById('invoiceForm').reset();
        document.getElementById('invoiceDateTime').value = formatDateTimeInput(new Date());
        
        // Populate product select options
        const productSelects = document.querySelectorAll('.invoice-product-select');
        const options = '<option value="">اختر منتج</option>' + 
            products.filter(p => p.quantity > 0).map(p => 
                `<option value="${p.id}" data-price="${p.sellPrice}" data-max="${p.quantity}">${p.name} (متوفر: ${p.quantity})</option>`
            ).join('');
        productSelects.forEach(select => select.innerHTML = options);
        
        openModal('invoiceModal');
    });
    
    // Payment type change
    document.querySelectorAll('input[name="paymentType"]').forEach(radio => {
        radio.addEventListener('change', function() {
            const installmentFields = document.getElementById('installmentFields');
            const remainingAmount = document.getElementById('remainingAmount');
            if (this.value === 'installment') {
                installmentFields.style.display = 'block';
                remainingAmount.style.display = 'block';
            } else {
                installmentFields.style.display = 'none';
                remainingAmount.style.display = 'none';
            }
            updateInvoiceTotal();
        });
    });
    
    // Add product to invoice
    document.getElementById('addInvoiceProductBtn').addEventListener('click', function() {
        const container = document.getElementById('invoiceProducts');
        const newItem = document.createElement('div');
        newItem.className = 'invoice-product-item';
        
        const options = '<option value="">اختر منتج</option>' + 
            products.filter(p => p.quantity > 0).map(p => 
                `<option value="${p.id}" data-price="${p.sellPrice}" data-max="${p.quantity}">${p.name} (متوفر: ${p.quantity})</option>`
            ).join('');
        
        newItem.innerHTML = `
            <select class="invoice-product-select" required>${options}</select>
            <input type="number" class="invoice-product-quantity" placeholder="الكمية" min="1" required>
            <button type="button" class="btn btn-danger btn-sm remove-product-btn">حذف</button>
        `;
        
        container.appendChild(newItem);
        
        // Add event listeners to new elements
        newItem.querySelector('.invoice-product-select').addEventListener('change', updateInvoiceTotal);
        newItem.querySelector('.invoice-product-quantity').addEventListener('input', updateInvoiceTotal);
        newItem.querySelector('.remove-product-btn').addEventListener('click', function() {
            newItem.remove();
            updateInvoiceTotal();
        });
    });
    
    // Update invoice total
    function updateInvoiceTotal() {
        let total = 0;
        const items = document.querySelectorAll('#invoiceProducts .invoice-product-item');
        
        items.forEach(item => {
            const select = item.querySelector('.invoice-product-select');
            const quantity = parseFloat(item.querySelector('.invoice-product-quantity').value) || 0;
            const selectedOption = select.options[select.selectedIndex];
            
            if (selectedOption && selectedOption.value) {
                const price = parseFloat(selectedOption.dataset.price) || 0;
                const maxQty = parseInt(selectedOption.dataset.max) || 0;
                
                // Validate quantity
                const quantityInput = item.querySelector('.invoice-product-quantity');
                if (quantity > maxQty) {
                    quantityInput.value = maxQty;
                }
                
                total += (price * Math.min(quantity, maxQty));
            }
        });
        
        document.getElementById('invoiceTotal').textContent = total.toFixed(2);
        
        const paymentType = document.querySelector('input[name="paymentType"]:checked').value;
        if (paymentType === 'installment') {
            const downPayment = parseFloat(document.getElementById('invoiceDownPayment').value) || 0;
            const remaining = total - downPayment;
            document.getElementById('remainingAmountValue').textContent = remaining.toFixed(2);
        }
    }
    
    // Event listeners for invoice total calculation
    document.getElementById('invoiceProducts').addEventListener('change', updateInvoiceTotal);
    document.getElementById('invoiceProducts').addEventListener('input', updateInvoiceTotal);
    document.getElementById('invoiceDownPayment').addEventListener('input', updateInvoiceTotal);
    
    // Submit invoice form
    document.getElementById('invoiceForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const items = document.querySelectorAll('#invoiceProducts .invoice-product-item');
        const products = [];
        
        items.forEach(item => {
            const select = item.querySelector('.invoice-product-select');
            const quantity = parseInt(item.querySelector('.invoice-product-quantity').value);
            const selectedOption = select.options[select.selectedIndex];
            
            if (selectedOption && selectedOption.value && quantity > 0) {
                const productId = selectedOption.value;
                const product = window.products.find(p => p.id === productId);
                
                products.push({
                    productId: productId,
                    name: product.name,
                    quantity: quantity,
                    buyPrice: product.buyPrice,
                    sellPrice: product.sellPrice
                });
            }
        });
        
        if (products.length === 0) {
            showToast('يجب إضافة منتج واحد على الأقل', 'error');
            return;
        }
        
        const invoiceData = {
            customerName: document.getElementById('invoiceCustomer').value,
            dateTime: document.getElementById('invoiceDateTime').value,
            paymentType: document.querySelector('input[name="paymentType"]:checked').value,
            products: products
        };
        
        if (invoiceData.paymentType === 'installment') {
            invoiceData.downPayment = parseFloat(document.getElementById('invoiceDownPayment').value) || 0;
        } else {
            invoiceData.downPayment = 0;
        }
        
        createInvoice(invoiceData);
    });
    
    // Invoice search and filters
    document.getElementById('searchInvoices').addEventListener('input', function(e) {
        const searchTerm = e.target.value;
        const dateFrom = document.getElementById('filterDateFrom').value;
        const dateTo = document.getElementById('filterDateTo').value;
        renderInvoices(searchTerm, dateFrom, dateTo);
    });
    
    document.getElementById('filterDateFrom').addEventListener('change', function() {
        const searchTerm = document.getElementById('searchInvoices').value;
        const dateFrom = this.value;
        const dateTo = document.getElementById('filterDateTo').value;
        renderInvoices(searchTerm, dateFrom, dateTo);
    });
    
    document.getElementById('filterDateTo').addEventListener('change', function() {
        const searchTerm = document.getElementById('searchInvoices').value;
        const dateFrom = document.getElementById('filterDateFrom').value;
        const dateTo = this.value;
        renderInvoices(searchTerm, dateFrom, dateTo);
    });
    
    document.getElementById('clearDateFilter').addEventListener('click', function() {
        document.getElementById('filterDateFrom').value = '';
        document.getElementById('filterDateTo').value = '';
        const searchTerm = document.getElementById('searchInvoices').value;
        renderInvoices(searchTerm);
    });
    
    // Payment form
    document.getElementById('paymentForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const invoiceId = document.getElementById('paymentInvoiceId').value;
        const amount = document.getElementById('paymentAmount').value;
        const dateTime = document.getElementById('paymentDateTime').value;
        addPayment(invoiceId, amount, dateTime);
    });
    
    // Reports
    document.getElementById('exportDailySales').addEventListener('click', function() {
        const date = document.getElementById('dailySalesDate').value;
        if (!date) {
            showToast('يرجى اختيار تاريخ', 'error');
            return;
        }
        exportDailySales(date);
    });
    
    document.getElementById('exportDailyProfit').addEventListener('click', function() {
        const date = document.getElementById('dailyProfitDate').value;
        if (!date) {
            showToast('يرجى اختيار تاريخ', 'error');
            return;
        }
        exportDailyProfit(date);
    });
    
    document.getElementById('exportMonthlyProfit').addEventListener('click', function() {
        const month = document.getElementById('monthlyProfitMonth').value;
        if (!month) {
            showToast('يرجى اختيار شهر', 'error');
            return;
        }
        exportMonthlyProfit(month);
    });
    
    document.getElementById('exportInstallments').addEventListener('click', function() {
        exportInstallmentsReport();
    });
    
    document.getElementById('exportAllReports').addEventListener('click', function() {
        exportAllReports();
    });
    
    // Modal close buttons
    document.querySelectorAll('.modal-close').forEach(btn => {
        btn.addEventListener('click', function() {
            const modal = this.closest('.modal');
            modal.classList.remove('active');
        });
    });
    
    // Close modal on background click
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                this.classList.remove('active');
            }
        });
    });
});

// Make functions globally accessible
window.editProduct = editProduct;
window.deleteProduct = deleteProduct;
window.deleteInvoice = deleteInvoice;
window.openPaymentModal = openPaymentModal;
