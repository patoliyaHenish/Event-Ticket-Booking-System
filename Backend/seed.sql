-- Insert the admin user if it doesn't exist
INSERT INTO users (name, email, password, role)
SELECT 'Admin User', 'gullyquiz4@gmail.com', '$2b$10$vQLVxjCjONPk/B4dOv7UAO5ms7/rDJteYrdkLgmwAFVLkSUVmetVW', 'admin'
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'gullyquiz4@gmail.com');
