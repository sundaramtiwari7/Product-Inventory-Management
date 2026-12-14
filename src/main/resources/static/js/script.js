const API_BASE_URL = "/products";
const LOW_STOCK_THRESHOLD = 5;

const state = {
    allProducts: [],
    pendingDeleteId: null
};

const elements = {
    sidebar: document.getElementById("sidebar"),
    menuToggleBtn: document.getElementById("menuToggleBtn"),
    navItems: document.querySelectorAll(".nav-item"),
    refreshBtn: document.getElementById("refreshBtn"),
    openAddModalBtn: document.getElementById("openAddModalBtn"),
    tableAddProductBtn: document.getElementById("tableAddProductBtn"),

    alertBanner: document.getElementById("alertBanner"),
    alertMessage: document.getElementById("alertMessage"),
    closeAlertBtn: document.getElementById("closeAlertBtn"),

    totalProductsCard: document.getElementById("totalProductsCard"),
    totalStockCard: document.getElementById("totalStockCard"),
    lowStockCard: document.getElementById("lowStockCard"),
    totalValueCard: document.getElementById("totalValueCard"),

    reportStockHealth: document.getElementById("reportStockHealth"),
    reportCategoryCount: document.getElementById("reportCategoryCount"),
    reportAverageValue: document.getElementById("reportAverageValue"),

    searchInput: document.getElementById("searchInput"),
    searchBtn: document.getElementById("searchBtn"),
    categoryFilter: document.getElementById("categoryFilter"),
    clearFiltersBtn: document.getElementById("clearFiltersBtn"),

    productTableBody: document.getElementById("productTableBody"),
    emptyState: document.getElementById("emptyState"),

    productModal: document.getElementById("productModal"),
    modalTitle: document.getElementById("modalTitle"),
    closeProductModalBtn: document.getElementById("closeProductModalBtn"),
    cancelProductModalBtn: document.getElementById("cancelProductModalBtn"),
    productForm: document.getElementById("productForm"),
    productId: document.getElementById("productId"),
    formErrorBox: document.getElementById("formErrorBox"),
    productName: document.getElementById("productName"),
    productCategory: document.getElementById("productCategory"),
    productPrice: document.getElementById("productPrice"),
    productQuantity: document.getElementById("productQuantity"),
    productDateAdded: document.getElementById("productDateAdded"),
    productDescription: document.getElementById("productDescription"),

    deleteModal: document.getElementById("deleteModal"),
    closeDeleteModalBtn: document.getElementById("closeDeleteModalBtn"),
    cancelDeleteBtn: document.getElementById("cancelDeleteBtn"),
    confirmDeleteBtn: document.getElementById("confirmDeleteBtn"),
    deleteProductName: document.getElementById("deleteProductName")
};

document.addEventListener("DOMContentLoaded", () => {
    bindEvents();
    loadDashboard();
});

function bindEvents() {
    elements.menuToggleBtn.addEventListener("click", () => {
        elements.sidebar.classList.toggle("open");
    });

    elements.navItems.forEach((item) => {
        item.addEventListener("click", () => {
            elements.navItems.forEach((nav) => nav.classList.remove("active"));
            item.classList.add("active");
            elements.sidebar.classList.remove("open");
        });
    });

    elements.refreshBtn.addEventListener("click", () => {
        elements.searchInput.value = "";
        elements.categoryFilter.value = "";
        loadDashboard();
    });

    elements.openAddModalBtn.addEventListener("click", openAddModal);
    elements.tableAddProductBtn.addEventListener("click", openAddModal);

    elements.closeAlertBtn.addEventListener("click", hideAlert);

    elements.searchBtn.addEventListener("click", handleSearch);
    elements.searchInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            event.preventDefault();
            handleSearch();
        }
    });

    elements.categoryFilter.addEventListener("change", handleCategoryFilter);
    elements.clearFiltersBtn.addEventListener("click", () => {
        elements.searchInput.value = "";
        elements.categoryFilter.value = "";
        loadProductsOnly();
    });

    elements.productForm.addEventListener("submit", handleFormSubmit);
    elements.closeProductModalBtn.addEventListener("click", closeProductModal);
    elements.cancelProductModalBtn.addEventListener("click", closeProductModal);

    elements.closeDeleteModalBtn.addEventListener("click", closeDeleteModal);
    elements.cancelDeleteBtn.addEventListener("click", closeDeleteModal);
    elements.confirmDeleteBtn.addEventListener("click", confirmDeleteProduct);

    elements.productModal.addEventListener("click", (event) => {
        if (event.target === elements.productModal) {
            closeProductModal();
        }
    });

    elements.deleteModal.addEventListener("click", (event) => {
        if (event.target === elements.deleteModal) {
            closeDeleteModal();
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closeProductModal();
            closeDeleteModal();
        }
    });
}

