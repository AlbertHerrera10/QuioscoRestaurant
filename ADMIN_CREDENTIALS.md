# Admin Credentials

## Default Admin Account

The database seed script creates an initial admin user with the following credentials:

- **Username:** `admin`
- **Password:** `admin123`

## First Login

1. Navigate to `/admin/login`
2. Enter the default credentials above
3. **⚠️ IMPORTANT:** Change the password immediately after first login for security

## Security Notes

- The default password is intentionally simple for initial setup
- Never use default credentials in production environments
- Always change the default password before deploying to production
- Passwords are securely hashed using bcrypt before storage
- Sessions are stored in encrypted HTTP-only cookies with 24-hour expiration

## Running the Seed Script

To seed the database with the initial admin user:

```bash
npx prisma db seed
```

Or if using tsx directly:

```bash
npx tsx prisma/seed.ts
```

The seed script will:
- Create categories and products
- Create the initial admin user (if it doesn't already exist)
- Display the default credentials in the console
