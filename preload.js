// preload.js
const { contextBridge } = require("electron");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const { callbackify } = require("util");

const dbPath = path.join(__dirname, "data.db");
const db = new sqlite3.Database(dbPath);

db.run(`
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE,
        password TEXT,
        role TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`);

db.run(`
    CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        measurement TEXT,
        stock INTEGER,
        hs_no TEXT UNIQUE,
        price REAL,
        sgst REAL,
        cgst REAL,
        disc REAL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`);

db.run(`
    CREATE TABLE IF NOT EXISTS orders (
        invoice_id TEXT PRIMARY KEY UNIQUE,
        product INTEGER NOT NULL,
        quantity INTEGER NOT NULL,
        total_amount REAL NOT NULL,
        paid_amount REAL NOT NULL,
        disc REAL,
        status TEXT NOT NULL,
        customer INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`);

db.run(`
    CREATE TABLE IF NOT EXISTS customer (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        phonenumber TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`);

contextBridge.exposeInMainWorld("database", {
    addUser: (username, password, role, callback) => {
        db.run(
            `INSERT INTO users (username, password, role) VALUES (?, ?, ?)`,
            [username, password, role],
            function (err) {
                callback(err, this?.lastID);
            }
        );
    },

    checkUsernameExists: (username, callback) => {
        db.get(`SELECT * FROM users WHERE username = ?`, [username], (err, row) => {
            if (err) callback(err, null);
            else callback(null, !!row); // returns true if user found
        });
    },

    checkUsernameAndPassword: (username, password, callback) => {
        db.get(
            `SELECT id, username, role FROM users WHERE username = ? AND password = ?`,
            [username, password],
            (err, row) => {
                if (err) {
                    callback(err, null);
                } else if (row) {
                    callback(null, { success: true, user: row });
                } else {
                    callback(null, { success: false });
                }
            }
        );
    },      

    getAllUsers: (page, limit, callback) => {
        const user_offset = (page - 1) * limit;

        db.all(
            `SELECT * FROM users ORDER BY id DESC LIMIT ? OFFSET ?`,
            [limit, user_offset],
            (err, rows) => {
                callback(err, rows);
            }
        );
    },

    getUserCount: (callback) => {
        db.get(`SELECT COUNT(*) as count FROM users`, (err, row) => {
            if (err) callback(err, null);
            else callback(null, row.count);
        });
    },

    updateUser: (user, callback) => {
        db.run(
            `
            UPDATE users SET
                username = ?,
                password = ?,
                role = ?
            WHERE id = ?
            `,
            [
                user.username,
                user.password,
                user.role,
                user.id 
            ],
            function (err) {
                callback(err);
            }
        );
    },
    
    deleteUser: (userId, callback) => {
        db.run(
            `DELETE FROM users WHERE id = ?`,
            [userId],
            function (err) {
                callback(err);
            }
        );
    },

    // Product

    addProduct: (product, callback) => {
        db.run(
            `INSERT INTO products (name, measurement, stock, hs_no, price, disc, cgst, sgst)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                product.name,
                product.measurement,
                product.stock,
                product.hs_no,
                product.price,
                product.discount,
                product.cgst,
                product.sgst
            ],
            function (err) {
                callback(err, this?.lastID);
            }
        );
    },

    getProductCount: (callback) => {
        db.get(`SELECT COUNT(*) as count FROM products`, (err, row) => {
            if (err) callback(err, null);
            else callback(null, row.count);
        });
    },

    getAllProduct: (page, limit, callback) => {
        // db.all(`SELECT * FROM products`, [], (err, rows) => {
        //     if (err) callback(err, null);
        //     else callback(null, rows);
        // });
        const offset = (page - 1) * limit;

        db.all(
            `SELECT * FROM products ORDER BY id DESC LIMIT ? OFFSET ?`,
            [limit, offset],
            (err, rows) => {
                callback(err, rows);
            }
        );
    },

    getProductUniqueNameExists: (hs_no, callback) => {
        db.get(`SELECT * FROM products WHERE hs_no = ?`, [hs_no], (err, row) => {
            if (err) callback(err, null);
            else callback(null, !!row); // returns true if user found
        });
    },

    updateProduct: (product, callback) => {
        db.run(
            `
            UPDATE products SET
                name = ?,
                measurement = ?,                
                stock = ?,
                price = ?,
                cgst = ?,
                sgst = ?
            WHERE id = ?
            `,
            [
                product.name,
                product.measurement,
                product.stock,
                product.price,
                product.cgst,
                product.sgst,
                product.id 
            ],
            function (err) {
                callback(err);
            }
        );
    },
    
    deleteProduct: (productId, callback) => {
        db.run(
            `DELETE FROM products WHERE id = ?`,
            [productId],
            function (err) {
                callback(err);
            }
        );
    },

    searchProducts: (query, callback) => {
        db.all(
            `SELECT name, hs_no, id FROM products WHERE name LIKE ? OR hs_no LIKE ? LIMIT 10`,
            [`%${query}%`, `%${query}%`],
            (err, rows) => {
                if (err) return callback(err, null);
                callback(null, rows); // rows will be an array
            }
        );
    },
    
    getSingleProduct: (productId, callback) => {
        db.get(
            `SELECT * FROM products WHERE id = ?`, 
            [productId], 
            (err, row) => {
                if (err) {
                    return callback(err, null);
                }
                callback(null, row);
            }
        );
    },


    // orders
    addOrders: (order, callback) => {
        db.run(
            `INSERT INTO orders (invoice_id, )
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                product.name,
                product.measurement,
                product.stock,
                product.hs_no,
                product.price,
                product.discount,
                product.cgst,
                product.sgst
            ],
            function (err) {
                callback(err, this?.lastID);
            }
        );
    },

    // add customer
    addCustomer: (customer, callback) => {
        db.run(
            `INSERT INTO customer (name, phonenumber) 
            VALUES (?, ?)`,
            [
                customer.name,
                customer.phonenumber
            ],
            function (err) {
                callback(err, this?.lastID);
            }
        );
    },

    getCustomerByPhoneNumber: (phonenumber, callback) => {
        db.get(
            `SELECT * FROM customer WHERE phonenumber = ?`, [phonenumber],
            (err, row) => {
                if (err) {
                    return callback(err, null);
                }
                callback(null, row);
            }
        );
    },

    searchCustomer: (query, callback) => {
        db.all(
            `SELECT id, name, phonenumber FROM customer WHERE phonenumber LIKE ? LIMIT 10`,
            [`%${query}%`],
            (err, rows) => {
                if (err) return callback(err, null);
                callback(null, rows); // rows will be an array
            }
        );
    }
    
});
