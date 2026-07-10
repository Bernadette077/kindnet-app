# KindNet Cyberbullying Detection System - Developer Handoff

This repository contains web-based malay cyberbullying detection system for FYP deployment. The application has a FastAPI backend, a Next.js frontend, and a PostgreSQL database.

## Project Structure
This project is organized into a frontend (Next.js) and a backend (FastAPI) architecture

kindnet-app/
├── kindnet-backend/         # FastAPI backend
│   ├── venv/                # Python virtual environment
│   └── main.py              # API entry point & model initialization
├── src/                     # Next.js frontend source code
│   ├── app/                 # App Router (pages & layouts)
│   ├── components/ui/       # Shared UI components (LandingPage, SocialApp)
│   └── utils/supabase/      # Supabase client configurations
├── .env                     # Environment variables (secrets)
├── .gitignore               # Files to ignore (e.g., .env, node_modules)
├── next.config.ts           # Next.js configuration
├── package.json             # Frontend dependencies & scripts
└── README.md                # Project documentation

## Server Requirements
Install the following on a windows Server:

- Python 3.10 or newer
- Node.js 18 or newer

Python setup:

python -m venv venv
.\venv\Scripts\activate
uvicorn main:app --reload

Frontend setup:

cd kindnet-app
npm install 
npm run dev

## Backend Configuration

Copy '.env.example' to '.env' in the project root and update the values for the project server

# Database Configuration
SUPABASE_URL=https://sithgiijjjuikjeayzjbc.supabase.co
SUPABASE_ANON_KEY=your_anon_key_here

For Supabase Anon Key, can retrieve it from the Supabase Settings > API > Anon Key

## Running the Application (Frontend)

Open Command Prompt
Please navigate to D: Bernadette Lee Pei Chen/kindnet-app before starting

cd kindnet-app
npm run dev

User log in:
1.
email: burney@gmail.com
password: 1234567

2.
daniel@gmail.com
password: 1234567

Alternatively create a new user by registration. Emails used can be fake. Email verification has been disable for easier use.

Note: Those 16 and younger cannot register for an account

Admin log in:
1. 
admin@gmail.com
password: 1234567

## Running the Backend

Open a second Command Prompt:

cd kindnet-backend
venv\Scripts\activate
uvicorn main:app --reload

## To close app
1. Close tab
2. Navigate to frontend CMD and press CTRL + C once.
3. Navigate to backend CMD and press CTRL + C twice.