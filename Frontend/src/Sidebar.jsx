import "./Sidebar.css";
import { useContext, useEffect } from "react";
import { MyContext } from "./MyContext";
import { v1 as uuid } from "uuid";

function Sidebar() {
  const {
    allThreads,
    setAllThreads,
    currThreadId,
    setNewChat,
    setPrompt,
    setReply,
    setcurrThreadId,
    setPreviousChat,
  } = useContext(MyContext);
  const getAllThreads = async () => {
    try {
      const response = await fetch("http://localhost:3000/api/thread", {
        credentials: "include",
      });
      const res = await response.json();
      const filteredThreads = res.map((thread) => ({
        threadId: thread.threadId,
        title: thread.title,
      }));
      setAllThreads(filteredThreads);
    } catch (error) {
      console.error("Error fetching threads:", error);
    }
  };

  useEffect(() => {
    getAllThreads();
  }, [currThreadId]);

  const createNewChat = async () => {
    setNewChat(true);
    setPrompt("");
    setReply("null");
    setcurrThreadId(uuid());
    setPreviousChat([]);
  };

  const changeThread = async (newThreadId) => {
    setcurrThreadId(newThreadId);
    try {
      const response = await fetch(
        `http://localhost:3000/api/thread/${newThreadId}`,
        { credentials: "include" },
      );
      const res = await response.json();
      // const threadData = res[0];
      setPreviousChat(res);
      setNewChat(false);
      setReply("null");
      // console.log("Fetched thread data:", res);
    } catch (error) {
      console.error("Error changing thread:", error);
    }
  };

  const deleteThread = async (threadId) => {
    try {
      const response = await fetch(
        `http://localhost:3000/api/thread/${threadId}`,
        { method: "DELETE", credentials: "include" },
      );
      if (response.ok) {
        // Remove the deleted thread from the state
        setAllThreads((prevThreads) =>
          prevThreads.filter((thread) => thread.threadId !== threadId),
        );
      }
      if (currThreadId === threadId) {
        setcurrThreadId(uuid());
        setNewChat(true);
        setPrompt("");
        setReply("null");
        setPreviousChat([]);
      }
    } catch (error) {
      console.error("Error deleting thread:", error);
    }
  };

  return (
    <section className="sidebar">
      {/* chat button */}

      <div className="sidebar-top">
        <button className="logo-btn" onClick={createNewChat}>
          <img src="/assets/logo-a-letter.svg" alt="AskNest" className="logo" />
        </button>

        <button
          className="new-chat"
          aria-label="New chat"
          title="New chat"
          onClick={createNewChat}
        >
          <i className="fa-solid fa-pen-to-square"></i>
        </button>
      </div>

      {/* chathistory */}
      <div className="history">
        <ul>
          {allThreads.map((thread) => (
            <li
              key={thread.threadId}
              onClick={() => changeThread(thread.threadId)}
              className={currThreadId === thread.threadId ? "highlighted" : ""}
            >
              {thread.title}
              <i
                className="fa-solid fa-trash"
                onClick={(e) => {
                  e.stopPropagation();
                  // Handle trash icon click
                  deleteThread(thread.threadId);
                }}
              ></i>
            </li>
          ))}
        </ul>
      </div>

      {/* profile */}
      <div className="sidebar-footer">
        <div>© 2026 AskNest</div>
        <div>
          Built with <span className="heart">❤</span> by Dipesh
        </div>
      </div>
    </section>
  );
}

export default Sidebar;
