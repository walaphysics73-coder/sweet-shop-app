// Complete Application JavaScript
let appData = {
    products: [],
    sales: [],
    customers: [],
    creditTransactions: [],
    expenses: []
};

let currentCart = [];
let salesChart = null;
let categoryChart = null;
let scannerStream = null;

// ==================== DATA MANAGEMENT ====================
function loadData() {
    try {
        const saved = localStorage.getItem('mithai_mandir_pro_data');
        if (saved) {
            const parsed = JSON.parse(saved);
            appData = {...appData, ...parsed };
        }
        if (!appData.products || appData.products.length === 0) initSampleData();
        if (!appData.customers || appData.customers.length === 0) initSampleCustomers();
        if (!appData.expenses) appData.expenses = [];
    } catch (e) {
        console.error('Error loading data:', e);
        initSampleData();
    }
}

function saveData() {
    try {
        localStorage.setItem('mithai_mandir_pro_data', JSON.stringify(appData));
    } catch (e) {
        console.error('Error saving data:', e);
        showToast('Error saving data', 'error');
    }
}

function initSampleData() {
    appData.products = [
        { id: 1, name: "Kaju Katli", category: "Mithai", price: 800, unit: "kg", stock: 12, barcode: "890123456789", expiryDate: "2024-12-31" },
        { id: 2, name: "Gulab Jamun", category: "Mithai", price: 400, unit: "kg", stock: 8, barcode: "890123456790", expiryDate: "2024-11-30" },
        { id: 3, name: "Mathri", category: "Namkeen", price: 200, unit: "kg", stock: 20, barcode: "890123456791", expiryDate: "2024-10-31" },
        { id: 4, name: "Rasgulla", category: "Mithai", price: 320, unit: "piece", stock: 45, barcode: "890123456792", expiryDate: "2024-09-30" },
        { id: 5, name: "Soan Papdi", category: "Mithai", price: 280, unit: "kg", stock: 5, barcode: "890123456793", expiryDate: "2024-08-31" },
        { id: 6, name: "Besan Ladoo", category: "Mithai", price: 350, unit: "kg", stock: 10, barcode: "890123456794", expiryDate: "2024-12-15" },
        { id: 7, name: "Aloo Bhujia", category: "Namkeen", price: 180, unit: "kg", stock: 15, barcode: "890123456795", expiryDate: "2024-11-20" },
        { id: 8, name: "Jalebi", category: "Mithai", price: 240, unit: "kg", stock: 7, barcode: "890123456796", expiryDate: "2024-10-15" }
    ];

    appData.customers = [
        { id: 1, name: "Ramesh Sahu", phone: "9876543210", creditBalance: 450, loyaltyPoints: 120 },
        { id: 2, name: "Suresh Gupta", phone: "9876543211", creditBalance: 0, loyaltyPoints: 350 }
    ];

    appData.expenses = [
        { id: 1, date: new Date().toISOString().slice(0, 10), category: "Raw Material", amount: 5000, note: "Sugar purchase" },
        { id: 2, date: new Date().toISOString().slice(0, 10), category: "Electricity", amount: 1500, note: "Monthly bill" }
    ];

    appData.sales = [];
    appData.creditTransactions = [];
    saveData();
}

function initSampleCustomers() {
    if (appData.customers.length === 0) {
        appData.customers = [
            { id: 1, name: "Ramesh Sahu", phone: "9876543210", creditBalance: 450, loyaltyPoints: 120 },
            { id: 2, name: "Suresh Gupta", phone: "9876543211", creditBalance: 0, loyaltyPoints: 350 }
        ];
    }
}

function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = 'toast-notification';
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

// ==================== CART FUNCTIONS ====================
function addToCart(productId) {
    const product = appData.products.find(p => p.id === productId);
    if (!product || product.stock <= 0) {
        showToast('Out of stock!', 'error');
        return;
    }

    const existing = currentCart.find(i => i.id === productId);
    if (existing) {
        existing.qty++;
        existing.total = existing.qty * existing.price;
    } else {
        currentCart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            qty: 1,
            unit: product.unit,
            total: product.price
        });
    }
    updateCartUI();
    document.getElementById('cartItemCount').innerText = currentCart.reduce((s, i) => s + i.qty, 0);
    showToast(`${product.name} added to cart`, 'success');
}

