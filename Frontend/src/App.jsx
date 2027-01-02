import Sidebar from "./Sidebar";
import ChatWindow from "./ChatWindow";
import { MyContext } from "./MyContext";
import { useState, useEffect } from "react";
import "./App.css";
import AuthPage from "./AuthPage";
import { useAuth } from "./AuthContext";
import { v1 as uuid } from "uuid";
import MobileMenu from "./MobileMenu";

function Workspace() {
  const [prompt, setPrompt] = useState("");
  const [reply, setReply] = useState("null");
  const [currThreadId, setcurrThreadId] = useState(uuid);
  const [previousChat, setPreviousChat] = useState([]);
  const [newChat, setNewChat] = useState(true);
  const [allThreads, setAllThreads] = useState([]);
  const providerValue = {
    prompt,
    setPrompt,
    reply,
    setReply,
    currThreadId,
    setcurrThreadId,
    previousChat,
    setPreviousChat,
    newChat,
    setNewChat,
    allThreads,
    setAllThreads,
  };
  return (
    <MyContext.Provider value={providerValue}>
      <div className="app">
        <Sidebar />
        <ChatWindow />
      </div>
    </MyContext.Provider>
  );
}

function App() {
  const { user } = useAuth();
  const [timeUp, setTimeUp] = useState(false);

  useEffect(() => {
    setTimeUp(false);
    if (!user?.guest) return;
    const timer = setTimeout(() => setTimeUp(true), user.msLeft);
    return () => clearTimeout(timer);
  }, [user]);

  const resetting = new URLSearchParams(window.location.search).has("token");
  if (!user || (user.guest && resetting)) return <AuthPage />;

  // key: a different user starts with empty chat state
  return (
    <>
      <Workspace key={user.id} />
      <MobileMenu />
      {user.guest && timeUp && (
        <div
          className="guest-popup"
          role="dialog"
          aria-modal="true"
          aria-label="Sign in to continue"
        >
          <div className="guest-card">
            <p>Your time is over. Sign in to keep chatting.</p>
            <AuthPage />
          </div>
        </div>
      )}
    </>
  );
}

export default App;
