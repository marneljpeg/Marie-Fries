const data = {
        products: [
            { id: 1, title: "Classic Cheese Burger", price: "₱149", cat: "burgers", stock: 50 },
            { id: 2, title: "Double Quarter Pounder", price: "₱229", cat: "burgers", stock: 20 },
            { id: 3, title: "Spicy Chicken Sandwich", price: "₱179", cat: "burgers", stock: 35 },
            { id: 4, title: "Iced Milk Tea", price: "₱89", cat: "drinks", stock: 100 },
            { id: 5, title: "Fresh Orange Juice", price: "₱75", cat: "drinks", stock: 40 },
            { id: 6, title: "Premium Dark Coffee", price: "₱110", cat: "drinks", stock: 60 },
            { id: 7, title: "Soft Drinks (Coke/Sprite)", price: "₱45", cat: "drinks", stock: 200 },
            { id: 8, title: "Large French Fries", price: "₱65", cat: "fries", stock: 150 },
            { id: 9, title: "Cheese Overload Fries", price: "₱95", cat: "fries", stock: 80 },
            { id: 10, title: "Sour Cream Fries", price: "₱85", cat: "fries", stock: 85 }
        ],
        orders: [
            { id: "ORD-001", status: "Preparing", customer: "John Doe", total: "₱238" }
        ],
        suppliers: [
            { name: "Fresh Farms Meat", rating: "4.9/5" },
            { name: "Beverage World Inc", rating: "4.7/5" }
        ]
    };

    let cartCount = 0;
    let currentUser = "";
    let currentCategory = "all";

    // --- PERMANENT REVIEWS LOGIC ---

    // 1. Function to Load Reviews from LocalStorage
    function loadPermanentReviews() {
        const container = document.getElementById('reviewsContainer');
        // Get stored reviews or use an empty array if none exist
        const savedReviews = JSON.parse(localStorage.getItem('shopeeProReviews')) || [];
        
        // We keep your "Maria Clara" default, then add the saved ones
        container.innerHTML = `
            <div class="review-item">
                <div class="stars">⭐⭐⭐⭐⭐</div>
                <strong>Maria Clara</strong> <small>(Verified Buyer)</small>
                <p>The Cheese Burger was so juicy! Best pair with the iced tea.</p>
            </div>
        `;

        savedReviews.forEach(rev => {
            const reviewHtml = `
                <div class="review-item">
                    <div class="stars">${"⭐".repeat(rev.stars)}</div>
                    <strong>${rev.user}</strong> <small>(Verified Buyer)</small>
                    <p>${rev.text}</p>
                </div>
            `;
            container.insertAdjacentHTML('afterbegin', reviewHtml);
        });
    }

    // 2. Updated Add Review Function
    function addReview() {
        const stars = document.getElementById('reviewStars').value;
        const text = document.getElementById('reviewText').value;
        
        if(text.trim() === "") return alert("Please write a comment");
        if(!currentUser) return alert("Please login or join as guest first!");

        const newReviewObj = {
            user: currentUser,
            stars: stars,
            text: text,
            date: new Date().toLocaleDateString()
        };

        // Save to LocalStorage
        const savedReviews = JSON.parse(localStorage.getItem('shopeeProReviews')) || [];
        savedReviews.push(newReviewObj);
        localStorage.setItem('shopeeProReviews', JSON.stringify(savedReviews));

        // Refresh the UI
        loadPermanentReviews();
        
        // Clear input
        document.getElementById('reviewText').value = "";
        alert("Review posted successfully!");
    }

    // --- END PERMANENT REVIEWS LOGIC ---

    function toggleAuthMode() {
        const title = document.getElementById('authTitle');
        title.innerText = title.innerText === "Login to Shopee-Pro" ? "Create Shopee Account" : "Login to Shopee-Pro";
    }

    function handleAuth() {
        const user = document.getElementById('username').value;
        if(user === "") return alert("Please enter a username");
        currentUser = user;
        finalizeLogin();
    }

    function handleGuest() {
        currentUser = "Guest_" + Math.floor(Math.random() * 1000);
        finalizeLogin();
    }

    function finalizeLogin() {
        document.getElementById('authOverlay').style.display = 'none';
        document.getElementById('userDisplay').innerText = "Logged in as: " + currentUser;
        renderStore('all');
        loadPermanentReviews(); // Load reviews after login
    }

    function showStore() {
        document.getElementById('storefrontView').style.display = "block";
        document.getElementById('adminView').style.display = "none";
        document.getElementById('feedbackView').style.display = "none";
    }

    function toggleSection(section) {
        const store = document.getElementById('storefrontView');
        const admin = document.getElementById('adminView');
        const feedback = document.getElementById('feedbackView');
        const container = document.getElementById('adminTableContainer');

        store.style.display = "none";
        admin.style.display = "none";
        feedback.style.display = "none";

        if(section === 'reviews') {
            feedback.style.display = "block";
            loadPermanentReviews(); // Ensure they are fresh when viewing
        } else {
            admin.style.display = "block";
            renderAdminTable(section, container);
        }
    }

    function renderAdminTable(section, container) {
        const title = document.getElementById('adminTitle');
        if(section === 'inventory') {
            title.innerText = "Inventory Management";
            container.innerHTML = `<table><tr><th>Item</th><th>Category</th><th>Stock</th></tr>` + 
                data.products.map(p => `<tr><td>${p.title}</td><td>${p.cat}</td><td>${p.stock}</td></tr>`).join('') + `</table>`;
        } else if (section === 'orders') {
            title.innerText = "Order Tracking";
            container.innerHTML = `<table><tr><th>ID</th><th>Customer</th><th>Status</th></tr>` + 
                data.orders.map(o => `<tr><td>${o.id}</td><td>${o.customer}</td><td>${o.status}</td></tr>`).join('') + `</table>`;
        } else if (section === 'suppliers') {
            title.innerText = "Authorized Suppliers";
            container.innerHTML = `<table><tr><th>Supplier</th><th>Rating</th></tr>` + 
                data.suppliers.map(s => `<tr><td>${s.name}</td><td>${s.rating}</td></tr>`).join('') + `</table>`;
        }
    }

    function renderStore(category = 'all') {
        showStore();
        currentCategory = category;
        
        document.querySelectorAll('.cat-link').forEach(link => link.classList.remove('active'));
        
        // Handling category title and active state
        if(category !== 'all') {
            // Find the link that matches the category to make it active
            const links = document.querySelectorAll('.cat-link');
            links.forEach(l => {
                if(l.innerText.toLowerCase().includes(category)) l.classList.add('active');
            });
            document.getElementById('categoryTitle').innerText = category.charAt(0).toUpperCase() + category.slice(1);
        } else {
            document.querySelector('.cat-link').classList.add('active');
            document.getElementById('categoryTitle').innerText = "All Menu Items";
        }

        const grid = document.getElementById('productGrid');
        grid.innerHTML = '';

        const filtered = category === 'all' 
            ? data.products 
            : data.products.filter(p => p.cat === category);

        filtered.forEach(p => {
            grid.innerHTML += `
                <div class="card">
                    <div class="card-img">${p.cat.toUpperCase()}</div>
                    <div class="card-body">
                        <div class="card-title">${p.title}</div>
                        <div class="card-price">${p.price}</div>
                        <button class="yellow-basket-btn" onclick="addToCart()">🧺 Add to Basket</button>
                    </div>
                </div>
            `;
        });
    }

    function addToCart() {
        cartCount++;
        document.getElementById('cartCount').innerText = cartCount;
        alert("Added to Yellow Basket!");
    }

    document.getElementById('mainSearch').addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        const grid = document.getElementById('productGrid');
        grid.innerHTML = '';
        
        data.products.forEach(p => {
            const matchesCategory = (currentCategory === 'all' || p.cat === currentCategory);
            const matchesSearch = p.title.toLowerCase().includes(term);
            if(matchesCategory && matchesSearch) {
                grid.innerHTML += `
                    <div class="card">
                        <div class="card-img">${p.cat.toUpperCase()}</div>
                        <div class="card-body">
                            <div class="card-title">${p.title}</div>
                            <div class="card-price">${p.price}</div>
                            <button class="yellow-basket-btn" onclick="addToCart()">🧺 Add to Basket</button>
                        </div>
                    </div>
                `;
            }
        });
    });

    // Initialize reviews on load
    loadPermanentReviews();