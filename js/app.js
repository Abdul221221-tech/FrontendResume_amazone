/* ========================================
   Amazon Clone - Main App.js
   Developed by Abdul Waheed
   ======================================== */

// Global variables
let products = [];
let cart = [];
let wishlist = [];
let currentTheme = localStorage.getItem('theme') || 'light';

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
  loadProducts();
  loadCartFromStorage();
  loadWishlistFromStorage();
  setupTheme();
  setupEventListeners();
  hideLoadingScreen();
});

// ========================================
// PRODUCT MANAGEMENT
// ========================================

async function loadProducts() {
  try {
    const response = await fetch('data/products.json');
    products = await response.json();
  } catch (error) {
    console.error('Error loading products:', error);
    showToast('Error loading products', 'error');
  }
}

function getProductById(id) {
  return products.find(p => p.id === id);
}

function searchProducts(query) {
  return products.filter(p =>
    p.name.toLowerCase().includes(query.toLowerCase()) ||
    p.description.toLowerCase().includes(query.toLowerCase())
  );
}

// ========================================
// CART MANAGEMENT
// ========================================

function addToCart(productId) {
  const product = getProductById(productId);
  if (!product) {
    showToast('Product not found', 'error');
    return;
  }

  const existingItem = cart.find(item => item.id === productId);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      ...product,
      quantity: 1
    });
  }

  saveCartToStorage();
  updateCartCount();
  showToast(`${product.name} added to cart`, 'success');
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  saveCartToStorage();
  updateCartCount();
  showToast('Item removed from cart', 'info');
}

function updateCartQuantity(productId, quantity) {
  const item = cart.find(item => item.id === productId);
  if (item) {
    if (quantity <= 0) {
      removeFromCart(productId);
    } else {
      item.quantity = quantity;
      saveCartToStorage();
      updateCartCount();
    }
  }
}

function getCartTotal() {
  return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

function getCartCount() {
  return cart.reduce((count, item) => count + item.quantity, 0);
}

function updateCartCount() {
  const cartCount = document.querySelector('.cart-count');
  if (cartCount) {
    const count = getCartCount();
    cartCount.textContent = count;
    cartCount.style.display = count > 0 ? 'flex' : 'none';
  }
}

function saveCartToStorage() {
  localStorage.setItem('cart', JSON.stringify(cart));
}

function loadCartFromStorage() {
  const savedCart = localStorage.getItem('cart');
  if (savedCart) {
    cart = JSON.parse(savedCart);
    updateCartCount();
  }
}

function clearCart() {
  cart = [];
  saveCartToStorage();
  updateCartCount();
}

// ========================================
// WISHLIST MANAGEMENT
// ========================================

function addToWishlist(productId) {
  const product = getProductById(productId);
  if (!product) {
    showToast('Product not found', 'error');
    return;
  }

  if (!wishlist.find(item => item.id === productId)) {
    wishlist.push(product);
    saveWishlistToStorage();
    showToast(`${product.name} added to wishlist`, 'success');
    updateWishlistButton(productId);
  } else {
    showToast('Already in wishlist', 'info');
  }
}

function removeFromWishlist(productId) {
  wishlist = wishlist.filter(item => item.id !== productId);
  saveWishlistToStorage();
  showToast('Item removed from wishlist', 'info');
  updateWishlistButton(productId);
}

function isInWishlist(productId) {
  return wishlist.find(item => item.id === productId);
}

function toggleWishlist(productId) {
  if (isInWishlist(productId)) {
    removeFromWishlist(productId);
  } else {
    addToWishlist(productId);
  }
}

function saveWishlistToStorage() {
  localStorage.setItem('wishlist', JSON.stringify(wishlist));
}

function loadWishlistFromStorage() {
  const savedWishlist = localStorage.getItem('wishlist');
  if (savedWishlist) {
    wishlist = JSON.parse(savedWishlist);
  }
}

function updateWishlistButton(productId) {
  const buttons = document.querySelectorAll(`.wishlist-btn[data-product-id="${productId}"]`);
  buttons.forEach(btn => {
    if (isInWishlist(productId)) {
      btn.classList.add('active');
      btn.innerHTML = '<i class="fas fa-heart"></i>';
    } else {
      btn.classList.remove('active');
      btn.innerHTML = '<i class="far fa-heart"></i>';
    }
  });
}

// ========================================
// THEME MANAGEMENT
// ========================================

function setupTheme() {
  const body = document.body;
  const themeToggle = document.querySelector('.theme-toggle');

  if (currentTheme === 'dark') {
    body.classList.add('dark-mode');
    if (themeToggle) themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', toggleTheme);
  }
}

function toggleTheme() {
  const body = document.body;
  const themeToggle = document.querySelector('.theme-toggle');

  if (currentTheme === 'light') {
    currentTheme = 'dark';
    body.classList.add('dark-mode');
    themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
  } else {
    currentTheme = 'light';
    body.classList.remove('dark-mode');
    themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
  }

  localStorage.setItem('theme', currentTheme);
}

// ========================================
// SEARCH FUNCTIONALITY
// ========================================

function setupSearch() {
  const searchInput = document.querySelector('.search-box input');
  const searchBtn = document.querySelector('.search-box button');

  if (searchBtn) {
    searchBtn.addEventListener('click', performSearch);
  }

  if (searchInput) {
    searchInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        performSearch();
      }
    });
  }
}

