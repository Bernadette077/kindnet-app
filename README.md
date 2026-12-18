# 🛡️ KindNet — Social Platform with Malay Cyberbullying Detection

> Final Year Project (FYP)
> A proactive social media web application designed to detect and reduce Malay-language cyberbullying through pre-posting NLP checks, behavioral analytics, and positive reinforcement.

## 📌 Project Overview

**KindNet** is a full-stack social media web application developed at **Universiti Sains Malaysia (USM)** to promote safer online communication among Malaysian youths (aged 13–24). Unlike platforms that rely solely on reactive takedowns after harm occurs, KindNet runs a **pre-posting check** on comments before they are published—returning a toxicity score, label, and cyberbullying category to notify users if harmful language is detected. Rather than strictly blocking comments, the app gives users the choice to revise their message or proceed with posting. It pairs this proactive intervention with personalized bullying analytics and gamified **Kindness Missions** to encourage prosocial digital habits.

<details>
<summary><b>📸 Click to view KindNet Screenshots</b></summary>
<br>

<p align="center">
  <b>Main Feed &amp; Social Interface &nbsp;&nbsp; | &nbsp;&nbsp; Pre-Posting Cyberbullying Check</b><br><br>
  <img src="https://github.com/user-attachments/assets/1b51f7c6-8770-4c60-a16d-be3acbf2dce6" alt="KindNet Main Feed" width="48%" />
  &nbsp;
  <img src="https://github.com/user-attachments/assets/86b78128-6e86-4bee-bb2b-084c4a1c5bba" alt="Pre-Posting Cyberbullying Detection" width="48%" />
</p>
<br>

<p align="center">
  <b>Bullying Analytics Dashboard &nbsp;&nbsp; | &nbsp;&nbsp; Victim Analytics Dashboard</b><br><br>
  <img src="https://github.com/user-attachments/assets/e77e3168-037d-47aa-be93-0db7e14758e5" alt="Bullying Analytics Dashboard" width="48%" />
  &nbsp;
  <img src="https://github.com/user-attachments/assets/f9b11a7c-ea1f-41df-894c-7a8a981354de" alt="Victim Analytics Dashboard" width="48%" />
</p>
<br>

<p align="center">
  <b>Deep Dive into Victim Post &nbsp;&nbsp; | &nbsp;&nbsp; Kindness Missions Page</b><br><br>
  <img src="https://github.com/user-attachments/assets/7118755f-3e3f-47c1-a897-99a508334067" alt="Victim Post" width="48%" />
  &nbsp;
  <img src="https://github.com/user-attachments/assets/8655487f-74b1-4370-8938-132aa098ac0c" alt="Kindness Missions Page" width="48%" />
</p>

</details>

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

- **Pre-Trained Language Models:** Two fine-tuned **MelayuBERT** (`StevenLimcorn/MelayuBERT`) models run as a pre-posting check before comments are published. One pairs MelayuBERT with a Bi-LSTM layer to classify comments into cyberbullying categories, and the other uses a regression head to predict a toxicity score.
- **Natural Language Processing (NLP):** Handles text preprocessing, including tokenization, normalization, and noise reduction, to format informal Malay comments for the models.

## 🏗️ Technologies Used

| Category | Software / Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | Next.js (React), TypeScript, Tailwind CSS | Responsive web UI and server-side rendering |
| **Backend (Core Logic)** | Node.js | Server-side logic and API route handling |
| **AI Inference Service** | Python, FastAPI, PyTorch, Hugging Face | Serving the fine-tuned Malay NLP models as an API |
| **Model Training** | Google Colab, Python | Data preprocessing, analysis, and model fine-tuning |
| **Database & Auth** | Supabase (PostgreSQL) | Data storage, real-time updates, and user authentication |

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
