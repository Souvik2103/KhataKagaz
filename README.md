Markdown
# 📒 KhataKagaz

**KhataKagaz** is a cross-platform personal and family wealth management application built with **React**, **Tailwind CSS v4**, **Supabase**, and **Capacitor** for Android. Designed with a deep-navy, Fold-inspired interface and an interactive Dynamic Island, it brings together portfolio tracking, bank balances, goal planning, family access, and an encrypted vault in one place.

---

## ✨ Key Features

* **📊 Unified Wealth Dashboard:** Track total net worth, overall P&L, and real-time breakdowns across **Mutual Funds, Stocks, ETFs, Gold, Bank Accounts, FDs, and Insurance**.
* **🏝️ Interactive Dynamic Island:** Sticky top pill displaying live net worth that triggers an instant Supabase data sync on tap.
* **🔐 4-Digit Numeric PIN Auth & Onboarding Slider:** Streamlined login and signup flow with an auto-advancing feature slider and custom 4-digit PIN authentication.
* **👨‍👩‍👧‍👦 Multi-Member Family Access:** Add family members from the Profile modal using their email and a 4-digit PIN, backed by a PostgreSQL trigger that auto-confirms registered family accounts while keeping email verification active for the primary account.
* **🛡️ Encrypted Family Vault & Emergency Recovery:** Store sensitive financial credentials with client-side encryption, paired with nominee notes and an emergency Vault PIN backup for family continuity.
* **🎯 Goal Planning:** Set custom financial targets with icons, saved progress tracking, and instant updates.
* **📱 Web & Native Android:** Runs as a responsive web app and compiles into a native Android APK via Capacitor.

---

## 🛠️ Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React, Vite, Tailwind CSS v4, Lucide React |
| **Backend & Database** | Supabase (PostgreSQL, Auth, Row Level Security, SQL Triggers) |
| **Mobile Wrapper** | Capacitor (Android APK) |
| **Deployment** | Vercel (Web) / Android Studio (Mobile) |

---

## 📂 Project Structure

```text
khatakagaz/
├── android/                  # Capacitor native Android project
├── public/                   # Static assets & app icons
├── src/
│   ├── components/
│   │   ├── AccountTab.jsx    # Account settings & theme controls
│   │   ├── AuthScreen.jsx    # Onboarding slider & 4-digit PIN auth
│   │   ├── DynamicIsland.jsx # Interactive live net worth & sync pill
│   │   ├── HomeTab.jsx       # Fold-style dashboard, banks & goals
│   │   ├── PortfolioTab.jsx  # Mutual funds, stocks, ETFs, gold & banks CRUD
│   │   ├── ProfileModal.jsx  # Profile editor, avatar upload & family manager
│   │   └── VaultTab.jsx      # Encrypted credential vault
│   ├── lib/
│   │   ├── crypto.js         # Encryption helpers for Vault
│   │   ├── exportData.js     # Data export utilities
│   │   └── supabase.js       # Supabase client & INR currency formatter
│   ├── App.jsx               # Main router, state & navigation shell
│   └── index.css             # Tailwind v4 & Dynamic Island animations
├── capacitor.config.json     # Capacitor Android configuration
└── package.json
🚀 Getting Started
1. Clone & Install
Bash
git clone [https://github.com/Souvik2103/KhataKagaz.git](https://github.com/Souvik2103/KhataKagaz.git)
cd KhataKagaz
npm install
2. Environment Variables
Create a .env file in the root directory:

Code snippet
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
3. Database Setup
In your Supabase SQL Editor, create the tables (mutual_funds, assets, bank_accounts, goals, vault, profiles, family_members) with Row Level Security (RLS) enabled, and add the trg_auto_confirm_family trigger on auth.users for family member onboarding.

4. Run Locally
Bash
npm run dev
5. Build Android APK
Bash
npm run build
npx cap sync
npx cap open android
👤 Author
Souvik Das

GitHub: @Souvik2103

LinkedIn: souvik-das-112727254