async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
        headers: {
            "Content-Type": "application/json",
            ...options.headers
        },
        ...options
    });

    const text = await response.text();
    let payload = null;
    if (text) {
        try {
            payload = JSON.parse(text);
        } catch {
            payload = text;
        }
    }

    if (!response.ok) {
        const message =
            (payload && typeof payload === "object" && (payload.message || payload.error)) ||
            (typeof payload === "string" && payload) ||
            `Request failed with status ${response.status}`;
        const error = new Error(message);
        error.status = response.status;
        throw error;
    }

    return payload;
}

async function loadDashboard() {
    try {
        const [products, totalValue] = await Promise.all([
            apiRequest(API_BASE_URL),
            apiRequest(`${API_BASE_URL}/inventory-value`)
        ]);

        state.allProducts = Array.isArray(products) ? products : [];
        populateCategoryFilter(state.allProducts);
        updateSummaryCards(state.allProducts, totalValue);
        renderProductsTable(state.allProducts);
    } catch (error) {
        showAlert(`Failed to load inventory data: ${error.message}`, "error");
    }
}

async function loadProductsOnly() {
    try {
        const products = await apiRequest(API_BASE_URL);
        state.allProducts = Array.isArray(products) ? products : [];
        populateCategoryFilter(state.allProducts);
        renderProductsTable(state.allProducts);
    } catch (error) {
        showAlert(`Failed to load products: ${error.message}`, "error");
    }
}

function updateSummaryCards(products, totalInventoryValue) {
    const totalProducts = products.length;
    const totalStock = products.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
    const lowStockCount = products.filter((item) => Number(item.quantity) <= LOW_STOCK_THRESHOLD).length;
    const numericValue = Number(totalInventoryValue) || 0;

    elements.totalProductsCard.textContent = String(totalProducts);
    elements.totalStockCard.textContent = String(totalStock);
    elements.lowStockCard.textContent = String(lowStockCount);
    elements.totalValueCard.textContent = formatCurrency(numericValue);

    const uniqueCategories = new Set(
        products.map((item) => (item.category || "").trim()).filter(Boolean)
    );
    const averageValue = totalProducts > 0 ? numericValue / totalProducts : 0;

    elements.reportCategoryCount.textContent = String(uniqueCategories.size);
    elements.reportAverageValue.textContent = formatCurrency(averageValue);
    elements.reportStockHealth.textContent =
        totalProducts === 0
            ? "No Products"
            : lowStockCount === 0
              ? "Healthy"
              : `${lowStockCount} Need Restock`;
}

function populateCategoryFilter(products) {
    const currentSelection = elements.categoryFilter.value;
    const categories = Array.from(
        new Set(products.map((item) => (item.category || "").trim()).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b));

    elements.categoryFilter.innerHTML = '<option value="">All Categories</option>';
    categories.forEach((category) => {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = category;
        elements.categoryFilter.appendChild(option);
    });

    if (categories.includes(currentSelection)) {
        elements.categoryFilter.value = currentSelection;
    }
}

