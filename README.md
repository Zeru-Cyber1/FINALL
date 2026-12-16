# Interconnect Portal

PHP + MySQL agricultural supply-chain portal.

## Project structure
- `index.php`: application entry point (kept at repository root for compatibility).
- `Frontend/`: JavaScript and CSS assets.
- `Backend/api/`: PHP API endpoints and server-side helpers.
- `Backend/uploads/`: runtime uploaded media (not committed).
- `Backend/logs/`: runtime logs (not committed).
- `Database/`: SQL schema and migration scripts.

## Local XAMPP setup
1. Place this folder at `C:\xampp\htdocs\Interconnect`.
2. Import `Database/interconnect.sql` in phpMyAdmin and apply any required update scripts in order.
3. Copy `Backend/api/config.local.example.php` to `Backend/api/config.local.php` and fill in your own credentials.
4. Create the database/user configured in `Backend/api/defaults.php` or `config.local.php`.
5. Start Apache and MySQL, then open `http://localhost/Interconnect/`.

## Important
- Do not commit `config.local.php`, logs, or real user uploads.
- The root `.htaccess` preserves the existing `/api/...` and `/uploads/...` URLs by routing them to the new folders. Apache `mod_rewrite` must be enabled and `.htaccess` overrides allowed.
- `index.php` remains at the root intentionally to avoid breaking the app entry URL.
