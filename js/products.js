/* ========================================
   Products Management
   ======================================== */

let filteredProducts = [];
let filterSettings = {
  categories: [],
  priceRange: [0, 2000],
  minRating: 0,
  sortBy: 'popular'
};

// Initialize products page
document.addEventListener('DOMContentLoaded', async () => {
  await loadProducts();
  applyFiltersAndDisplay();
  setupFilterListeners();
  setupSortListener();
  displayCategoriesFilter();
});

// ========================================
// DISPLAY PRODUCTS
// ========================================

function displayProducts(productsToDisplay = products) {
  const productsContainer = document.querySelector('.products-grid');
  if (!productsContainer) return;

  if (productsToDisplay.length === 0) {
    productsContainer.innerHTML = '<div class="col-span-full text-center py-8">No products found</div>';
    return;
  }

  productsContainer.innerHTML = productsToDisplay.map(product => `
    <div class="product-card" data-product-id="${product.id}">
      <img src="${product.image}" alt="${product.name}" class="product-image" onerror="this.src='https://via.placeholder.com/300x300?text=No+Image'">
      <h3 class="product-name">${product.name}</h3>
      <div class="product-rating">
        <span class="stars">${renderStars(product.rating)}</span>
        <span class="review-count">${product.reviews} reviews</span>
      </div>
      <div class="product-price">
        <span class="price">${formatCurrency(product.price)}</span>
        <span class="original-price">${formatCurrency(product.originalPrice)}</span>
        <span class="discount">${getDiscountPercentage(product.originalPrice, product.price)}% OFF</span>
      </div>
      <div class="product-actions">
        <button class="add-to-cart-btn" onclick="addToCart(${product.id})">Add to Cart</button>
        <button class="wishlist-btn" data-product-id="${product.id}" onclick="toggleWishlist(${product.id})">
          <i class="fa${isInWishlist(product.id) ? 's' : 'r'} fa-heart"></i>
        </button>
      </div>
    </div>
  `).join('');

  // Update wishlist buttons
  wishlist.forEach(item => {
    updateWishlistButton(item.id);
  });
}

// ========================================
// FILTERING
// ========================================

function applyFiltersAndDisplay() {
  filteredProducts = products.filter(product => {
    // Category filter
    if (filterSettings.categories.length > 0) {
      if (!filterSettings.categories.includes(product.category)) {
        return false;
      }
    }

    // Price range filter
    if (product.price < filterSettings.priceRange[0] || product.price > filterSettings.priceRange[1]) {
      return false;
    }

    // Rating filter
    if (product.rating < filterSettings.minRating) {
      return false;
    }

    return true;
  });

  // Apply sorting
  applySorting(filteredProducts);

  // Display products
  displayProducts(filteredProducts);
  updateProductCount();
}

function setupFilterListeners() {
  // Category filter
  const categoryCheckboxes = document.querySelectorAll('.category-filter');
  categoryCheckboxes.forEach(checkbox => {
    checkbox.addEventListener('change', (e) => {
      const category = e.target.value;
      if (e.target.checked) {
        filterSettings.categories.push(category);
      } else {
        filterSettings.categories = filterSettings.categories.filter(c => c !== category);
      }
      applyFiltersAndDisplay();
    });
  });

  // Price range filter
  const minPriceInput = document.querySelector('.min-price-input');
  const maxPriceInput = document.querySelector('.max-price-input');

  if (minPriceInput) {
    minPriceInput.addEventListener('input', (e) => {
      filterSettings.priceRange[0] = parseFloat(e.target.value) || 0;
      applyFiltersAndDisplay();
    });
  }

  if (maxPriceInput) {
    maxPriceInput.addEventListener('input', (e) => {
      filterSettings.priceRange[1] = parseFloat(e.target.value) || 2000;
      applyFiltersAndDisplay();
    });
  }

  // Rating filter
  const ratingRadios = document.querySelectorAll('.rating-filter');
  ratingRadios.forEach(radio => {
    radio.addEventListener('change', (e) => {
      filterSettings.minRating = parseFloat(e.target.value) || 0;
      applyFiltersAndDisplay();
    });
  });
}

// ========================================
// SORTING
// ========================================

function applySorting(productsToSort) {
  switch (filterSettings.sortBy) {
    case 'price-low':
      productsToSort.sort((a, b) => a.price - b.price);
      break;
    case 'price-high':
      productsToSort.sort((a, b) => b.price - a.price);
      break;
    case 'rating':
      productsToSort.sort((a, b) => b.rating - a.rating);
      break;
    case 'popular':
      productsToSort.sort((a, b) => b.reviews - a.reviews);
      break;
    case 'newest':
      // Assuming newer products have higher IDs
      productsToSort.sort((a, b) => b.id - a.id);
      break;
  }
}

function setupSortListener() {
  const sortSelect = document.querySelector('.sort-select');
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      filterSettings.sortBy = e.target.value;
      applyFiltersAndDisplay();
    });
  }
}

// ========================================
// CATEGORIES FILTER DISPLAY
// ========================================

function displayCategoriesFilter() {
  const categoriesContainer = document.querySelector('.categories-filter-list');
  if (!categoriesContainer) return;

  // Get unique categories
  const categories = [...new Set(products.map(p => p.category))].sort();

  categoriesContainer.innerHTML = categories.map(category => `
    <label class="filter-option">
      <input type="checkbox" class="category-filter" value="${category}">
      <span>${category}</span>
    </label>
  `).join('');

  // Re-setup listeners after rendering
  setupFilterListeners();
}

// ========================================
// SEARCH FUNCTIONALITY
// ========================================

function handleSearch(query) {
  if (query.trim() === '') {
    displayProducts(products);
  } else {
    const results = products.filter(product =>
      product.name.toLowerCase().includes(query.toLowerCase()) ||
      product.description.toLowerCase().includes(query.toLowerCase()) ||
      product.category.toLowerCase().includes(query.toLowerCase())
    );
    displayProducts(results);
  }
  updateProductCount();
}

// ========================================
// UTILITIES
// ========================================

function updateProductCount() {
  const countElement = document.querySelector('.product-count');
  if (countElement) {
    countElement.textContent = `${filteredProducts.length} products found`;
  }
}

// Handle URL search parameters
function handleUrlSearch() {
  const params = new URLSearchParams(window.location.search);
  const searchQuery = params.get('search');

  if (searchQuery) {
    const searchInput = document.querySelector('.search-box input');
    if (searchInput) {
      searchInput.value = searchQuery;
    }
    handleSearch(searchQuery);
  }
}

// Call on page load
document.addEventListener('DOMContentLoaded', () => {
  handleUrlSearch();
});
