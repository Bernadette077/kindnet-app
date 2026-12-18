# 🛡️ KindNet — Social Platform with Malay Cyberbullying Detection

> Final Year Project (FYP)
> A proactive social media web application designed to detect and reduce Malay-language cyberbullying through pre-posting NLP checks, behavioral analytics, and positive reinforcement.

## 📌 Project Overview

**KindNet** is a full-stack social media web application developed at **Universiti Sains Malaysia (USM)** to promote safer online communication among Malaysian youths (aged 13–24). Unlike platforms that rely solely on reactive takedowns after harm occurs, KindNet runs a **pre-posting check** on comments before they are published—returning a toxicity score, label, and cyberbullying category to notify users if harmful language is detected. Rather than strictly blocking comments, the app gives users the choice to revise their message or proceed with posting. It pairs this proactive intervention with personalized bullying analytics and gamified **Kindness Missions** to encourage prosocial digital habits.



## ✨ Key Features by Module

The application is organized into five core modules tailored for proactive safety and positive engagement:

### 👤 1. User Profile Management Module
- **Authentication:** Secure user registration, login, and logout.
- **Profile & Friends:** Manage personal identity (username, bio, profile picture) and friend connections.
- **Admin Moderation:** Dedicated interface for admins to review and manage user-reported comments.

### 💬 2. Social Interaction Module
- **Posts & Feed:** Create, edit, and delete public posts, and browse feed updates from friends.
- **Engagement:** Comment on posts and react with likes.
- **Reporting:** Flag inappropriate comments for admin review.

### 🤖 3. Cyberbullying Detection Module
- **Pre-Posting Check:** Screens submitted comments through fine-tuned transformer models before publishing.
- **Risk Breakdown:** Returns a **toxicity score**, **toxicity label**, and **cyberbullying category** in a visual indicator to notify the user.
- **User Choice (Non-Blocking):** Does not restrict users from posting; instead, it lets them decide whether to revise their comment or proceed after viewing the result.

### 📊 4. Bullying Analytics Module
- **Tendency Scores:** Dedicated dashboard displaying personalized **bully tendency** and **victim tendency** scores.
- **Time Filters:** Filter reports by time period to identify patterns in online conduct.
- **Top Posts:** Highlights the top 3 victim/bully posts containing harassment comments.

### 🌟 5. Kindness Mission Module
- **Daily Missions:** Tracks user progress on daily kindness missions and automatically awards **Kindness Points** upon verified completion.
- **Points Exchange:** Lets users redeem accumulated points for actions that promote positive online behavior.

## 🧠 Intelligent Methods

- **Pre-Trained Language Models:** Two fine-tuned transformer models classify Malay text into cyberbullying categories and predict toxicity scores respectively, running as a pre-posting check before comments are published.
- **Natural Language Processing (NLP):** Handles linguistic preprocessing—including tokenization, normalization, and noise reduction—to properly format informal Malay comments for the models.

## 🏗️ Technologies Used

| Category | Software / Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | Next.js (React), TypeScript, Tailwind CSS | Responsive web UI and server-side rendering |
| **Backend (Core Logic)** | Node.js | Server-side logic and API route handling |
| **AI Inference Service** | Python, FastAPI, PyTorch, Hugging Face | Serving the fine-tuned Malay NLP models as an API |
| **Model Training** | Google Colab, Python | Data preprocessing, analysis, and model fine-tuning |
| **Database & Auth** | Supabase (PostgreSQL) | Data storage, real-time updates, and user authentication |
| **Deployment** | Vercel | Hosting the web application |
| **Design & Version Control** | Figma, Draw.io, GitHub, VS Code | UI/UX design, architecture diagrams, development, and version control |

## 📂 Project Structure

This project is organized into a **Next.js** frontend and a **FastAPI** backend architecture:

```text
kindnet-app/
├── kindnet-backend/        # FastAPI backend
│   └── main.py             # API entry point & model initialization
├── src/                    # Next.js frontend source code
│   ├── app/                # App Router (pages & layouts)
│   ├── components/ui/      # Shared UI components (LandingPage, SocialApp)
│   └── utils/supabase/     # Supabase client configurations
├── .gitignore              # Ignored files (e.g., .env, node_modules, venv)
├── next.config.ts          # Next.js configuration
├── package.json            # Frontend dependencies & scripts
└── README.md               # Project documentation
```


## 🎓 Project Details

- **Institution:** Universiti Sains Malaysia (USM)
- **Supervisor:** Dr. Jasy Liew Suet Yan
- **Completed:** June 2026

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
