// file: inventory-demo.js
// descr: non persistent inventory demo
const STORAGE_KEY = "inventoryDemo";
const SUPPLIER_STORAGE_KEY = "supplierDemo";

const initialSuppliers = [
    {
        id: 1,
        supplier_name: "Tech Supplies Co.",
        contact_person: "Hanna Smith",
        email: "hanna@techsupplies.com",
        phone: "640-333-4323",
        address: "123 Anzio Drive, Moncton",
        payment_terms: "Net 30",
        status: "Active",
    },
    {
        id: 2,
        supplier_name: "Digital Comp. Ltd.",
        contact_person: "Jeff Earling",
        email: "jeff@digital.com",
        phone: "332-945-0021",
        address: "9542 Main Street, Richmond",
        payment_terms: "Net 15",
        status: "Active",
    },
    {
        id: 3,
        supplier_name: "Amazon",
        contact_person: "Jeff B.",
        email: "jeff@amazon.com",
        phone: "233-441-4953",
        address: "445 Hallmarck St., Vancouver",
        payment_terms: "Net 15",
        status: "Active",
    },
];

const initialProducts = [
    {
        id: 1,
        product_name: "Wireless Keyboard",
        supplier_id: 1,
        quantity: 5,
        unit_cost: 29.99,
        selling_price: 40,
        updated_at: "2026-11-01T10:00:00",
    },
    {
        id: 2,
        product_name: "USB-C Cable",
        supplier_id: 2,
        quantity: 30,
        unit_cost: 10,
        selling_price: 20,
        updated_at: "2026-11-02T11:30:00",
    },
    {
        id: 3,
        product_name: "Wireless Mouse",
        supplier_id: 3,
        quantity: 0,
        unit_cost: 20,
        selling_price: 22.99,
        updated_at: "2026-11-03T14:15:00",
    },
];

// DOM elements
const lowStockList = document.getElementById("low-stock-list");
const reorderLevelInput = document.getElementById("reorder-level");
const productForm = document.querySelector("#product-form");
const productIdInput = document.querySelector("#product-id");
const productNameInput = document.querySelector("#product-name");
const quantityInput = document.querySelector("#quantity");
const unitCostInput = document.getElementById("unit-cost");
const sellingPriceInput = document.getElementById("selling-price");
const updatedAtContainer = document.getElementById("updated-at-container");
const updatedAt = document.querySelector("#updated-at");
const inventoryKPIs = document.getElementById("inventory-kpis");
const supplierSearchInput = document.getElementById("supplier-search");
const supplierKPIs = document.getElementById("supplier-kpis");
const supplierIdInput = document.getElementById("supplier-id");
const supplierForm = document.getElementById("supplier-form");
const supplierNameInput = document.getElementById("supplier-name");
const contactPersonInput = document.getElementById("contact-person");
const supplierEmailInput = document.getElementById("supplier-email");
const supplierPhoneInput = document.getElementById("supplier-phone");
const supplierAddressInput = document.getElementById("supplier-address");
const paymentTermsInput = document.getElementById("payment-terms");
const supplierStatusInput = document.getElementById("supplier-status");
const addSupplierButton = document.getElementById("add-supplier-button");
const cancelSupplierButton = document.getElementById("cancel-supplier-button");
const submitButton = document.querySelector("#submit-button");
const cancelButton = document.getElementById("cancel-button");
const resetButton = document.querySelector("#reset-button");
const resetSuppliersButton = document.querySelector("#reset-suppliers");
const supplierTableBody = document.getElementById("supplier-table-body");
const inventoryTableBody = document.querySelector("#inventory-table-body");
const inventoryCount = document.querySelector("#inventory-count");
const supplierCount = document.querySelector("#supplier-count");
const productSupplierSelect = document.getElementById("product-supplier");
const emptyMessage = document.querySelector("#empty-message");
const supplierEmptyMessage = document.querySelector("#supplier-empty-message");
const exportButton = document.querySelector("#export-button");
const productSearch = document.getElementById("product-search");
const currentTime = document.getElementById("current-time");
const currentDate = document.getElementById("current-date");

function updateClock() {
    const now = new Date();

    currentTime.textContent = now.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
    });

    currentDate.textContent = now.toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
    });
}
updateClock();
setInterval(updateClock, 1000);

