# 💻 SeniorDev

> "Among Us, but for developers."

**SeniorDev** is a fast-paced social deduction game where code is your weapon and your shield. Collaborate as **Engineers** to push your sprint to 100%, or sabotage the codebase and eliminate your colleagues as the hidden **Impostor**.

---

## 🚀 Key Features

- **Real-time Multiplayer**: Powered by Socket.io for seamless collaboration (and betrayal).
- **Interactive Terminal UI**: A premium, "Sage Green & Dark" aesthetic inspired by modern IDEs.
- **Collaborative Coding**: Engineers must solve actual logic puzzles and debugging tasks.
- **Sabotage System**: Impostors can inject syntax errors, logic bugs, or trigger "Server Crashes".
- **Sprint Management**: Complete tasks from the backlog to fill the progress bar before the timer runs out.
- **Slack-style Chat**: Integrated communication for meetings, accusations, and technical discussions.

---

## 🛠️ Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS (v4), Framer Motion, Lucide React.
- **Backend**: Node.js, Express, Socket.io.
- **Language**: TypeScript (End-to-end type safety).

---

## 🏁 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v16+ recommended)
- npm or yarn

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/seniordev.git
   cd seniordev
   ```

2. Install dependencies for both components:
   ```bash
   # Root directory
   cd client && npm install
   cd ../server && npm install
   ```

### Running the Game (Windows)

The simplest way is to use the provided batch script:
1. Double-click `start-game.bat`.
2. This will launch the backend server (Port 3001) and the frontend client (Port 5173).

### Running Manually

**Start the Server:**
```bash
cd server
npm start
```

**Start the Client:**
```bash
cd client
npm run dev
```

Open **http://localhost:5173** in multiple browser tabs to simulate players.

---

## 🎮 How to Play

### 👷 Engineers
- **Tasks**: Select tasks from the backlog. Write the correct code and click "Run Tests".
- **Commit**: Once tests pass, "Commit" the code to progress the Sprint.
- **Emergency**: If you suspect an Impostor, call an Emergency Meeting.
- **Win Condition**: Fill the Sprint progress bar to 100%.

### 😈 Impostors
- **Sabotage**: Use the Sabotage Console to disrupt the team. You can inject bugs that break Engineers' tests.
- **Blend In**: Fake doing tasks. Use the chat to shift blame.
- **Eliminate**: Kill engineers during "Server Outages" or get them ejected during meetings.
- **Win Condition**: Reduce the Engineer count to equal your own, or let the Sprint timer expire.

---

## 📂 Project Structure

- `/client`: React application, UI components, and game logic.
- `/server`: Node.js/Socket.io server, lobby management, and state synchronization.
- `start-game.bat`: Windows automation script.

---

## 📝 License
This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---
*Created with ❤️ by the SeniorDev Team.*
