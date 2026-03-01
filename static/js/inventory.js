
function renderProductPaginationControls(currentPage, limit) {
    window.database.getProductCount((err, totalCount) => {
        if (err) {
            console.error("Failed to fetch product count:", err);
            return;
        }

        const totalPages = Math.ceil(totalCount / limit);
        const container = document.getElementById("product-pagination");
        container.innerHTML = "";

        const maxVisible = 4;
        let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
        let end = start + maxVisible - 1;

        if (end > totalPages) {
            end = totalPages;
            start = Math.max(1, end - maxVisible + 1);
        }

        // Prev button
        if (currentPage > 1) {
            const prevBtn = document.createElement("button");
            prevBtn.textContent = "Prev";
            prevBtn.addEventListener("click", () => loadPaginatedProducts(currentPage - 1, limit));
            container.appendChild(prevBtn);
        }

        // Number buttons
        for (let i = start; i <= end; i++) {
            const btn = document.createElement("button");
            btn.textContent = i;
            if (i === currentPage) btn.classList.add("active-page");
            btn.addEventListener("click", () => loadPaginatedProducts(i, limit));
            container.appendChild(btn);
        }

        // Next button
        if (currentPage < totalPages) {
            const nextBtn = document.createElement("button");
            nextBtn.textContent = "Next";
            nextBtn.addEventListener("click", () => loadPaginatedProducts(currentPage + 1, limit));
            container.appendChild(nextBtn);
        }
    });
}

function renderUserPaginationControls(currentPage, limit) {
    window.database.getUserCount((err, totalCount) => {
        if (err) {
            console.error("Failed to fetch product count:", err);
            return;
        }

        const totalPages = Math.ceil(totalCount / limit);
        const container = document.getElementById("user-pagination");
        container.innerHTML = "";

        const maxVisible = 4;
        let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
        let end = start + maxVisible - 1;

        if (end > totalPages) {
            end = totalPages;
            start = Math.max(1, end - maxVisible + 1);
        }

        // Prev button
        if (currentPage > 1) {
            const prevBtn = document.createElement("button");
            prevBtn.textContent = "Prev";
            prevBtn.addEventListener("click", () => loadPaginatedUsers(currentPage - 1, limit));
            container.appendChild(prevBtn);
        }

        // Number buttons
        for (let i = start; i <= end; i++) {
            const btn = document.createElement("button");
            btn.textContent = i;
            if (i === currentPage) btn.classList.add("active-page");
            btn.addEventListener("click", () => loadPaginatedUsers(i, limit));
            container.appendChild(btn);
        }

        // Next button
        if (currentPage < totalPages) {
            const nextBtn = document.createElement("button");
            nextBtn.textContent = "Next";
            nextBtn.addEventListener("click", () => loadPaginatedUsers(currentPage + 1, limit));
            container.appendChild(nextBtn);
        }
    });
}

