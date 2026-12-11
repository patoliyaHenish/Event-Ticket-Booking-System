-- Insert 'admin' role if it doesn't exist
INSERT INTO roles (roleName)
SELECT 'admin' FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM roles WHERE roleName = 'admin');

-- Insert the admin user (linking to the 'admin' role)
INSERT INTO users (name, email, password, isVerified, roleId)
SELECT 'Admin User', 'gullyquiz4@gmail.com', '$2b$10$vQLVxjCjONPk/B4dOv7UAO5ms7/rDJteYrdkLgmwAFVLkSUVmetVW', TRUE, (SELECT id FROM roles WHERE roleName = 'admin')
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'gullyquiz4@gmail.com');