// current year display
document.querySelectorAll(".current-year").forEach((element) => {
    element.textContent = new Date().getFullYear();
});
function exportInventoryCSV() {
    const products = getInventory();

    const headers = [
        "ID",
        "Product",
        "Supplier",
        "Quantity",
        "Reorder Level",
        "Unit Cost",
        "Selling Price",
        "Last Updated",
    ];
    const escapeCSV = (value) => {
        const text = String(value ?? "");
        return `"${text.replaceAll('"', '""')}"`;
    };

    const rows = products.map((product) => [
        product.id,
        product.product_name,
        getSupplierName(product.supplier_id),
        product.quantity,
        product.reorder_level ?? 5,
        product.unit_cost,
        product.selling_price,
        formatDate(product.updated_at),
    ]);

    const csv = [
        headers.map(escapeCSV).join(","),
        ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\r\n");

    const blob = new Blob(["\uFEFF", csv], {
        type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "products.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
}
// plugin
const doughnutCenterText = {
    id: "doughnutCenterText",

    afterDraw(chart) {
        const { ctx, chartArea } = chart;

        if (!chartArea) {
            return;
        }

        const totalProducts = chart.data.datasets[0].data.reduce(
            (total, count) => total + count,
            0,
        );

        const centerX = (chartArea.left + chartArea.right) / 2;
        const centerY = (chartArea.top + chartArea.bottom) / 2;

        ctx.save();

        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        ctx.font = "bold 28px sans-serif";
        ctx.fillStyle = "#4ade80";
        ctx.fillText(totalProducts, centerX, centerY - 10);

        // text for the middle of the chart
        ctx.font = "12px sans-serif";
        ctx.fillStyle = "#a3a3a3";
        ctx.fillText("Total Products", centerX, centerY + 15);

        ctx.restore();
    },
};
// calculate stock-status counts and updates the summary
function displayStockDistributionChart(products) {
    let inStock = 0;
    let lowStock = 0;
    let outOfStock = 0;

    products.forEach((product) => {
        const status = getStockStatus(product);

        if (status === "in-stock") {
            inStock++;
        } else if (status === "low-stock") {
            lowStock++;
        } else if (status === "out-of-stock") {
            outOfStock++;
        }
    });

    const total = products.length;

    const percentage = (count) =>
        total > 0 ? ((count / total) * 100).toFixed(1) : "0.0";

    const summary = document.getElementById("stock-chart-summary");

    summary.innerHTML = `
        <div>
            <p class="text-sm text-green-400">In Stock</p>
            <p class="text-xl font-semibold text-green-400">${inStock}</p>
            <p class="text-sm text-green-400/70">${percentage(inStock)}%</p>
        </div>

        <div>
            <p class="text-sm text-yellow-400">Low Stock</p>
            <p class="text-xl font-semibold text-yellow-400">${lowStock}</p>
            <p class="text-sm text-yellow-400/70">${percentage(lowStock)}%</p>
        </div>

        <div>
            <p class="text-sm text-red-400">Out of Stock</p>
            <p class="text-xl font-semibold text-red-400">${outOfStock}</p>
            <p class="text-sm text-red-400/70">${percentage(outOfStock)}%</p>
        </div>
    `;

    createStockDistributionChart(inStock, lowStock, outOfStock);
}

function createStockDistributionChart(inStock, lowStock, outOfStock) {
    const ctx = document
        .getElementById("stock-distribution-chart")
        .getContext("2d");

    new Chart(ctx, {
        type: "doughnut",
        data: {
            labels: ["In Stock", "Low Stock", "Out of Stock"],
            datasets: [
                {
                    data: [inStock, lowStock, outOfStock],
                    backgroundColor: ["#22c55e", "#eab308", "#ef4444"],
                    borderColor: "#000000",
                    borderWidth: 2,
                },
            ],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: "65%",
            plugins: {
                legend: {
                    display: true,
                    position: "bottom",
                    align: "center",
                    labels: {
                        usePointStyle: true,
                        pointStyle: "circle",
                        boxWidth: 8,
                        boxHeight: 8,
                        padding: 15,
                        color: "#4ade80",
                    },
                },
            },
        },
        plugins: [doughnutCenterText],
    });
}

// supplier product relationship
function displaySupplierOptions() {
    const suppliers = getSuppliers();

    productSupplierSelect.replaceChildren();

    const defaultOption = document.createElement("option");
    defaultOption.value = "";
    defaultOption.textContent = "Select Supplier";

    productSupplierSelect.append(defaultOption);

    suppliers.forEach((supplier) => {
        const option = document.createElement("option");

        option.value = supplier.id;
        option.textContent = supplier.supplier_name;

        productSupplierSelect.append(option);
    });
}
function getSuppliers() {
    return JSON.parse(localStorage.getItem(SUPPLIER_STORAGE_KEY)) || [];
}

function saveSuppliers(suppliers) {
    localStorage.setItem(SUPPLIER_STORAGE_KEY, JSON.stringify(suppliers));
}

function searchSuppliers(searchTerm) {
    const suppliers = getSuppliers();
    const filteredSuppliers = suppliers.filter((supplier) =>
        Object.values(supplier).some((value) =>
            String(value)
                .toLowerCase()
                .includes(searchTerm.toLowerCase().trim()),
        ),
    );
    displaySuppliers(filteredSuppliers);
}
supplierSearchInput.addEventListener("input", (event) => {
    searchSuppliers(event.target.value);
});

supplierForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const suppliers = getSuppliers();
    const supplierId = Number(supplierIdInput.value);

    const newSupplier = {
        id: supplierId || getNextSupplierId(suppliers),
        supplier_name: supplierNameInput.value.trim(),
        contact_person: contactPersonInput.value.trim(),
        email: supplierEmailInput.value.trim(),
        phone: supplierPhoneInput.value.trim(),
        address: supplierAddressInput.value.trim(),
        payment_terms: paymentTermsInput.value.trim(),
        status: supplierStatusInput.value,
    };
    if (supplierId) {
        const index = suppliers.findIndex((item) => item.id === supplierId);
        if (index === -1) {
            return;
        }
        suppliers[index] = newSupplier;
    } else {
        suppliers.push(newSupplier);
    }
    saveSuppliers(suppliers);
    displaySuppliers();
    resetForm();
});

// Edit Supplier
function editSupplier(id) {
    const suppliers = getSuppliers();
    const supplier = suppliers.find((item) => item.id === id);
    if (!supplier) {
        return;
    }
    supplierIdInput.value = supplier.id;
    supplierNameInput.value = supplier.supplier_name;
    contactPersonInput.value = supplier.contact_person;
    supplierEmailInput.value = supplier.email;
    supplierPhoneInput.value = supplier.phone;
    supplierAddressInput.value = supplier.address;
    paymentTermsInput.value = supplier.payment_terms;
    supplierStatusInput.value = supplier.status;

    submitButton.textContent = "Edit Supplier";
    cancelButton.hidden = false;

    supplierNameInput.focus();
}
function calculateSupplierKPIs(suppliers) {
    const totalSuppliers = suppliers.length;
    const activeSuppliers = suppliers.filter(
        (supplier) => supplier.status === "Active",
    ).length;

    return {
        totalSuppliers,
        activeSuppliers,
    };
}
function displaySupplierKPIs(suppliers) {
    const kpis = calculateSupplierKPIs(suppliers);
    const metrics = [
        {
            label: "Total Suppliers",
            value: kpis.totalSuppliers,
        },
        {
            label: "Active Suppliers",
            value: kpis.activeSuppliers,
        },
    ];
    supplierKPIs.replaceChildren();
    metrics.forEach((metric) => {
        const card = document.createElement("article");
        const heading = document.createElement("h3");
        const value = document.createElement("p");

        card.className = "border border-green-400 bg-black p-4";

        heading.className = "mb-2 text-sm text-green-200";
        heading.textContent = metric.label;

        value.className = "text-2xl font-bold text-green-400";
        value.textContent = metric.value;
        card.append(heading, value);
        supplierKPIs.append(card);
    });
}

function displaySuppliers(suppliers = getSuppliers()) {
    displaySupplierKPIs(suppliers);
    supplierTableBody.replaceChildren();
    const fragment = document.createDocumentFragment();

    supplierCount.textContent = `${suppliers.length} ${suppliers.length === 1 ? "supplier" : "suppliers"}`;

    supplierEmptyMessage.hidden = suppliers.length !== 0;

    suppliers.forEach((supplier) => {
        const row = document.createElement("tr");
        const values = [
            supplier.id,
            supplier.supplier_name,
            supplier.contact_person,
            supplier.email,
            supplier.phone,
            supplier.status,
        ];

        values.forEach((value) => {
            const cell = document.createElement("td");

            cell.textContent = value;
            row.appendChild(cell);
        });
        // actions column
        const actionsCell = document.createElement("td");
        actionsCell.className = "p-2 align-middle";

        const editButton = document.createElement("button");
        editButton.type = "button";
        // hover:text-green-300 lighter green when the mouse hovers over it
        editButton.className = "text-green-400 hover:text-green-300";
        editButton.setAttribute("aria-label", "Edit supplier");
        editButton.title = "Edit supplier";

        const editIcon = document.createElement("i");
        editIcon.className = "fa-solid fa-pen-to-square";
        editIcon.setAttribute("aria-hidden", "true");

        editButton.appendChild(editIcon);

        editButton.addEventListener("click", () => {
            editSupplier(supplier.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "text-red-400 hover:text-red-300";
        deleteButton.setAttribute("aria-label", "Delete supplier");
        deleteButton.title = "Delete supplier";

        const deleteIcon = document.createElement("i");
        deleteIcon.className = "fa-solid fa-trash";
        deleteIcon.setAttribute("aria-hidden", "true");

        deleteButton.appendChild(deleteIcon);

        deleteButton.addEventListener("click", () => {
            deleteSupplier(supplier.id);
        });

        const actionsContainer = document.createElement("div");
        actionsContainer.className = "flex items-center justify-center gap-3";

        actionsContainer.append(editButton, deleteButton);
        actionsCell.appendChild(actionsContainer);

        row.appendChild(actionsCell);

        fragment.appendChild(row);
    });

    supplierTableBody.appendChild(fragment);
}

// Initialize localStorage
function initializeInventory() {
    const storedProducts = localStorage.getItem(STORAGE_KEY);

    const storedSuppliers = localStorage.getItem(SUPPLIER_STORAGE_KEY);

    if (storedProducts === null) {
        saveInventory(initialProducts);
    }

    if (storedSuppliers === null) {
        saveSuppliers(initialSuppliers);
    }
    displaySupplierOptions();
    displayInventory();
    displaySuppliers();
}

function calculateInventoryKPIs(products) {
    const totalProducts = products.length;
    const totalStock = products.reduce(
        (total, product) => total + product.quantity,
        0,
    );

    const totalInventoryValue = products.reduce(
        (total, product) => total + product.quantity * product.unit_cost,
        0,
    );

    const averageUnitCost = totalProducts
        ? products.reduce((total, product) => total + product.unit_cost, 0) /
          totalProducts
        : 0;
    return {
        totalProducts,
        totalStock,
        totalInventoryValue,
        averageUnitCost,
    };
}

// kpi rendering function with cards in tailwindcss
function displayInventoryKPIs(products) {
    const kpis = calculateInventoryKPIs(products);

    const lowStockCount = products.filter(
        (product) => getStockStatus(product) === "low-stock",
    ).length;

    const outOfStockCount = products.filter(
        (product) => getStockStatus(product) === "out-of-stock",
    ).length;

    const metrics = [
        {
            label: "Total Products",
            value: kpis.totalProducts,
        },
        {
            label: "Total Stock",
            value: kpis.totalStock,
        },
        {
            label: "Inventory Value",
            value: `$${kpis.totalInventoryValue.toLocaleString("en-US", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            })}`,
        },
        {
            label: "Average Unit Cost",
            value: `$${kpis.averageUnitCost.toFixed(2)}`,
        },
        {
            label: "Low Stock",
            value: lowStockCount,
            color: "text-yellow-400",
        },
        {
            label: "Out of Stock",
            value: outOfStockCount,
            color: "text-red-400",
        },
    ];
    inventoryKPIs.replaceChildren();
    metrics.forEach((metric) => {
        const card = document.createElement("article");
        const heading = document.createElement("h3");
        const value = document.createElement("p");

        card.className = "border border-green-400 bg-black p-4";

        heading.className = "mb-2 text-sm text-green-200";
        heading.textContent = metric.label;

        value.className = `text-2xl font-bold ${metric.color ?? "text-green-400"}`;

        value.textContent = metric.value;

        card.append(heading, value);
        inventoryKPIs.append(card);
    });
}
// background bar plugin
const backgroundBar = {
    id: "backgroundBar",
    beforeDatasetsDraw(chart) {
        if (!chart.scales.y) return;
        const {
            ctx,
            chartArea: { left, right },
            scales: { y },
        } = chart;

        ctx.save();
        ctx.fillStyle = "rgba(128, 128, 128, 0.25)";

        y.ticks.forEach((tick, index) => {
            const yPosition = y.getPixelForTick(index);
            const height = 14;

            ctx.beginPath();
            ctx.roundRect(
                left,
                yPosition - height / 2,
                right - left,
                height,
                height / 2,
            );
            ctx.fill();
        });
        ctx.restore();
    },
};

Chart.register(backgroundBar);

let unitCostChart;
let inventoryValueChart;
// create 2 bar charts
function displayInventoryCharts(products) {
    const labels = products.map((product) => product.product_name);
    const unitCosts = products.map((product) => product.unit_cost);
    const inventoryValues = products.map(
        (product) => product.quantity * product.unit_cost,
    );
    const chartOptions = {
        indexAxis: "y",
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false,
            },
        },
        scales: {
            x: {
                beginAtZero: true,
                ticks: {
                    autoSkip: false,
                    color: "#4ade80",
                },
            },
            y: {
                ticks: {
                    color: "#4ade80",
                },
            },
        },
    };
    if (unitCostChart) {
        unitCostChart.destroy();
    }
    unitCostChart = new Chart(document.getElementById("unit-cost-chart"), {
        type: "bar",
        data: {
            labels,
            datasets: [
                {
                    label: "Unit Cost ($)",
                    data: unitCosts,
                    backgroundColor: "rgba(34, 197, 94, 0.75)",
                    borderColor: "#22c55e",
                    borderWidth: 1,
                    borderRadius: 6,
                    borderSkipped: false,
                    barThickness: 14,
                },
            ],
        },
        options: chartOptions,
    });
    if (inventoryValueChart) {
        inventoryValueChart.destroy();
    }
    inventoryValueChart = new Chart(
        document.getElementById("inventory-value-chart"),
        {
            type: "bar",
            data: {
                labels,
                datasets: [
                    {
                        label: "Inventory Value ($)",
                        data: inventoryValues,
                        backgroundColor: "rgba(34, 197, 94, 0.75)",
                        borderColor: "#22c55e",
                        borderWidth: 1,
                        borderRadius: 6,
                        borderSkipped: false,
                        barThickness: 14,
                    },
                ],
            },
            options: chartOptions,
        },
    );
    displayStockDistributionChart(products);
}

productSearch.addEventListener("input", () => {
    displayInventoryTable();
});

function getSupplierName(supplierId) {
    const suppliers = getSuppliers();
    const supplier = suppliers.find((supplier) => supplier.id === supplierId);
    return supplier ? supplier.supplier_name : "Unknown supplier";
}
// Read inventory
function getInventory() {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
}

// Save inventory
function saveInventory(products) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
}

function formatDate(date) {
    const value = new Date(date);
    if (Number.isNaN(value.getTime())) return "";
    return value.toLocaleString("en-US", {
        year: "numeric",
        month: "numeric",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
    });
}

const statusLabels = {
    "in-stock": "In Stock",
    "low-stock": "Low Stock",
    "out-of-stock": "Out of Stock",
};

const statusClasses = {
    "in-stock": "border-green-400 text-green-400 bg-green-400/10",
    "low-stock": "border-yellow-400 text-yellow-400 bg-yellow-400/10",
    "out-of-stock": "border-red-400 text-red-400 bg-red-400/10",
};

const statusDotClasses = {
    "in-stock": "bg-green-400",
    "low-stock": "bg-yellow-400",
    "out-of-stock": "bg-red-400",
};

// Display html table inventory
function displayInventory() {
    const products = getInventory();

    displayInventoryKPIs(products);
    displayLowStockAlerts(products);
    displayInventoryCharts(products);
    displayInventoryTable(products);
}

function displayInventoryTable(products = getInventory()) {
    const searchTerm = productSearch.value.toLowerCase().trim();

    const filteredProducts = products.filter((product) => {
        const supplierName = getSupplierName(product.supplier_id);

        return (
            product.product_name.toLowerCase().includes(searchTerm) ||
            supplierName.toLowerCase().includes(searchTerm)
        );
    });

    inventoryTableBody.replaceChildren();

    const fragment = document.createDocumentFragment();

    inventoryCount.textContent = `${filteredProducts.length} ${filteredProducts.length === 1 ? "product" : "products"}`;

    emptyMessage.hidden = filteredProducts.length !== 0;

    filteredProducts.forEach((product) => {
        const row = document.createElement("tr");
        const formattedDate = formatDate(product.updated_at);

        const values = [
            product.id,
            product.product_name,
            getSupplierName(product.supplier_id),
            product.quantity,
        ];

        values.forEach((value) => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });
        const statusCell = document.createElement("td");
        const statusBadge = document.createElement("span");
        const status = getStockStatus(product);

        const statusDot = document.createElement("span");
        statusDot.classList.add("status-dot");

        statusBadge.textContent = statusLabels[status];
        statusBadge.classList.add("status-badge", status);

        statusBadge.prepend(statusDot);
        statusCell.appendChild(statusBadge);
        row.appendChild(statusCell);

        const remainingValues = [
            `$${Number(product.unit_cost).toFixed(2)}`,
            `$${Number(product.selling_price).toFixed(2)}`,
            formattedDate,
        ];
        remainingValues.forEach((value) => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actionsCell = document.createElement("td");
        actionsCell.className = "p-2 text-center align-middle";

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.className = "text-green-400 hover:text-green-300";
        editButton.setAttribute("aria-label", "Edit Product");
        editButton.title = "Edit product";

        const editIcon = document.createElement("i");
        editIcon.className = "fa-solid fa-pen-to-square";
        editIcon.setAttribute("aria-hidden", "true");

        editButton.appendChild(editIcon);

        editButton.addEventListener("click", () => {
            editProduct(product.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "text-red-400 hover:text-red-300";
        deleteButton.setAttribute("aria-label", "Delete product");
        deleteButton.title = "Delete product";

        const deleteIcon = document.createElement("i");
        deleteIcon.className = "fa-solid fa-trash";
        deleteIcon.setAttribute("aria-hidden", "true");

        deleteButton.appendChild(deleteIcon);

        deleteButton.addEventListener("click", () => {
            deleteProduct(product.id);
        });

        const actionsContainer = document.createElement("div");
        actionsContainer.className = "flex items-center justify-center gap-3";

        actionsContainer.append(editButton, deleteButton);
        actionsCell.appendChild(actionsContainer);
        row.appendChild(actionsCell);

        fragment.appendChild(row);
    });

    inventoryTableBody.appendChild(fragment);
}

function getNextProductId(products) {
    return products.length
        ? Math.max(...products.map((product) => Number(product.id))) + 1
        : 1;
}

function getNextSupplierId(suppliers) {
    return suppliers.length
        ? Math.max(...suppliers.map((supplier) => Number(supplier.id))) + 1
        : 1;
}

// Create or update product
productForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const products = getInventory();
    const productId = Number(productIdInput.value);

    const product = {
        id: productId || getNextProductId(products),
        product_name: productNameInput.value.trim(),
        supplier_id: Number(productSupplierSelect.value),
        quantity: Number(quantityInput.value),
        reorder_level: Number(reorderLevelInput.value),
        unit_cost: Number(unitCostInput.value),
        selling_price: Number(sellingPriceInput.value),
        updated_at: new Date().toISOString(),
    };
    if (productId) {
        const index = products.findIndex((item) => item.id === productId);
        if (index === -1) {
            return;
        }
        products[index] = product;
    } else {
        products.push(product);
    }
    saveInventory(products);
    displayInventory();
    resetForm();
});

function displayLowStockAlerts(products) {
    lowStockList.replaceChildren();

    const alertProducts = products.filter((product) => {
        const status = getStockStatus(product);
        return status === "low-stock" || status === "out-of-stock";
    });

    if (alertProducts.length === 0) {
        const message = document.createElement("p");
        message.className = "text-sm text-green-400";
        message.textContent = "All products have sufficient stock.";

        lowStockList.appendChild(message);
        return;
    }

    alertProducts.forEach((product) => {
        const item = document.createElement("article");
        const name = document.createElement("h3");
        const details = document.createElement("p");
        const statusBadge = document.createElement("span");
        const statusDot = document.createElement("span");

        const status = getStockStatus(product);

        item.className =
            "grid grid-cols-1 items-center gap-2 rounded-md border p-3 sm:grid-cols-[1fr_2fr_1fr] sm:gap-4";

        name.className = "font-medium text-green-400 sm:text-left";
        name.textContent = product.product_name;

        details.className = "min-w-0 text-center text-sm text-green-400/70";

        statusDot.className = `h-2 w-2 shrink-0 rounded-full ${statusDotClasses[status]}`;

        statusBadge.className = `inline-flex w-max shrink-0 items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold sm:justify-self-end ${statusClasses[status]}`;

        details.textContent =
            `Supplier: ${getSupplierName(product.supplier_id)} | ` +
            `Stock: ${product.quantity} | ` +
            `Reorder level: ${product.reorder_level ?? 5}`;

        statusBadge.textContent = statusLabels[status];
        statusBadge.prepend(statusDot);

        item.append(name, details, statusBadge);
        lowStockList.appendChild(item);
    });
}

function getStockStatus(product) {
    const reorderLevel = product.reorder_level ?? 5;

    if (product.quantity === 0) {
        return "out-of-stock";
    }

    if (product.quantity <= reorderLevel) {
        return "low-stock";
    }
    return "in-stock";
}

// Edit product
function editProduct(id) {
    const products = getInventory();

    const product = products.find((item) => item.id === id);

    if (!product) {
        return;
    }
    // value is a property of the Object
    productIdInput.value = product.id;
    productNameInput.value = product.product_name;
    productSupplierSelect.value = product.supplier_id;
    quantityInput.value = product.quantity;
    reorderLevelInput.value = product.reorder_level ?? 5;
    unitCostInput.value = product.unit_cost;
    sellingPriceInput.value = product.selling_price;

    updatedAtContainer.hidden = false;
    updatedAt.textContent = formatDate(product.updated_at);

    submitButton.textContent = "Update Product";
    cancelButton.hidden = false;

    productNameInput.focus();
}

// Delete product
function deleteProduct(id) {
    const confirmed = confirm("Are you sure you want to delete this product?");

    if (!confirmed) {
        return;
    }

    const products = getInventory().filter((product) => product.id !== id);

    saveInventory(products);
    resetForm();
    displayInventory();
}

function deleteSupplier(supplierId) {
    const products = getInventory();
    const hasProducts = products.some(
        (product) => product.supplierId === Number(supplierId),
    );
    if (hasProducts) {
        alert(
            "Cannot delete this Supplier because products are assigned to it.",
        );
        return;
    }
    const confirmed = confirm("Are you sure you want to delete the supplier?");
    if (!confirmed) {
        return;
    }

    const suppliers = getSuppliers().filter(
        (supplier) => supplier.id !== Number(supplierId),
    );

    saveSuppliers(suppliers);
    resetSupplierForm();
    displaySupplierOptions();
    displaySuppliers();
}

// Reset form
function resetForm() {
    productForm.reset();
    productIdInput.value = "";
    updatedAtContainer.hidden = true;
    updatedAt.textContent = "";

    submitButton.textContent = "Add Product";
    cancelButton.hidden = false;
}

// Cancel editing
cancelButton.addEventListener("click", resetForm);
// export csv
exportButton.addEventListener("click", exportInventoryCSV);

// Reset demo inventory
resetButton.addEventListener("click", () => {
    saveInventory([]);
    resetForm();
    displayInventory();
});

function resetSupplierForm() {
    supplierForm.reset();
    supplierIdInput.value = "";

    submitButton.textContent = "Add Supplier";
    cancelButton.hidden = true;
}

resetSuppliersButton.addEventListener("click", () => {
    saveSuppliers([]);
    resetSupplierForm();
    displaySuppliers();
});

// Start application
initializeInventory();