function loadPaginatedProducts(page = 1, limit = 5) {
    window.database.getAllProduct(page, limit, (err, productList) => {
        const tbody = document.querySelector("#product_tbody");

        if (err || !productList) {
            tbody.innerHTML = `<tr><td colspan="10">Failed to load products</td></tr>`;
            return;
        }

        tbody.innerHTML = "";

        if (productList.length === 0) {
            tbody.innerHTML = `<tr><td colspan="10">No products found</td></tr>`;
            return;
        }

        productList.forEach((item) => {
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>
                    <i class="fas fa-chevron-right edit-toggle" style="cursor: pointer;" data-id="${item.id}"></i>
                </td>
                <td>${item.name}</td>
                <td>${item.measurement || "Nil"}</td>
                <td>${item.stock}</td>
                <td>Rs.${item.price}</td>
                <td>${item.hs_no}</td>
                <td>${item.cgst}%</td>
                <td>${item.sgst}%</td>
                <td>${item.disc}%</td>
                <td>${item.created_at || "—"}</td>
                <td>
                    <i class="fas fa-trash deleteproduct" style="cursor: pointer; color: red;" data-id="${item.id}"></i>
                </td>
            `;
            tbody.appendChild(row);
        });

        const productDelete = document.querySelectorAll(".deleteproduct");
        productDelete.forEach(val => {
            val.addEventListener("click", (e) => {
                const productId = e.target.dataset.id;
                if (confirm(`Are you want to Delete product ID ${productId}?`)) {
                    window.database.deleteProduct(productId, (err) => {
                        if (err) return alert("Delete failed: " + err.message);
                        alert("Deleted!");
                        loadPaginatedProducts(page, limit);
                    });
                }
            });
        });

        // Call pagination render
        renderProductPaginationControls(page, limit);
    });
}

function loadPaginatedUsers(page = 1, limit = 5) {
    window.database.getAllUsers(page, limit, (err, userList) => {
        const tbody = document.querySelector("#user-tbody");

        console.log(userList);

        if (err || !userList) {
            tbody.innerHTML = `<tr><td colspan="10">Failed to load users</td></tr>`;
            return;
        }

        tbody.innerHTML = "";

        if (userList.length === 0) {
            tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; font-weight: lighter;">No Data to display</td></tr>`;
            return;
        }

        userList.forEach((item) => {
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>
                     <i class="fas fa-chevron-right edit-toggle" style="cursor: pointer;" data-id="${item.id}"></i>
                 </td>
                 <td>${item.username}</td>
                 <td>${item.password}</td>
                 <td>${item.role}</td>
                 <td>${item.created_at || "—"}</td>
                 <td>
                     <i class="fas fa-trash deleteuser" style="cursor: pointer; color: red;" data-id="${item.id}"></i>
                 </td>`;
            tbody.appendChild(row);
        });

        const userDelete = document.querySelectorAll(".deleteuser");
        userDelete.forEach(val => {
            val.addEventListener("click", (e) => {
                const userId = e.target.dataset.id;
                if (confirm(`Are you want to Delete user ID ${userId}?`)) {
                    window.database.deleteUser(userId, (err) => {
                        if (err) return alert("Deleting process failed: " + err.message);
                        alert("User Deleted");
                        loadPaginatedUsers(page, limit);
                    });
                }
            });
        });

        renderUserPaginationControls(page, limit);
    });
}


document.addEventListener("DOMContentLoaded", () => {

    let userInfo = JSON.parse(localStorage.getItem("user_info")) || null;

    if(userInfo) {
        if(userInfo.role != "admin") {
            alert("You don't have permission to access this page");
            location.href = "home.html";
        }
    } else {
        location.href = "login.html";
    }

    const formbar = document.querySelectorAll('.formbar');

    Array.from(formbar).forEach(function(ele) {
        ele.addEventListener("click", (event) => {
            formbar.forEach(item => {
                item.classList.remove('active');
                
                let formElement = document.getElementsByClassName(item.id + "form")[0];
                if (formElement && formElement.classList.contains("active")) {
                    formElement.classList.remove("active");
                }
            });
    
            event.target.classList.add("active");
    
            let activeFormname = event.target.id + "form";
            let form = document.getElementsByClassName(activeFormname)[0];
    
            if (form && !form.classList.contains("active")) {
                form.classList.add("active");
            }
        });
    });

    const userSaveBtn = document.querySelector('.userform button');
    const userFormInputs = document.querySelectorAll('.userform input, .userform select');

    userSaveBtn.addEventListener('click', () => {
        const username = document.querySelector('input[name="username"]').value.trim();
        const password = document.querySelector('input[name="password"]').value.trim();
        const role = document.querySelector('#role').value;

        if(username =="" || password == "" || role == "") {
            alert("Please fill all fields before click save");
            return;
        }
    
        // Basic password validation
        if (password.length < 6 || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
            alert("Password must be at least 6 characters with a number and a capital letter.");
            return;
        }
    
        // Check if username already exists
        window.database.checkUsernameExists(username, (err, exists) => {
            if (err) {
                alert("DB error: " + err.message);
                return;
            }
    
            if (exists) {
                alert("Username already exists. Choose a different one.");
                return;
            }
    
            window.database.addUser(username, password, role, (err, lastID) => {
                if (err) return alert("Failed to add user: " + err.message);
                alert("User added successfully! ID: " + lastID);
    
                userFormInputs.forEach(input => input.value = "");
                location.reload();
            });
        });
    });

    loadPaginatedUsers(1, 5);

    loadPaginatedProducts(1, 5);

    window.database.getUserCount((err, count) => {
        if (err) {
            console.error("Failed to fetch user count:", err);
            return;
        }
        document.getElementById("user_count").textContent = count;
    });

    window.database.getProductCount((err, count) => {
        if (err) {
            console.error("Failed to Fetch data:", err);
            return;
        }
        document.getElementById("product_count").textContent = count;
    })

    const productSaveBtn = document.querySelector('.productform button');
    const productFormInputs = document.querySelectorAll('.productform input, .productform select');

    productSaveBtn.addEventListener('click', () => {
        const name = document.querySelector('#product_name').value.trim();
        const measurement = document.querySelector('#measurement').value;
        const stock = parseInt(document.querySelector("#stock").value);
        const hs_no = document.querySelector("#hs_no").value.trim();
        const price = parseFloat(document.querySelector("#price").value);
        const discount = parseFloat(document.querySelector("#discount").value);
        const cgst = parseFloat(document.querySelector("#cgst").value);
        const sgst = parseFloat(document.querySelector("#sgst").value);

        console.log(name, measurement, stock, hs_no, price, discount, cgst, sgst);

        if (!name || !measurement || isNaN(stock) || isNaN(price) || isNaN(cgst) || isNaN(sgst) || !hs_no) {
            alert("Please fill all required fields before saving.");
            return;
        }

        const product = {
            name,
            measurement,
            stock,
            hs_no,
            price,
            discount,
            cgst,
            sgst,
        };


        window.database.getProductUniqueNameExists(hs_no, (err, exists) => {
            if (err) {
                alert("DB error: " + err.message);
                return;
            }
    
            if (exists) {
                alert("HsNo already exists. Create a different one.");
                return;
            }
    
            window.database.addProduct(product, (err, lastID) => {
                if (err) return alert("Failed to add product: " + err.message);
                alert("Product added successfully! ID: " + lastID);
    
                // Reset form
                productFormInputs.forEach(input => input.value = "");

                location.reload();
            });
        });
    });

    document.querySelector("#product_tbody").addEventListener("click", function (e) {
        if (!e.target.classList.contains("edit-toggle")) return;
    
        const icon = e.target;
        const tr = icon.closest("tr");
        const id = icon.dataset.id;
    
        const existingEditRow = document.querySelector(".edit-row");
        const allIcons = document.querySelectorAll(".edit-toggle");
    
        if (existingEditRow) {
            if (existingEditRow.previousElementSibling === tr) {
                existingEditRow.remove();
                icon.classList.remove("fa-chevron-down");
                icon.classList.add("fa-chevron-right");

                const cellsToReset = tr.querySelectorAll("td");
                for (let i = 0; i <= 9; i++) {
                    cellsToReset[i].style.borderBottom  = "1px solid #000";
                };
                return;
            } else {
                existingEditRow.remove();
            }
        }
    
        // Reset all icons
        allIcons.forEach(icn => {
            icn.classList.remove("fa-chevron-down");
            icn.classList.add("fa-chevron-right");
        });
    
        icon.classList.remove("fa-chevron-right");
        icon.classList.add("fa-chevron-down");
    
        // Extract data from current row...
        const cells = tr.querySelectorAll("td");
        const product_id = icon.dataset.id;
        const name = cells[1].textContent.trim();
        const measurement = cells[2].textContent.trim();
        const stock = cells[3].textContent.trim();
        const price = cells[4].textContent.trim();
        const cgst = cells[6].textContent.trim();
        const sgst = cells[7].textContent.trim();
    
        for (let i = 0; i <= 9; i++) {
            cells[i].style.border = "none";
        }
    
        // Create editable row...
        const editRow = document.createElement("tr");
        editRow.className = "edit-row";
        editRow.innerHTML = `
          <td colspan="10">
            <div class="edit-form">
              <div>
                <label>Name</label>
                <input type="text" value="${name}" placeholder="Name">
              </div>
              <div>
                <label>Measurement</label>
                <select>
                    <option value="" ${measurement === "" ? "selected" : ""}>Choose Measurement</option>
                    <option value="pcs" ${measurement === "pcs" ? "selected" : ""}>Pieces</option>
                    <option value="kg" ${measurement === "kg" ? "selected" : ""}>Kilogram</option>
                    <option value="g" ${measurement === "g" ? "selected" : ""}>Gram</option>
                    <option value="m" ${measurement === "m" ? "selected" : ""}>Meter</option>
                    <option value="cm" ${measurement === "cm" ? "selected" : ""}>Centimeter</option>
                    <option value="ft" ${measurement === "ft" ? "selected" : ""}>Feet</option>
                    <option value="sqft" ${measurement === "sqft" ? "selected" : ""}>Square Feet</option>
                    <option value="bundle" ${measurement === "bundle" ? "selected" : ""}>Bundle</option>
                    <option value="roll" ${measurement === "roll" ? "selected" : ""}>Roll</option>
                    <option value="bag" ${measurement === "bag" ? "selected" : ""}>Bag</option>
                </select>
              </div>
              <div>
                <label>Stock</label>
                <input type="number" value="${stock}" placeholder="Stock">
              </div>
              <div>
                <label>Price</label>
                <input type="number" value="${price.replace("Rs.", "")}" placeholder="Price">
              </div>
              <div>
                <label>CGST</label>
                <input type="number" value="${parseFloat(cgst)}" placeholder="CGST">
              </div>
              <div>
                <label>SGST</label>
                <input type="number" value="${parseFloat(sgst)}" placeholder="SGST">
              </div>
              <div>
                <button class="save-edit" data-id=${product_id}>Save</button>
              </div>
            </div>
          </td>
        `;
        tr.insertAdjacentElement("afterend", editRow);
    
        // Save handler...
        editRow.querySelector(".save-edit").addEventListener("click", (e) => {
            const inputs = editRow.querySelectorAll("input");
            const measurement = editRow.querySelector("select").value;
        
            const updated = {
                id: e.target.dataset.id,
                name: inputs[0].value,
                measurement: measurement,
                stock: parseInt(inputs[1].value),
                price: parseFloat(inputs[2].value),
                cgst: parseFloat(inputs[3].value),
                sgst: parseFloat(inputs[4].value),
            };
        
            window.database.updateProduct(updated, (err) => {
                if (err) return alert("Update failed: " + err.message);
                alert("Product updated!");
                location.reload();
            });
        });
        
    });
    
    document.querySelector("#user-tbody").addEventListener("click", function (e) {
        if (!e.target.classList.contains("edit-toggle")) return;
    
        const icon = e.target;
        const tr = icon.closest("tr");
        const id = icon.dataset.id;
    
        const existingEditRow = document.querySelector(".edit-row");
        const allIcons = document.querySelectorAll(".edit-toggle");
    
        if (existingEditRow) {
            // ✅ If the same row clicked again, just collapse and return
            if (existingEditRow.previousElementSibling === tr) {
                existingEditRow.remove();
                icon.classList.remove("fa-chevron-down");
                icon.classList.add("fa-chevron-right");

                const cellsToReset = tr.querySelectorAll("td");
                for (let i = 0; i <= 5; i++) {
                    cellsToReset[i].style.borderBottom  = "1px solid #000";
                };
                return;
            } else {
                existingEditRow.remove();
            }
        }
    
        // Reset all icons
        allIcons.forEach(icn => {
            icn.classList.remove("fa-chevron-down");
            icn.classList.add("fa-chevron-right");
        });
    
        icon.classList.remove("fa-chevron-right");
        icon.classList.add("fa-chevron-down");
    
        // Extract data from current row...
        const cells = tr.querySelectorAll("td");
        const user_id = icon.dataset.id;
        const username = cells[1].textContent.trim();
        const password = cells[2].textContent.trim();
        const role = cells[3].textContent.trim();
    
        for (let i = 0; i <= 5; i++) {
            cells[i].style.border = "none";
        }
    
        // Create editable row...
        const editRow = document.createElement("tr");
        editRow.className = "edit-row";
        editRow.innerHTML = `
          <td colspan="10">
            <div class="edit-form">
              <div>
                <label>Username</label>
                <input type="text" value="${username}" placeholder="Username">
              </div>
              <div class="passwordfield">
                <label>Password</label>
                <input type="password" value="${password}" placeholder="Password" id="userpassword">
                <i class="fas fa-eye" id="showpassword"></i>
              </div>
              <div>
                <label>Role</label>
                <select>
                    <option value="" ${role === "" ? "selected" : ""}>Choose Role</option>
                    <option value="admin" ${role === "admin" ? "selected" : ""}>Admin</option>
                    <option value="staff" ${role === "staff" ? "selected" : ""}>Staff</option>
                </select>
              </div>
              <div>
                <button class="usersave-edit" data-id=${user_id}>Save</button>
              </div>
            </div>
          </td>
        `;
        tr.insertAdjacentElement("afterend", editRow);
    
        // Save handler...
        editRow.querySelector(".usersave-edit").addEventListener("click", (e) => {
            const inputs = editRow.querySelectorAll("input");
            const role = editRow.querySelector("select").value;
            console.log(role);
        
            const updated = {
                id: e.target.dataset.id,
                username: inputs[0].value,
                password: inputs[1].value,
                role: role,
            };
        
            window.database.updateUser(updated, (err) => {
                if (err) return alert("Update failed: " + err.message);
                alert("User updated!");
                location.reload();
            });
        });

        document.getElementById("showpassword").addEventListener("click", (e) => {

            if(e.target.classList.contains("fa-eye")) {
                let pwdfield = document.getElementById("userpassword");
                pwdfield.type = "text";
                e.target.classList.remove("fa-eye");
                e.target.classList.add("fa-eye-slash");
            } else if (e.target.classList.contains("fa-eye-slash")) {
                let pwdfield = document.getElementById("userpassword");
                pwdfield.type = "password";
                e.target.classList.remove("fa-eye-slash");
                e.target.classList.add("fa-eye");
            }
    
        });
        
    });

    const logout = document.querySelector(".logout");
    logout.addEventListener("click", () => {
        localStorage.removeItem("user_info");
        location.reload();
    });

    const userSearch = document.querySelector("#search_user");

    userSearch.addEventListener("input", () => {
        const query = userSearch.value.trim();

        
    })

});