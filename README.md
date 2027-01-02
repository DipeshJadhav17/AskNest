<div align="center">

<img src="Frontend/public/assets/logo-a-letter.svg" width="90" alt="AskNest logo">

# AskNest

### 🪺 A cosy home for your questions

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)

[**🚀 Try it live**](https://ask-nest-six.vercel.app)

*The backend runs on a free plan, so give it a moment to wake up.* ☕

<img src="screenshot.png" width="800" alt="AskNest chat screen">

</div>

---

## ✨ What you can do

| | |
|---|---|
| 💬 **Chat with AI** | Your conversations are saved |
| 🔐 **Own your space** | Only you can see your chats |
| 👀 **Try before joining** | Time-limited guest mode |
| 🔑 **Forgot your password?** | Reset links (email needs SMTP setup) |
| 🌗 **Pick your mood** | Dark and light themes |
| 📱 **Chat anywhere** | Layout that adapts to phones |
| 🧑‍💻 **Read code easily** | Markdown and code highlighting |

## 🧭 How a message travels

```mermaid
flowchart LR
    A[🧑 You] --> B[⚛️ React on Vercel]
    B --> C[🛡️ Express on Render]
    C --> D[(🍃 MongoDB)]
    C --> E[🤖 Groq AI]
    E --> C --> B --> A
```

## 🛠️ Run it locally

You need Node.js, a MongoDB connection string and a Groq API key.

```bash
git clone https://github.com/DipeshJadhav17/AskNest.git
cd AskNest
```

Create `Backend/.env`:

```env
MONGODB_URI=your_mongodb_connection_string
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=your_groq_model
JWT_SECRET=a_long_random_string
CLIENT_URL=http://localhost:5173

# Optional, for reset emails
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
```

Start the backend:

```bash
cd Backend
npm install
node server.js
```

In a second terminal, start the frontend:

```bash
cd Frontend
npm install
npm run dev
```

Open http://localhost:5173.

Without SMTP settings, the password reset link is printed in the backend terminal.

## 📁 Project structure

```
AskNest/
├── Backend/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   └── server.js
└── Frontend/
    ├── public/
    └── src/
```

## 👋 Made by

Dipesh Jadhav: [GitHub](https://github.com/DipeshJadhav17) | [LinkedIn](https://www.linkedin.com/in/dipesh-jadhav-a6b39a340)

<div align="center">

⭐ **Like AskNest? Give it a star!**

</div>
