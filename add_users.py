#!/usr/bin/env python3
"""Add the 4 admin + 4 test user accounts to the OralCareAI database."""

import sqlite3, os, bcrypt
from datetime import datetime

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'oralcare.db')

ACCOUNTS = [
    # ── Admin 1 ──
    {'name': 'Sameeya Banu',    'email': 'sameeyabanu986@gmail.com',       'password': 'Sameeya20.@',    'role': 'admin'},
    {'name': 'Test Sameeya',    'email': 'testsameeyabanu986@gmail.com',    'password': 'test@sammu',     'role': 'user'},

    # ── Admin 2 ──
    {'name': 'Shruthi Hegade',  'email': 'shruthihegade94@gmail.com',      'password': 'shruthi@123',    'role': 'admin'},
    {'name': 'Test Shruthi',    'email': 'testshruthihegade94@gmail.com',   'password': 'test@shruthi',   'role': 'user'},

    # ── Admin 3 ──
    {'name': 'Shabath Mishriya','email': 'shabathmishriya413@gmail.com',    'password': 'Shabbu@123',     'role': 'admin'},
    {'name': 'Test Shabath',    'email': 'testshabathmishriya413@gmail.com', 'password': 'test@shabbu',   'role': 'user'},

    # ── Admin 4 ──
    {'name': 'Soniya',          'email': 'soniyaokkaliga@gmail.com',       'password': 'metomyself@04',  'role': 'admin'},
    {'name': 'Test Soniya',     'email': 'testsoniyaokkaliga@gmail.com',   'password': 'test@soniya',    'role': 'user'},
]

def hash_pw(pw):
    return bcrypt.hashpw(pw.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def main():
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    now = datetime.utcnow().isoformat()

    print('Adding accounts to database...\n')

    for acct in ACCOUNTS:
        hashed = hash_pw(acct['password'])
        try:
            cur.execute(
                "INSERT INTO users (name, email, hashed_password, role, created_at) VALUES (?, ?, ?, ?, ?)",
                (acct['name'], acct['email'].lower(), hashed, acct['role'], now)
            )
            icon = '🛡️' if acct['role'] == 'admin' else '👤'
            print(f"  {icon}  {acct['role'].upper():5s}  {acct['email']}  /  {acct['password']}")
        except sqlite3.IntegrityError:
            # Update password if user already exists
            cur.execute(
                "UPDATE users SET hashed_password = ?, role = ?, name = ? WHERE email = ?",
                (hashed, acct['role'], acct['name'], acct['email'].lower())
            )
            print(f"  🔄  Updated  {acct['email']}  →  role={acct['role']}")

    conn.commit()

    # Summary
    total = cur.execute("SELECT COUNT(*) FROM users").fetchone()[0]
    admins = cur.execute("SELECT COUNT(*) FROM users WHERE role='admin'").fetchone()[0]
    users = cur.execute("SELECT COUNT(*) FROM users WHERE role='user'").fetchone()[0]

    print(f'\n📊 Database totals:  {total} accounts  ({admins} admins, {users} users)')
    print(f'   DB: {DB_PATH}')

    conn.close()
    print('\n✅ Done!')

if __name__ == '__main__':
    main()
