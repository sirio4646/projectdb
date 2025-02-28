const pool = require('.config/db');
const bcrypt = require('bcrypt');

async function main() {
    let connection;
    try {
        connection = await mysql.createConnection({
            host: 'db',
            user: 'root',
            password: '123456',
            database: 'projectdb'
        });

        console.log('Connected to MySQL Database!');

        // Insert a new User
        const createUser = async (req, res) => {
        const { name, email, password } = req.body;
            try {
                const hashedPassword = await bcrypt.hash(password, 10);
                const [result] = await pool.execute(
                'INSERT INTO Users (name, email, password) VALUES (?, ?, ?)',
                [name, email, hashedPassword]
            );
                res.status(200).json({
                status: 'ok',
                message: `User with id ${result.insertId} created successfully`,
            });
            } catch (err) {
                res.status(500).json({
                status: 'error',
                message: 'Error creating user',
                error: err.message,
            });
        }
        };

        // Get all Users
        const getUsers = async (req, res) => {
            try {
                const [users] = await connection.execute('SELECT * FROM Users');
                res.status(200).json(users);
            } catch (err) {
                res.status(500).json({ message: "Error retrieving Users", error: err.message });
            }
        };

        // Get a User by ID
        const getUser = async (req, res) => {
            const id = Number(req.params.id);
            try {
                const [users] = await connection.execute('SELECT * FROM Users WHERE User_id = ?', [id]);
                if (users.length === 0) {
                    return res.status(404).json({ message: "User not found" });
                }
                res.status(200).json(users[0]);
            } catch (err) {
                res.status(500).json({ message: "Error retrieving user", error: err.message });
            }
        };

        // Delete a User
        const deleteUser = async (req, res) => {
            const id = Number(req.params.id);
            try {
                const [result] = await connection.execute('DELETE FROM Users WHERE User_id = ?', [id]);
                if (result.affectedRows === 0) {
                    return res.status(404).json({ message: "User not found" });
                }
                res.status(200).json({ status: "ok", message: `User with id ${id} deleted successfully` });
            } catch (err) {
                console.error("Delete user error:", err);
                res.status(500).json({ status: "error", message: "Error deleting user", error: err.message });
            }
        };

        // Update a User
        const updateUser = async (req, res) => {
            const { id } = req.params;
            const { name, email, password } = req.body;
            const data = {};

            if (name) data.name = name;
            if (email) data.email = email;
            if (password) data.password = password;

            if (Object.keys(data).length === 0) {
                return res.status(400).json({
                    status: "error",
                    message: "Update data cannot be empty"
                });
            }

            try {
                let query = 'UPDATE Users SET ';
                const values = [];
                for (const key in data) {
                    query += `${key} = ?, `;
                    values.push(data[key]);
                }
                query = query.slice(0, -2);
                query += ' WHERE User_id = ?';
                values.push(Number(id));

                const [result] = await connection.execute(query, values);
                if (result.affectedRows === 0) {
                    return res.status(404).json({
                        status: "error",
                        message: `User with id ${id} not found`
                    });
                }
                res.status(200).json({
                    status: "ok",
                    message: `User with id ${id} updated successfully`,
                    user: { id: Number(id), ...data }
                });
            } catch (err) {
                if (err.code === "ER_DUP_ENTRY") {
                    return res.status(400).json({
                        status: "error",
                        message: "Email already exists"
                    });
                } else {
                    return res.status(500).json({
                        status: "error",
                        message: "Error updating user",
                        error: err.message
                    });
                }
            }
        };

        module.exports = { createUser, getUsers, getUser, deleteUser, updateUser };

    } catch (err) {
        console.error('Error:', err);
    } finally {
        if (connection) {
            connection.end();
        }
    }
}

main();