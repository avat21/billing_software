document.addEventListener("DOMContentLoaded", () => {
    let userInfo = JSON.parse(localStorage.getItem("user_info")) || null;

    if(!userInfo) {
        location.href = "login.html";
    }


    const productInput = document.getElementById("product");
    const dropdown = document.getElementById("product-dropdown");

    productInput.addEventListener("input", () => {
        const value = productInput.value.trim();

        if (value.length === 0) {
            dropdown.style.display = "none";
            dropdown.innerHTML = "";
            return;
        }

        window.database.searchProducts(value, (err, products) => {
            if (err) {
                console.error("Search error:", err);
                return;
            }

            if (products.length === 0) {
                dropdown.style.display = "none";
                return;
            }

            if (Array.isArray(products)) {
                products.forEach(product => {
                    console.log(product);
                    const li = document.createElement("li");
                    li.innerHTML = `<span>${product.name} (${product.hs_no})</span>`;
                    li.addEventListener("click", () => {
                        productInput.value = product.name;
                        productInput.dataset.id = product.id;
                        dropdown.innerHTML = "";
                        dropdown.style.display = "none";
                    });
                    dropdown.appendChild(li);
                });

                dropdown.style.display = "block";
            }
        });
    });

    const customerInput = document.getElementById("customer_phonenumber");
    const customerDropdown = document.getElementById("customer_dropdown");
    
    customerInput.addEventListener("input", () => {
        const value = customerInput.value.trim();
        
        if (value.length === 0) {
            customerDropdown.style.display = "none";
            customerDropdown.innerHTML = "";
            return;
        }

        window.database.searchCustomer(value, (err, customers) => {
            if (err) {
                console.error("Search error:", err);
                return;
            }

            if (customers.length === 0) {
                customerDropdown.style.display = "none";
                return;
            }

            if (Array.isArray(customers)) {
                customers.forEach(customer => {
                    console.log(customer);
                    const li = document.createElement("li");
                    li.innerHTML = `<span>${customer.name} (${customer.phonenumber})</span>`;
                    li.addEventListener("click", () => {
                        customerInput.value = customer.name;
                        customerInput.dataset.id = customer.id;
                        customerDropdown.innerHTML = "";
                        customerDropdown.style.display = "none";
                    });
                    customerDropdown.appendChild(li);
                });

                customerDropdown.style.display = "block";
            }
        });
    });

    const saveInvoice = document.getElementById("save_invoice");
    saveInvoice.addEventListener("click", () => {
        let invoiceId = document.getElementById("invoice_id").value;
        let invoiceDate = document.getElementById("invoice_date").value;

        let msisdnTag = document.getElementById("customer_phonenumber");
        let customerPhonenumber = msisdnTag.value;
        let customerId = msisdnTag ? msisdnTag.dataset.id : null;

        let name = document.getElementById("customer_name").value;

        let productTag = document.getElementById("product");
        let productId = productTag ? productTag.dataset.id : null;

        let quantity = document.getElementById("qty_value").value;

        if (customerId == null && (!customerPhonenumber || customerPhonenumber.trim() === "")) {
            msisdnTag.classList.add("col-required");
            document.getElementById("customer_phonenumber_err").innerHTML = "Please fill mandatory fields";
            return;
        }

        if (productId == null || productId.trim() === "") {
            productTag.classList.add("col-required");
            document.getElementById("product_err").innerHTML = "Please fill mandatory fields";
            return;
        }

        if (quantity == null || !quantity > 0) {
            alert("Please assign quantity above zero");
            return;
        }

        if (customerId == null && (customerPhonenumber != null)) {
            resolveCustomer(customerPhonenumber, customerName);
        }
    });

    assignInputValue();

});

function createCustomer(phone, name, callback) {

    window.database.insertCustomer(
        { name, phone },
        (err, newCustomerId) => {
            if (err) return callback(err);
            callback(null, newCustomerId);
        }
    );
}

function assignInputValue() {
    const invoiceId = generate6DigitId();
    document.getElementById("invoice_id").value = invoiceId;
    const today = new Date().toISOString().split("T")[0];
    document.getElementById("invoice_date").value = today;
}

function generate6DigitId() {
  return Date.now().toString().slice(-6);
}
