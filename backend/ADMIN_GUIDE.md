# Admin User Management Guide

## 🔐 How to Create/Manage Admin Accounts

### Option 1: Create a Brand New Admin User (Easiest)

Run this command in the backend directory:

```bash
python create_admin.py
```

It will ask you for:
- Username
- Email
- Password

The script will create a new user with admin privileges.

---

### Option 2: Promote an Existing User to Admin

First, list all users to find the email:

```bash
python list_users.py
```

Then promote a user by email:

```bash
python make_admin.py user@example.com
```

Replace `user@example.com` with the actual email address.

---

### Option 3: Manual Database Update (Advanced)

If you have direct database access, run this SQL:

```sql
-- Make a specific user admin by email
UPDATE users SET is_admin = 1 WHERE email = 'user@example.com';

-- Or by user ID
UPDATE users SET is_admin = 1 WHERE id = 1;
```

---

## 📋 Useful Commands

### List All Users
```bash
python list_users.py
```

### Make User Admin
```bash
python make_admin.py email@example.com
```

### Create New Admin
```bash
python create_admin.py
```

---

## 🎯 How to Login as Admin

1. **Create or promote a user to admin** (using one of the methods above)
2. **Go to the website** and click "Login"
3. **Enter the admin credentials**:
   - Email: (the admin email)
   - Password: (the admin password)
4. **After login**, you'll see a red "Admin Panel" link in the navbar
5. **Click "Admin Panel"** to access the admin dashboard

---

## ✅ Admin Features

Once logged in as admin, you can:

- ✅ **Add new products** to the catalog
- ✅ **Delete products** from the catalog
- ✅ **View all products** with images and details
- ✅ **View all orders** from all users
- ✅ **Delete orders** if needed
- ✅ **See tracking numbers** for orders

---

## 🔧 Troubleshooting

### "Admin Panel" link not showing?
- Make sure `is_admin = 1` in the database for your user
- Try logging out and logging back in
- Check browser console for errors

### Scripts not working?
- Make sure you're in the `backend` directory
- Ensure the database is running
- Check `.env` file has correct database credentials

### Database connection failed?
- Verify MySQL is running
- Check `.env` file settings:
  - `DB_HOST`
  - `DB_USER`
  - `DB_PASSWORD`
  - `DB_NAME`

---

## 🚀 Quick Start Example

```bash
# Navigate to backend directory
cd backend

# Create a new admin user
python create_admin.py

# Follow the prompts:
# Username: admin
# Email: admin@nexus.com
# Password: admin123

# Now login to the website with:
# Email: admin@nexus.com
# Password: admin123
```

That's it! You now have admin access! 🎉