function renderProductsTable(products) {
    elements.productTableBody.innerHTML = "";

    if (!products || products.length === 0) {
        elements.emptyState.classList.remove("hidden");
        return;
    }

    elements.emptyState.classList.add("hidden");

    products.forEach((product) => {
        const row = document.createElement("tr");
        const qty = Number(product.quantity) || 0;
        const stockBadge = getStockBadgeMarkup(qty);
        const descriptionHtml = product.description
            ? `<span class="product-desc">${escapeHtml(product.description)}</span>`
            : "";

        row.innerHTML = `
            <td>#${product.id}</td>
            <td>
                <span class="product-name">${escapeHtml(product.name)}</span>
                ${descriptionHtml}
            </td>
            <td><span class="category-badge">${escapeHtml(product.category)}</span></td>
            <td>${formatCurrency(product.price)}</td>
            <td>${stockBadge}</td>
            <td>
                <div class="action-buttons">
                    <button type="button" class="btn btn-sm btn-edit" data-action="edit" data-id="${product.id}">
                        Edit
                    </button>
                    <button type="button" class="btn btn-sm btn-delete" data-action="delete" data-id="${product.id}">
                        Delete
                    </button>
                </div>
            </td>
        `;

        const editBtn = row.querySelector('[data-action="edit"]');
        const deleteBtn = row.querySelector('[data-action="delete"]');

        editBtn.addEventListener("click", () => openEditModal(product));
        deleteBtn.addEventListener("click", () => openDeleteModal(product));

        elements.productTableBody.appendChild(row);
    });
}

function getStockBadgeMarkup(quantity) {
    if (quantity <= 0) {
        return `<span class="stock-badge stock-out">0 (Out of Stock)</span>`;
    }
    if (quantity <= LOW_STOCK_THRESHOLD) {
        return `<span class="stock-badge stock-low">${quantity} (Low Stock)</span>`;
    }
    return `<span class="stock-badge stock-ok">${quantity} (In Stock)</span>`;
}

async function handleSearch() {
    const query = elements.searchInput.value.trim();
    elements.categoryFilter.value = "";

    if (!query) {
        await loadProductsOnly();
        return;
    }

    try {
        if (/^\d+$/.test(query)) {
            try {
                const product = await apiRequest(`${API_BASE_URL}/${query}`);
                renderProductsTable(product ? [product] : []);
                return;
            } catch (err) {
                if (err.status === 404 || err.status === 500) {
                    renderProductsTable([]);
                    return;
                }
                throw err;
            }
        }

        const results = await apiRequest(
            `${API_BASE_URL}/search?name=${encodeURIComponent(query)}`
        );
        renderProductsTable(Array.isArray(results) ? results : []);
    } catch (error) {
        showAlert(`Search failed: ${error.message}`, "error");
    }
}

async function handleCategoryFilter() {
    const selectedCategory = elements.categoryFilter.value;
    elements.searchInput.value = "";

    if (!selectedCategory) {
        await loadProductsOnly();
        return;
    }

    try {
        const results = await apiRequest(
            `${API_BASE_URL}/category/${encodeURIComponent(selectedCategory)}`
        );
        renderProductsTable(Array.isArray(results) ? results : []);
    } catch (error) {
        showAlert(`Category filter failed: ${error.message}`, "error");
    }
}

function openAddModal() {
    clearFormError();
    elements.productForm.reset();
    elements.productId.value = "";
    elements.modalTitle.textContent = "Add Product";
    elements.productDateAdded.value = new Date().toISOString().split("T")[0];
    elements.productModal.classList.remove("hidden");
    elements.productName.focus();
}

function openEditModal(product) {
    clearFormError();
    elements.productId.value = product.id;
    elements.productName.value = product.name || "";
    elements.productCategory.value = product.category || "";
    elements.productPrice.value = product.price ?? "";
    elements.productQuantity.value = product.quantity ?? "";
    elements.productDateAdded.value = product.dateAdded || "";
    elements.productDescription.value = product.description || "";
    elements.modalTitle.textContent = `Edit Product #${product.id}`;
    elements.productModal.classList.remove("hidden");
    elements.productName.focus();
}