function updateCartUI() {
    const cartDiv = document.getElementById('cartItemsList');
    if (!cartDiv) return;

    if (currentCart.length === 0) {
        cartDiv.innerHTML = '<p style="text-align: center; padding: 2rem;">Cart is empty</p>';
        document.getElementById('cartSubtotal').innerText = '₹0';
        document.getElementById('gstAmount').innerText = '₹0';
        document.getElementById('cartTotal').innerText = '₹0';
        return;
    }

    cartDiv.innerHTML = currentCart.map((item, idx) => `
        <div class="cart-item">
            <div>
                <strong>${item.name}</strong><br>
                <small>₹${item.price}/${item.unit}</small>
            </div>
            <div class="cart-item-controls">
                <button class="qty-btn" onclick="updateQty(${idx}, -1)">-</button>
                <span>${item.qty}</span>
                <button class="qty-btn" onclick="updateQty(${idx}, 1)">+</button>
                <button class="qty-btn" onclick="removeCartItem(${idx})" style="background: #ffebee; color: red;">×</button>
            </div>
        </div>
    `).join('');

    const subtotal = currentCart.reduce((s, i) => s + i.total, 0);
    const discount = parseFloat(document.getElementById('cartDiscount').value) || 0;
    const discountedTotal = subtotal * (1 - discount / 100);
    const gst = discountedTotal * 0.05;
    const grandTotal = discountedTotal + gst;

    document.getElementById('cartSubtotal').innerText = `₹${subtotal.toFixed(2)}`;
    document.getElementById('gstAmount').innerText = `₹${gst.toFixed(2)}`;
    document.getElementById('cartTotal').innerText = `₹${grandTotal.toFixed(2)}`;
}

window.updateQty = (idx, change) => {
    const item = currentCart[idx];
    const newQty = item.qty + change;
    if (newQty <= 0) {
        currentCart.splice(idx, 1);
    } else {
        item.qty = newQty;
        item.total = item.qty * item.price;
    }
    updateCartUI();
    document.getElementById('cartItemCount').innerText = currentCart.reduce((s, i) => s + i.qty, 0);
};

window.removeCartItem = (idx) => {
    currentCart.splice(idx, 1);
    updateCartUI();
    document.getElementById('cartItemCount').innerText = currentCart.reduce((s, i) => s + i.qty, 0);
};

// ==================== BILLING FUNCTIONS ====================
function saveBill(isCredit = false, customerId = null, customerPhone = null) {
    if (currentCart.length === 0) {
        showToast('Cart is empty!', 'error');
        return;
    }

    const subtotal = currentCart.reduce((s, i) => s + i.total, 0);
    const discount = parseFloat(document.getElementById('cartDiscount').value) || 0;
    const discountedTotal = subtotal * (1 - discount / 100);
    const gst = discountedTotal * 0.05;
    const grandTotal = discountedTotal + gst;
    const paymentMode = document.getElementById('paymentMode').value;

    // Find customer for loyalty points
    let customer = null;
    if (customerPhone) {
        customer = appData.customers.find(c => c.phone === customerPhone);
        if (customer) {
            const points = Math.floor(grandTotal / 100);
            customer.loyaltyPoints = (customer.loyaltyPoints || 0) + points;
            showToast(`${points} loyalty points added!`, 'success');
        }
    }

    // Reduce stock
    for (const item of currentCart) {
        const product = appData.products.find(p => p.id === item.id);
        if (product) {
            product.stock = Math.max(0, product.stock - item.qty);
        }
    }

    // Create sale record
    const saleRecord = {
        id: Date.now(),
        date: new Date().toISOString(),
        dateOnly: new Date().toISOString().slice(0, 10),
        items: currentCart.map(i => ({...i })),
        subtotal: subtotal,
        discount: discount,
        gst: gst,
        total: grandTotal,
        paymentMode: paymentMode,
        customerId: customer ? customer.id : null,
        customerPhone: customerPhone
    };

    appData.sales.unshift(saleRecord);

    // Handle credit
    if (isCredit && customerId) {
        const creditCustomer = appData.customers.find(c => c.id === customerId);
        if (creditCustomer) {
            creditCustomer.creditBalance = (creditCustomer.creditBalance || 0) + grandTotal;
            appData.creditTransactions.push({
                id: Date.now(),
                customerId: customerId,
                amount: grandTotal,
                date: new Date().toISOString(),
                type: 'credit',
                billId: saleRecord.id
            });
        }
    }

    saveData();
    generateGSTReceipt(currentCart, subtotal, discount, gst, grandTotal, paymentMode, customer);

    // Clear cart
    currentCart = [];
    updateCartUI();
    document.getElementById('cartItemCount').innerText = '0';
    document.getElementById('cartModal').classList.remove('active');
    document.getElementById('cartDiscount').value = '0';
    document.getElementById('customerPhone').value = '';

    refreshAllUI();
    showToast('Bill saved successfully!', 'success');
}