function performSearch() {
  const searchInput = document.querySelector('.search-box input');
  const query = searchInput.value.trim();

  if (query.length > 0) {
    localStorage.setItem('searchQuery', query);
    window.location.href = 'products.html?search=' + encodeURIComponent(query);
  } else {
    showToast('Please enter a search query', 'warning');
  }
}

// ========================================
// TOAST NOTIFICATIONS
// ========================================

function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
    ${message}
  `;

  document.body.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3000);
}

// ========================================
// BACK TO TOP BUTTON
// ========================================

function setupBackToTop() {
  const backToTopBtn = document.querySelector('.back-to-top');

  if (!backToTopBtn) return;

  window.addEventListener('scroll', () => {
    if (window.pageYOffset > 300) {
      backToTopBtn.classList.add('show');
    } else {
      backToTopBtn.classList.remove('show');
    }
  });

  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
}

// ========================================
// CAROUSEL FUNCTIONALITY
// ========================================

let currentCarouselIndex = 0;

function setupCarousel() {
  const carouselItems = document.querySelectorAll('.carousel-item');
  const carouselDots = document.querySelectorAll('.carousel-dot');
  const prevBtn = document.querySelector('.carousel-arrow.prev');
  const nextBtn = document.querySelector('.carousel-arrow.next');

  if (!carouselItems.length) return;

  function showSlide(index) {
    carouselItems.forEach((item, i) => {
      item.classList.toggle('active', i === index);
    });

    carouselDots.forEach((dot, i) => {
      dot.classList.toggle('active', i === index);
    });
  }

  function nextSlide() {
    currentCarouselIndex = (currentCarouselIndex + 1) % carouselItems.length;
    showSlide(currentCarouselIndex);
  }

  function prevSlide() {
    currentCarouselIndex = (currentCarouselIndex - 1 + carouselItems.length) % carouselItems.length;
    showSlide(currentCarouselIndex);
  }

  if (prevBtn) prevBtn.addEventListener('click', prevSlide);
  if (nextBtn) nextBtn.addEventListener('click', nextSlide);

  carouselDots.forEach((dot, index) => {
    dot.addEventListener('click', () => {
      currentCarouselIndex = index;
      showSlide(currentCarouselIndex);
    });
  });

  // Auto-advance carousel every 5 seconds
  setInterval(nextSlide, 5000);

  // Show first slide
  showSlide(0);
}

// ========================================
// HAMBURGER MENU
// ========================================

function setupHamburgerMenu() {
  const hamburger = document.querySelector('.hamburger');
  const headerNav = document.querySelector('.header-nav');

  if (hamburger) {
    hamburger.addEventListener('click', () => {
      headerNav.classList.toggle('mobile-open');
      const spans = hamburger.querySelectorAll('span');
      spans[0].style.transform = headerNav.classList.contains('mobile-open') ? 'rotate(45deg) translate(10px, 10px)' : '';
      spans[1].style.opacity = headerNav.classList.contains('mobile-open') ? '0' : '1';
      spans[2].style.transform = headerNav.classList.contains('mobile-open') ? 'rotate(-45deg) translate(7px, -7px)' : '';
    });
  }
}

// ========================================
// COMMON EVENT LISTENERS
// ========================================

function setupEventListeners() {
  setupSearch();
  setupCarousel();
  setupBackToTop();
  setupHamburgerMenu();

  // Cart icon navigation
  const cartIcon = document.querySelector('.cart-icon');
  if (cartIcon) {
    cartIcon.addEventListener('click', () => {
      window.location.href = 'cart.html';
    });
  }

  // Wishlist navigation
  const wishlistLink = document.querySelector('[href="wishlist.html"]');
  if (wishlistLink) {
    wishlistLink.addEventListener('click', (e) => {
      e.preventDefault();
      window.location.href = 'wishlist.html';
    });
  }
}

// ========================================
// LOADING SCREEN
// ========================================

function hideLoadingScreen() {
  const loadingScreen = document.querySelector('.loading-screen');
  if (loadingScreen) {
    setTimeout(() => {
      loadingScreen.classList.add('hidden');
    }, 500);
  }
}

// ========================================
// UTILITIES
// ========================================

function formatCurrency(amount) {
  return `$${amount.toFixed(2)}`;
}

function getDiscountPercentage(original, discounted) {
  return Math.round(((original - discounted) / original) * 100);
}

function renderStars(rating) {
  let stars = '';
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 !== 0;

  for (let i = 0; i < 5; i++) {
    if (i < fullStars) {
      stars += '<i class="fas fa-star"></i>';
    } else if (i === fullStars && hasHalfStar) {
      stars += '<i class="fas fa-star-half-alt"></i>';
    } else {
      stars += '<i class="far fa-star"></i>';
    }
  }

  return stars;
}

// ========================================
// DELIVERY LOCATION MANAGEMENT
// ========================================

const deliveryLocations = [
  { country: 'United States', code: 'US', cities: ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix'] },
  { country: 'United Kingdom', code: 'UK', cities: ['London', 'Manchester', 'Birmingham', 'Leeds', 'Glasgow'] },
  { country: 'Canada', code: 'CA', cities: ['Toronto', 'Vancouver', 'Montreal', 'Calgary', 'Ottawa'] },
  { country: 'Australia', code: 'AU', cities: ['Sydney', 'Melbourne', 'Brisbane', 'Perth', 'Adelaide'] },
  { country: 'Germany', code: 'DE', cities: ['Berlin', 'Munich', 'Cologne', 'Frankfurt', 'Hamburg'] },
  { country: 'France', code: 'FR', cities: ['Paris', 'Marseille', 'Lyon', 'Toulouse', 'Nice'] },
  { country: 'India', code: 'IN', cities: ['Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Pune'] },
  { country: 'Japan', code: 'JP', cities: ['Tokyo', 'Osaka', 'Yokohama', 'Kyoto', 'Sapporo'] }
];

function getDeliveryLocation() {
  return localStorage.getItem('deliveryLocation') || 'United States';
}

function setDeliveryLocation(location) {
  localStorage.setItem('deliveryLocation', location);
  updateDeliveryLocationDisplay();
  showToast(`Delivery location changed to ${location}`, 'success');
}

function updateDeliveryLocationDisplay() {
  const locationElements = document.querySelectorAll('#delivery-location');
  const location = getDeliveryLocation();
  locationElements.forEach(el => {
    el.textContent = `Deliver to ${location}`;
  });
}

function showDeliveryLocation() {
  // Create modal if it doesn't exist
  let modal = document.getElementById('location-modal');
  if (!modal) {
    modal = createDeliveryLocationModal();
    document.body.appendChild(modal);
  }
  modal.style.display = 'block';
}

function createDeliveryLocationModal() {
  const modal = document.createElement('div');
  modal.id = 'location-modal';
  modal.style.cssText = `
    display: none;
    position: fixed;
    z-index: 1000;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.5);
  `;

  const modalContent = document.createElement('div');
  modalContent.style.cssText = `
    background-color: white;
    margin: 10% auto;
    padding: 0;
    border-radius: 8px;
    width: 90%;
    max-width: 500px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
    animation: slideInDown 0.3s ease;
  `;

  const header = document.createElement('div');
  header.style.cssText = `
    padding: 20px;
    border-bottom: 1px solid #e0e0e0;
    display: flex;
    justify-content: space-between;
    align-items: center;
  `;
  header.innerHTML = `
    <h2 style="margin: 0; font-size: 20px;">Choose Delivery Location</h2>
    <button onclick="document.getElementById('location-modal').style.display='none'" style="background: none; border: none; font-size: 24px; cursor: pointer;">
      <i class="fas fa-times"></i>
    </button>
  `;

  const body = document.createElement('div');
  body.style.cssText = `
    padding: 20px;
    max-height: 400px;
    overflow-y: auto;
  `;

  const currentLocation = getDeliveryLocation();
  deliveryLocations.forEach(location => {
    const locationBtn = document.createElement('div');
    locationBtn.style.cssText = `
      padding: 12px;
      margin-bottom: 10px;
      border: 2px solid ${currentLocation === location.country ? '#FF9900' : '#e0e0e0'};
      border-radius: 6px;
      cursor: pointer;
      background-color: ${currentLocation === location.country ? '#fff9f0' : 'white'};
      transition: all 0.3s;
    `;
    locationBtn.innerHTML = `
      <div style="font-weight: bold; margin-bottom: 5px;">
        <i class="fas fa-map-marker-alt" style="color: #FF9900; margin-right: 8px;"></i>
        ${location.country}
      </div>
      <div style="font-size: 12px; color: #666; margin-left: 28px;">
        ${location.cities.join(', ')}
      </div>
    `;
    locationBtn.onmouseover = () => {
      if (currentLocation !== location.country) {
        locationBtn.style.borderColor = '#FF9900';
      }
    };
    locationBtn.onmouseout = () => {
      if (currentLocation !== location.country) {
        locationBtn.style.borderColor = '#e0e0e0';
      }
    };
    locationBtn.onclick = () => {
      setDeliveryLocation(location.country);
      document.getElementById('location-modal').style.display = 'none';
    };
    body.appendChild(locationBtn);
  });

  modalContent.appendChild(header);
  modalContent.appendChild(body);
  modal.appendChild(modalContent);

  // Close modal when clicking outside
  modal.onclick = (event) => {
    if (event.target === modal) {
      modal.style.display = 'none';
    }
  };

  return modal;
}

// Initialize delivery location on page load
document.addEventListener('DOMContentLoaded', () => {
  updateDeliveryLocationDisplay();
  // Add event listener to delivery location links
  document.querySelectorAll('[onclick="showDeliveryLocation()"]').forEach(el => {
    el.addEventListener('click', showDeliveryLocation);
  });
}, { once: true });