function closeProductModal() {
    elements.productModal.classList.add("hidden");
    clearFormError();
}

async function handleFormSubmit(event) {
    event.preventDefault();
    clearFormError();

    const id = elements.productId.value.trim();
    const payload = {
        name: elements.productName.value.trim(),
        category: elements.productCategory.value.trim(),
        price: elements.productPrice.value.trim(),
        quantity: elements.productQuantity.value.trim(),
        dateAdded: elements.productDateAdded.value || null,
        description: elements.productDescription.value.trim() || null
    };

    const validationError = validateProductForm(payload);
    if (validationError) {
        showFormError(validationError);
        return;
    }

    const requestBody = {
        name: payload.name,
        category: payload.category,
        price: Number(payload.price),
        quantity: Number(payload.quantity),
        dateAdded: payload.dateAdded,
        description: payload.description
    };

    try {
        if (id) {
            await apiRequest(`${API_BASE_URL}/${id}`, {
                method: "PUT",
                body: JSON.stringify(requestBody)
            });
            showAlert(`Product "${payload.name}" updated successfully.`, "success");
        } else {
            await apiRequest(API_BASE_URL, {
                method: "POST",
                body: JSON.stringify(requestBody)
            });
            showAlert(`Product "${payload.name}" added successfully.`, "success");
        }

        closeProductModal();
        elements.searchInput.value = "";
        elements.categoryFilter.value = "";
        await loadDashboard();
    } catch (error) {
        showFormError(error.message);
    }
}

function validateProductForm(data) {
    if (!data.name) {
        return "Product name cannot be empty.";
    }
    if (!data.category) {
        return "Category cannot be empty.";
    }

    const price = Number(data.price);
    if (data.price === "" || Number.isNaN(price) || price <= 0) {
        return "Price must be greater than zero.";
    }

    const quantity = Number(data.quantity);
    if (
        data.quantity === "" ||
        Number.isNaN(quantity) ||
        !Number.isInteger(quantity) ||
        quantity < 0
    ) {
        return "Quantity must be a whole number of 0 or greater.";
    }

    return null;
}

function openDeleteModal(product) {
    state.pendingDeleteId = product.id;
    elements.deleteProductName.textContent = `"${product.name}" (#${product.id})`;
    elements.deleteModal.classList.remove("hidden");
}

function closeDeleteModal() {
    state.pendingDeleteId = null;
    elements.deleteModal.classList.add("hidden");
}

async function confirmDeleteProduct() {
    if (!state.pendingDeleteId) {
        return;
    }

    const idToDelete = state.pendingDeleteId;
    try {
        await apiRequest(`${API_BASE_URL}/${idToDelete}`, {
            method: "DELETE"
        });
        closeDeleteModal();
        showAlert(`Product #${idToDelete} deleted successfully.`, "success");
        elements.searchInput.value = "";
        elements.categoryFilter.value = "";
        await loadDashboard();
    } catch (error) {
        closeDeleteModal();
        showAlert(`Delete failed: ${error.message}`, "error");
    }
}

function showAlert(message, type = "success") {
    elements.alertMessage.textContent = message;
    elements.alertBanner.className = `alert-banner ${type}`;
}

function hideAlert() {
    elements.alertBanner.classList.add("hidden");
}

function showFormError(message) {
    elements.formErrorBox.textContent = message;
    elements.formErrorBox.classList.remove("hidden");
}

function clearFormError() {
    elements.formErrorBox.textContent = "";
    elements.formErrorBox.classList.add("hidden");
}

function formatCurrency(value) {
    const amount = Number(value) || 0;
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount);
}

function escapeHtml(text) {
    if (text == null) {
        return "";
    }
    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}