function generateGSTReceipt(cartItems, subtotal, discount, gst, grandTotal, mode, customer) {
    const receiptHtml = `
        <div style="padding: 20px; font-family: monospace; text-align: center; max-width: 300px; margin: 0 auto;">
            <h2>🍬 Mithai Mandir Pro</h2>
            <p>GST No: 27AAAAA1234A1Z</p>
            <p>FSSAI No: 12345678901234</p>
            <hr>
            <p>${new Date().toLocaleString()}</p>
            ${customer ? `<p>Customer: ${customer.name}</p><p>Phone: ${customer.phone}</p>` : ''}
            ${customer ? `<p>Loyalty Points: ${customer.loyaltyPoints}</p>` : ''}
            <hr>
            <table style="width: 100%; margin: 10px 0;">
                <thead>
                    <tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th></tr>
                </thead>
                <tbody>
                    ${cartItems.map(i => `
                        <tr>
                            <td>${i.name}</td>
                            <td>${i.qty} ${i.unit}</td>
                            <td>₹${i.price}</td>
                            <td>₹${i.total}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
            <hr>
            <p>Subtotal: ₹${subtotal.toFixed(2)}</p>
            <p>Discount: ${discount}%</p>
            <p>GST (5%): ₹${gst.toFixed(2)}</p>
            <p><strong>Grand Total: ₹${grandTotal.toFixed(2)}</strong></p>
            <p>Payment: ${mode}</p>
            <hr>
            <p>Thank you! Visit Again</p>
            <p>📞 98765-43210</p>
            <div id="qrcode"></div>
        </div>
    `;
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(receiptHtml);
    printWindow.document.close();
    
    setTimeout(() => {
        if (printWindow.document.getElementById('qrcode')) {
            new QRCode(printWindow.document.getElementById('qrcode'), {
                text: `upi://pay?pa=mithaimandir@okhdfcbank&pn=Mithai Mandir&am=${grandTotal}`,
                width: 100,
                height: 100
            });
        }
    }, 100);
    
    printWindow.print();
}

function sendWhatsAppBill() {
    if (currentCart.length === 0) {
        showToast('Cart is empty!', 'error');
        return;
    }
    
    const phone = prompt('Enter customer WhatsApp number:', '9876543210');
    if (!phone) return;
    
    const subtotal = currentCart.reduce((s, i) => s + i.total, 0);
    const discount = parseFloat(document.getElementById('cartDiscount').value) || 0;
    const discountedTotal = subtotal * (1 - discount / 100);
    const gst = discountedTotal * 0.05;
    const grandTotal = discountedTotal + gst;
    
    const billText = `🍬 Mithai Mandir Pro\n\n` +
        `Date: ${new Date().toLocaleString()}\n` +
        `${currentCart.map(i => `${i.name} x${i.qty} = ₹${i.total}`).join('\n')}\n` +
        `-------------------\n` +
        `Subtotal: ₹${subtotal.toFixed(2)}\n` +
        `Discount: ${discount}%\n` +
        `GST: ₹${gst.toFixed(2)}\n` +
        `Total: ₹${grandTotal.toFixed(2)}\n` +
        `-------------------\n` +
        `Thank you! Visit Again`;
    
    const whatsappUrl = `https://wa.me/${phone}?text=${encodeURIComponent(billText)}`;
    window.open(whatsappUrl, '_blank');
}

// ==================== EXPENSE MANAGEMENT ====================
function addExpense() {
    const category = document.getElementById('expenseCategory').value;
    const amount = parseFloat(document.getElementById('expenseAmount').value);
    const note = document.getElementById('expenseNote').value;
    
    if (!category || !amount) {
        showToast('Please fill all fields', 'error');
        return;
    }
    
    appData.expenses.push({
        id: Date.now(),
        date: new Date().toISOString().slice(0, 10),
        category: category,
        amount: amount,
        note: note
    });
    
    saveData();
    renderExpenses();
    updateDashboard();
    
    document.getElementById('expenseCategory').value = '';
    document.getElementById('expenseAmount').value = '';
    document.getElementById('expenseNote').value = '';
    
    showToast('Expense added successfully', 'success');
}

