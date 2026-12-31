import "./ChatWindow.css";
import Chat from "./Chat.jsx";
import { MyContext } from "./MyContext.jsx";
import { ScaleLoader } from "react-spinners";
import { useAuth } from "./AuthContext.jsx";
import { useTheme } from "./ThemeContext.jsx";

import { useState, useEffect, useRef, useContext } from "react";

function ChatWindow() {
  const {
    prompt,
    setPrompt,
    reply,
    setReply,
    currThreadId,
    previousChat,
    setPreviousChat,
  } = useContext(MyContext);
  const { user, logout } = useAuth();
  const [loading, setLoading] = useState(false);

  const getReply = async () => {
    const payload = { message: prompt, threadId: currThreadId };
    console.log("sending:", payload); // check this in the console

    try {
      setLoading(true);
      const response = await fetch("http://localhost:3000/api/chat", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json(); // read the real body
      console.log(response.status, data); // shows the exact backend error

      if (!response.ok) throw new Error(data.err || "Request failed");
      setReply(data.reply); // data.reply, not response.reply
      setPreviousChat((prev) => [
        ...prev,
        { role: "assistant", content: data.reply },
      ]);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const { theme, toggleTheme } = useTheme();

  const handleClick = async () => {
    const text = prompt.trim();
    if (!text) return;
    setPrompt(""); // clear the box
    setPreviousChat((prev) => [...prev, { role: "user", content: text }]);
    await getReply(prompt); // send the saved text
  };

  const [openMenu, setOpenMenu] = useState(null); // "chat" | "user" | null
  const navRef = useRef(null);

  // close the menus when clicking anywhere outside the navbar
  useEffect(() => {
    const handleClick = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const toggle = (name) => setOpenMenu(openMenu === name ? null : name);

  //user-input  code

  // const [prompt, setPrompt] = useState("");
  const textareaRef = useRef(null);

  // grow the textarea as the text gets longer
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 200) + "px";
  }, [prompt]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault(); // stop the new line
      handleClick();
    }
  };

  const suggestions = [
    "Explain React hooks",
    "Write a Node.js route",
    "Summarize a topic",
  ];

  return (
    <div className="chat-window">
      <div className="nav-bar" ref={navRef}>
        {/* LEFT: chat title with dropdown */}
        <div className="nav-left">
          <button className="nav-title-btn" onClick={() => toggle("chat")}>
            <span className="nav-bar-title">AskNest</span>
            <i className="fa-solid fa-chevron-down chevron"></i>
          </button>

          {openMenu === "chat" && (
            <div className="dropdown dropdown-left">
              <button className="dropdown-item">
                <i className="fa-solid fa-thumbtack"></i> Pin
              </button>
              <button className="dropdown-item">
                <i className="fa-solid fa-pen"></i> Rename
              </button>
              <button className="dropdown-item">
                <i className="fa-solid fa-arrow-up-from-bracket"></i> Share chat
              </button>
              <div className="dropdown-divider"></div>
              <button className="dropdown-item danger">
                <i className="fa-solid fa-trash"></i> Delete
              </button>
            </div>
          )}
        </div>

        <div className="nav-right">
          {/* RIGHT: search, share, account */}
          <button
            className="nav-icon-btn"
            onClick={toggleTheme}
            title="Toggle theme"
          >
            <i
              className={`fa-solid ${theme === "dark" ? "fa-sun" : "fa-moon"}`}
            ></i>
          </button>
          <button className="nav-icon-btn" title="Search chats">
            <i className="fa-solid fa-magnifying-glass"></i>
          </button>

          <button className="nav-share-btn">
            <i className="fa-solid fa-arrow-up-from-bracket"></i> Share
          </button>

          <div className="nav-account">
            <button className="avatar-btn" onClick={() => toggle("user")}>
              <i className="fa-solid fa-circle-user user-icon"></i>
              <i className="fa-solid fa-chevron-down chevron"></i>
            </button>

            {openMenu === "user" && (
              <div className="dropdown dropdown-right">
                <div className="account-info">
                  <i className="fa-solid fa-circle-user user-icon"></i>
                  <div>
                    <div className="account-name">{user.name}</div>
                    <div className="account-email">{user.email}</div>
                  </div>
                </div>
                <div className="dropdown-divider"></div>
                <button className="dropdown-item">
                  <i className="fa-solid fa-gear"></i> Settings
                </button>
                <button className="dropdown-item">
                  <i className="fa-solid fa-circle-question"></i> Help
                </button>
                <div className="dropdown-divider"></div>
                <button className="dropdown-item" onClick={logout}>
                  <i className="fa-solid fa-right-from-bracket"></i> Log out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <Chat />

      {loading && (
        <div className="loader-container">
          <ScaleLoader
            color="#36d7b7"
            height={30}
            width={5}
            radius={5}
            margin={3}
          />

          <p>AskNest is thinking...</p>
        </div>
      )}

      <div className="chat-input">
        <div className="suggestions">
          {suggestions.map((s) => (
            <button key={s} className="chip" onClick={() => setPrompt(s)}>
              {s}
            </button>
          ))}
        </div>

        <div className="user-input">
          <button className="input-icon-btn" title="Attach file">
            <i className="fa-solid fa-plus"></i>
          </button>

          <textarea
            ref={textareaRef}
            rows={1}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask AskNest anything..."
          />

          <button className="input-icon-btn" title="Voice input">
            <i className="fa-solid fa-microphone"></i>
          </button>

          <button
            className="send-button"
            onClick={handleClick}
            disabled={!prompt.trim()}
            title="Send"
          >
            <i className="fa-solid fa-arrow-up"></i>
          </button>
        </div>

        <p className="info">
          AskNest can make mistakes. Please verify important information.
        </p>
      </div>
    </div>
  );
}

export default ChatWindow;