function renderExpenses() {
    const expensesDiv = document.getElementById('expensesList');
    if (!expensesDiv) return;
    
    const recentExpenses = [...appData.expenses].reverse().slice(0, 10);
    expensesDiv.innerHTML = recentExpenses.map(e => `
        <div class="cart-item">
            <div>
                <strong>${e.category}</strong><br>
                <small>${e.date}</small>
                ${e.note ? `<br><small>${e.note}</small>` : ''}
            </div>
            <div>
                <span style="color: var(--danger);">-₹${e.amount.toFixed(2)}</span>
            </div>
        </div>
    `).join('');
}

// ==================== DASHBOARD FUNCTIONS ====================
function updateDashboard() {
    const today = new Date().toISOString().slice(0, 10);
    const todaySales = appData.sales.filter(s => s.dateOnly === today);
    const totalToday = todaySales.reduce((s, i) => s + i.total, 0);
    const orderCount = todaySales.length;
    const avgBill = orderCount ? totalToday / orderCount : 0;
    
    document.getElementById('todaySales').innerHTML = `₹${totalToday.toFixed(2)}`;
    document.getElementById('todayOrders').innerHTML = orderCount;
    document.getElementById('avgBill').innerHTML = `₹${avgBill.toFixed(2)}`;
    
    // Calculate Profit/Loss
    const totalSales = appData.sales.reduce((s, sale) => s + sale.total, 0);
    const totalExpenses = appData.expenses.reduce((s, e) => s + e.amount, 0);
    const profit = totalSales - totalExpenses;
    const profitElement = document.getElementById('profitLoss');
    profitElement.innerHTML = `₹${profit.toFixed(2)}`;
    profitElement.style.color = profit >= 0 ? '#28a745' : '#dc3545';
    
    // Total Loyalty Points
    const totalPoints = appData.customers.reduce((s, c) => s + (c.loyaltyPoints || 0), 0);
    document.getElementById('totalPoints').innerHTML = totalPoints;
    
    // Top selling item
    const itemSales = {};
    appData.sales.forEach(sale => {
        sale.items.forEach(item => {
            itemSales[item.name] = (itemSales[item.name] || 0) + item.qty;
        });
    });
    const topItem = Object.entries(itemSales).sort((a, b) => b[1] - a[1])[0];
    document.getElementById('topItem').innerHTML = topItem ? topItem[0] : '-';
    
    // Weekly sales chart
    const last7Days = [];
    const weeklySales = [];
    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dateStr = d.toISOString().slice(0, 10);
        last7Days.push(dateStr.slice(5));
        const daySales = appData.sales.filter(s => s.dateOnly === dateStr).reduce((sum, sale) => sum + sale.total, 0);
        weeklySales.push(daySales);
    }
    
    const ctx = document.getElementById('weeklyChart').getContext('2d');
    if (salesChart) salesChart.destroy();
    salesChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: last7Days,
            datasets: [{
                label: 'Sales (₹)',
                data: weeklySales,
                borderColor: '#8B4513',
                backgroundColor: 'rgba(139, 69, 19, 0.1)',
                tension: 0.3,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { position: 'top' }
            }
        }
    });
    
    // Category chart
    const categorySales = {};
    appData.sales.forEach(sale => {
        sale.items.forEach(item => {
            const product = appData.products.find(p => p.id === item.id);
            if (product) {
                categorySales[product.category] = (categorySales[product.category] || 0) + item.total;
            }
        });
    });
    
    const categoryCtx = document.getElementById('categoryChart').getContext('2d');
    if (categoryChart) categoryChart.destroy();
    categoryChart = new Chart(categoryCtx, {
        type: 'pie',
        data: {
            labels: Object.keys(categorySales),
            datasets: [{
                data: Object.values(categorySales),
                backgroundColor: ['#8B4513', '#d2691e', '#ffd700', '#cd853f', '#b8860b']
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { position: 'bottom' }
            }
        }
    });
    
    // Low stock alerts
    const lowStock = appData.products.filter(p => p.stock < 5);
    const alertDiv = document.getElementById('lowStockAlerts');
    if (alertDiv) {
        alertDiv.innerHTML = lowStock.length ? 
            `<div class="alert-warning">
                <strong><i class="fas fa-exclamation-triangle"></i> Low Stock Alert</strong><br>
                ${lowStock.map(p => `${p.name}: only ${p.stock} ${p.unit} left`).join('<br>')}
            </div>` : '';
    }
    
    // Expiry alerts
    const todayDate = new Date();
    const expiringSoon = appData.products.filter(p => {
        if (!p.expiryDate) return false;
        const expiry = new Date(p.expiryDate);
        const daysLeft = Math.ceil((expiry - todayDate) / (1000 * 60 * 60 * 24));
        return daysLeft <= 30 && daysLeft > 0;
    });
    
    const expiryDiv = document.getElementById('expiryAlerts');
    if (expiryDiv) {
        expiryDiv.innerHTML = expiringSoon.length ? 
            `<div class="alert-warning">
                <strong><i class="fas fa-calendar-alt"></i> Expiry Alert</strong><br>
                ${expiringSoon.map(p => `${p.name}: expires on ${p.expiryDate}`).join('<br>')}
            </div>` : '';
    }
}

// ==================== PRODUCT FUNCTIONS ====================
function renderProducts() {
    const searchTerm = document.getElementById('productSearch')?.value?.toLowerCase() || '';
    const filtered = appData.products.filter(p => p.name.toLowerCase().includes(searchTerm));
    const grid = document.getElementById('productGrid');
    if (grid) {
        grid.innerHTML = filtered.map(p => `
            <div class="product-item" onclick="addToCart(${p.id})">
                <div class="product-name">${p.name}</div>
                <div class="product-price">₹${p.price}/${p.unit}</div>
                <div class="product-stock">Stock: ${p.stock}</div>
                ${p.expiryDate ? `<div class="product-stock">Exp: ${p.expiryDate}</div>` : ''}
            </div>
        `).join('');
    }
    
    const tableBody = document.getElementById('productsTableBody');
    if (tableBody) {
        tableBody.innerHTML = appData.products.map(p => `
            <tr>
                <td>${p.name}<br><small>${p.category}</small></td>
                <td>₹${p.price}/${p.unit}</td>
                <td>${p.stock}</td>
                <td>${p.expiryDate || '-'}</td>
                <td>
                    <button onclick="editProduct(${p.id})" style="padding: 4px 8px; margin-right: 4px; border-radius: 50px;">Edit</button>
                    <button onclick="deleteProduct(${p.id})" style="padding: 4px 8px; background: #dc3545; color: white; border: none; border-radius: 50px;">Del</button>
                </td>
            </tr>
        `).join('');
    }
}

window.editProduct = (id) => {
    const product = appData.products.find(p => p.id === id);
    if (!product) return;
    
    const newName = prompt('Product Name:', product.name);
    if (newName) product.name = newName;
    const newPrice = parseFloat(prompt('Price:', product.price));
    if (!isNaN(newPrice)) product.price = newPrice;
    const newStock = parseInt(prompt('Stock:', product.stock));
    if (!isNaN(newStock)) product.stock = newStock;
    const newExpiry = prompt('Expiry Date (YYYY-MM-DD):', product.expiryDate || '');
    if (newExpiry) product.expiryDate = newExpiry;
    
    saveData();
    renderProducts();
    updateDashboard();
    showToast('Product updated successfully', 'success');
};

window.deleteProduct = (id) => {
    if (confirm('Delete this product?')) {
        appData.products = appData.products.filter(p => p.id !== id);
        saveData();
        renderProducts();
        updateDashboard();
        showToast('Product deleted', 'success');
    }
};

// ==================== CUSTOMER FUNCTIONS ====================
function renderCustomers() {
    const creditDiv = document.getElementById('creditList');
    if (creditDiv) {
        creditDiv.innerHTML = appData.customers.map(c => `
            <div class="cart-item" style="justify-content: space-between;">
                <div>
                    <strong>${c.name}</strong><br>
                    <small>${c.phone || 'No phone'}</small>
                </div>
                <div>
                    <span style="color: ${c.creditBalance > 0 ? '#dc3545' : '#28a745'}; font-weight: bold;">₹${(c.creditBalance || 0).toFixed(2)}</span>
                    ${c.creditBalance > 0 ? `<button onclick="recordPayment(${c.id})" style="margin-left: 10px; padding: 4px 12px; border-radius: 50px;">Pay</button>` : ''}
                </div>
            </div>
        `).join('');
    }
    
    const loyaltyDiv = document.getElementById('loyaltyPointsList');
    if (loyaltyDiv) {
        loyaltyDiv.innerHTML = appData.customers.map(c => `
            <div class="cart-item">
                <div>
                    <strong>${c.name}</strong><br>
                    <small>${c.phone || 'No phone'}</small>
                </div>
                <div>
                    <span style="color: #ffd700;">⭐ ${c.loyaltyPoints || 0} points</span>
                    ${(c.loyaltyPoints || 0) >= 100 ? `<button onclick="redeemPoints(${c.id})" style="margin-left: 10px; padding: 4px 12px; border-radius: 50px;">Redeem</button>` : ''}
                </div>
            </div>
        `).join('');
    }
}

window.redeemPoints = (id) => {
    const customer = appData.customers.find(c => c.id === id);
    if (customer && customer.loyaltyPoints >= 100) {
        const discount = Math.floor(customer.loyaltyPoints / 100) * 10;
        customer.loyaltyPoints -= Math.floor(customer.loyaltyPoints / 100) * 100;
        saveData();
        showToast(`₹${discount} discount applied!`, 'success');
        renderCustomers();
    }
};

window.recordPayment = (id) => {
    const customer = appData.customers.find(c => c.id === id);
    if (!customer || !customer.creditBalance) return;
    
    const amount = parseFloat(prompt('Payment Amount:', customer.creditBalance));
    if (!isNaN(amount) && amount > 0 && amount <= customer.creditBalance) {
        customer.creditBalance -= amount;
        appData.creditTransactions.push({
            id: Date.now(),
            customerId: id,
            amount: amount,
            date: new Date().toISOString(),
            type: 'payment'
        });
        saveData();
        renderCustomers();
        showToast('Payment recorded successfully!', 'success');
    }
};

// ==================== REPORT FUNCTIONS ====================
function renderReports(type = 'daily') {
    let filtered = [];
    const today = new Date();
    
    if (type === 'daily') {
        const todayStr = today.toISOString().slice(0, 10);
        filtered = appData.sales.filter(s => s.dateOnly === todayStr);
    } else if (type === 'weekly') {
        const weekAgo = new Date(today);
        weekAgo.setDate(weekAgo.getDate() - 7);
        filtered = appData.sales.filter(s => new Date(s.date) >= weekAgo);
    } else if (type === 'monthly') {
        const monthAgo = new Date(today);
        monthAgo.setMonth(monthAgo.getMonth() - 1);
        filtered = appData.sales.filter(s => new Date(s.date) >= monthAgo);
    }
    
    const total = filtered.reduce((s, sale) => s + sale.total, 0);
    const html = `
        <h4>${type.toUpperCase()} Report</h4>
        <p><strong>Total Sales:</strong> ₹${total.toFixed(2)}</p>
        <p><strong>Total Orders:</strong> ${filtered.length}</p>
        <p><strong>GST Collected:</strong> ₹${filtered.reduce((s, sale) => s + (sale.gst || 0), 0).toFixed(2)}</p>
        <hr>
        <div style="overflow-x: auto;">
            <table style="width: 100%; font-size: 0.8rem;">
                <thead>
                    <tr><th>Date</th><th>Items</th><th>Total</th><th>GST</th><th>Mode</th></tr>
                </thead>
                <tbody>
                    ${filtered.slice(0, 20).map(s => `
                        <tr>
                            <td>${new Date(s.date).toLocaleDateString()}</td>
                            <td>${s.items.length} items</td>
                            <td>₹${s.total.toFixed(2)}</td>
                            <td>₹${(s.gst || 0).toFixed(2)}</td>
                            <td>${s.paymentMode}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
        ${filtered.length === 0 ? '<p style="text-align: center;">No sales data available</p>' : ''}
    `;
    document.getElementById('reportData').innerHTML = html;
}

function generateGSTReport() {
    const month = new Date().getMonth() + 1;
    const year = new Date().getFullYear();
    const monthSales = appData.sales.filter(s => {
        const saleDate = new Date(s.date);
        return saleDate.getMonth() + 1 === month && saleDate.getFullYear() === year;
    });
    
    const totalTaxable = monthSales.reduce((s, sale) => s + sale.subtotal, 0);
    const totalGST = monthSales.reduce((s, sale) => s + (sale.gst || 0), 0);
    const cgst = totalGST / 2;
    const sgst = totalGST / 2;
    
    const html = `
        <h4>GST Report - ${month}/${year}</h4>
        <p><strong>Total Taxable Value:</strong> ₹${totalTaxable.toFixed(2)}</p>
        <p><strong>Total GST Collected:</strong> ₹${totalGST.toFixed(2)}</p>
        <p><strong>CGST (2.5%):</strong> ₹${cgst.toFixed(2)}</p>
        <p><strong>SGST (2.5%):</strong> ₹${sgst.toFixed(2)}</p>
        <hr>
        <div style="overflow-x: auto;">
            <table style="width: 100%;">
                <thead>
                    <tr><th>Bill No</th><th>Date</th><th>Taxable</th><th>GST</th></tr>
                </thead>
                <tbody>
                    ${monthSales.slice(0, 20).map(s => `
                        <tr>
                            <td>${s.id}</td>
                            <td>${new Date(s.date).toLocaleDateString()}</td>
                            <td>₹${s.subtotal.toFixed(2)}</td>
                            <td>₹${(s.gst || 0).toFixed(2)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
    document.getElementById('reportData').innerHTML = html;
}

function exportToExcel() {
    const csv = [
        ['Bill ID', 'Date', 'Items', 'Subtotal', 'Discount', 'GST', 'Total', 'Payment Mode'],
        ...appData.sales.map(s => [
            s.id,
            new Date(s.date).toLocaleString(),
            s.items.map(i => `${i.name}(${i.qty})`).join('; '),
            s.subtotal.toFixed(2),
            s.discount + '%',
            (s.gst || 0).toFixed(2),
            s.total.toFixed(2),
            s.paymentMode
        ])
    ].map(row => row.join(',')).join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `sales_report_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
    showToast('Report exported successfully!', 'success');
}

function backupData() {
    const dataStr = JSON.stringify(appData, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `mithai_mandir_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    showToast('Data backed up successfully!', 'success');
}

function restoreData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
        const file = e.target.files[0];
        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const restored = JSON.parse(event.target.result);
                appData = { ...appData, ...restored };
                saveData();
                refreshAllUI();
                showToast('Data restored successfully!', 'success');
            } catch (error) {
                showToast('Error restoring data', 'error');
            }
        };
        reader.readAsText(file);
    };
    input.click();
}

// ==================== VOICE SEARCH ====================
function startVoiceSearch() {
    if ('webkitSpeechRecognition' in window) {
        const recognition = new webkitSpeechRecognition();
        recognition.lang = 'hi-IN';
        recognition.onresult = (event) => {
            const searchTerm = event.results[0][0].transcript;
            document.getElementById('productSearch').value = searchTerm;
            renderProducts();
            showToast(`Searching: ${searchTerm}`, 'info');
        };
        recognition.start();
    } else {
        showToast('Voice search not supported', 'error');
    }
}

// ==================== BARCODE SCANNER ====================
async function startBarcodeScanner() {
    const scannerDiv = document.getElementById('barcodeScanner');
    const video = document.getElementById('scannerVideo');
    
    scannerDiv.classList.add('active');
    
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        scannerStream = stream;
        video.srcObject = stream;
        video.play();
        
        setTimeout(() => {
            stopBarcodeScanner();
            const barcode = prompt('Enter or scan barcode:', '890123456789');
            if (barcode) {
                const product = appData.products.find(p => p.barcode === barcode);
                if (product) {
                    addToCart(product.id);
                    showToast(`${product.name} added!`, 'success');
                } else {
                    showToast('Product not found!', 'error');
                }
            }
        }, 3000);
    } catch (e) {
        console.error('Camera error:', e);
        showToast('Camera access denied', 'error');
        stopBarcodeScanner();
    }
}

function stopBarcodeScanner() {
    if (scannerStream) {
        scannerStream.getTracks().forEach(track => track.stop());
        scannerStream = null;
    }
    document.getElementById('barcodeScanner').classList.remove('active');
}

// ==================== DARK MODE ====================
function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    const btn = document.getElementById('darkModeBtn');
    if (document.body.classList.contains('dark-mode')) {
        btn.innerHTML = '<i class="fas fa-sun"></i>';
        localStorage.setItem('darkMode', 'enabled');
    } else {
        btn.innerHTML = '<i class="fas fa-moon"></i>';
        localStorage.setItem('darkMode', 'disabled');
    }
}

// ==================== REFRESH ALL UI ====================
function refreshAllUI() {
    updateDashboard();
    renderProducts();
    renderCustomers();
    renderExpenses();
}

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', () => {
    // Login
    document.getElementById('loginBtn').onclick = () => {
        const pwd = document.getElementById('loginPassword').value;
        if (pwd === 'admin123') {
            document.getElementById('loginScreen').style.display = 'none';
            document.getElementById('mainApp').style.display = 'block';
            loadData();
            refreshAllUI();
            renderReports('daily');
            
            if (localStorage.getItem('darkMode') === 'enabled') {
                toggleDarkMode();
            }
        } else {
            alert('Wrong password! Use: admin123');
        }
    };
    
    // Biometric Login
    document.getElementById('biometricLoginBtn').onclick = () => {
        if ('PublicKeyCredential' in window) {
            alert('Biometric login demo - In production, integrate with WebAuthn');
            document.getElementById('loginPassword').value = 'admin123';
            document.getElementById('loginBtn').click();
        } else {
            alert('Biometric login not supported on this device');
        }
    };
    
    // Logout
    document.getElementById('logoutBtn').onclick = () => {
        document.getElementById('loginScreen').style.display = 'flex';
        document.getElementById('mainApp').style.display = 'none';
        currentCart = [];
    };
    
    // Dark Mode
    document.getElementById('darkModeBtn').onclick = toggleDarkMode;
    
    // Backup & Restore
    document.getElementById('backupBtn').onclick = backupData;
    document.getElementById('restoreBtn').onclick = restoreData;
    
    // Cart
    document.getElementById('openCartBtn').onclick = () => document.getElementById('cartModal').classList.add('active');
    document.getElementById('closeCartBtn').onclick = () => document.getElementById('cartModal').classList.remove('active');
    
    // Bill Buttons
    document.getElementById('saveBillBtn').onclick = () => {
        const phone = document.getElementById('customerPhone').value;
        saveBill(false, null, phone);
    };
    
    document.getElementById('creditBillBtn').onclick = () => {
        const customerNames = appData.customers.map(c => c.name).join('\n');
        const custName = prompt('Enter Customer Name for Credit:\n' + customerNames);
        if (custName) {
            const customer = appData.customers.find(c => c.name.toLowerCase().includes(custName.toLowerCase()));
            if (customer) {
                saveBill(true, customer.id);
            } else {
                alert('Customer not found! Please add customer first.');
            }
        }
    };
    
    document.getElementById('whatsappBillBtn').onclick = sendWhatsAppBill;
    
    // Products
    document.getElementById('addProductBtn').onclick = () => {
        const name = prompt('Product Name:');
        if (!name) return;
        const price = parseFloat(prompt('Price:'));
        if (isNaN(price)) return;
        const unit = prompt('Unit (kg/piece):', 'kg');
        const stock = parseInt(prompt('Stock Quantity:', '0'));
        const category = prompt('Category (Mithai/Namkeen):', 'General');
        const expiry = prompt('Expiry Date (YYYY-MM-DD):', '');
        
        appData.products.push({
            id: Date.now(),
            name: name,
            category: category,
            price: price,
            unit: unit,
            stock: stock || 0,
            barcode: `890${Date.now().toString().slice(-9)}`,
            expiryDate: expiry
        });
        saveData();
        renderProducts();
        showToast('Product added successfully!', 'success');
    };
    
    // Customers
    document.getElementById('addCustomerBtn').onclick = () => {
        const name = document.getElementById('custName').value;
        const phone = document.getElementById('custPhone').value;
        if (name) {
            appData.customers.push({
                id: Date.now(),
                name: name,
                phone: phone || '',
                creditBalance: 0,
                loyaltyPoints: 0
            });
            saveData();
            renderCustomers();
            document.getElementById('custName').value = '';
            document.getElementById('custPhone').value = '';
            showToast('Customer added successfully!', 'success');
        }
    };
    
    // Expenses
    document.getElementById('addExpenseBtn').onclick = addExpense;
    
    // Reports
    document.getElementById('dailyReportBtn').onclick = () => renderReports('daily');
    document.getElementById('weeklyReportBtn').onclick = () => renderReports('weekly');
    document.getElementById('monthlyReportBtn').onclick = () => renderReports('monthly');
    document.getElementById('exportReportBtn').onclick = exportToExcel;
    document.getElementById('gstReportBtn').onclick = generateGSTReport;
    
    // Search
    document.getElementById('productSearch').addEventListener('input', renderProducts);
    document.getElementById('cartDiscount').addEventListener('input', updateCartUI);
    
    // Voice & Barcode
    document.getElementById('voiceSearchBtn').onclick = startVoiceSearch;
    document.getElementById('scanBarcodeBtn').onclick = startBarcodeScanner;
    document.getElementById('closeScannerBtn').onclick = stopBarcodeScanner;
    
    // Navigation
    document.querySelectorAll('.nav-item').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const screen = btn.getAttribute('data-screen');
            document.querySelectorAll('.screen').forEach(s => s.classList.remove('active-screen'));
            document.getElementById(`${screen}Screen`).classList.add('active-screen');
            
            if (screen === 'reports') renderReports('daily');
            if (screen === 'products') renderProducts();
            if (screen === 'customers') renderCustomers();
            if (screen === 'pos') renderProducts();
            if (screen === 'dashboard') updateDashboard();
            if (screen === 'expenses') renderExpenses();
        });
    });
});