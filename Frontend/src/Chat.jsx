import "./Chat.css";
import { MyContext } from "./MyContext.jsx";
import { useContext } from "react";
import { useState, useEffect, useRef } from "react"; // ADDED: useRef
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight"; // for code highlighting
import ReactMarkdown from "react-markdown"; // for rendering markdown
import "highlight.js/styles/github-dark.css"; // code colors

function Chat() {
  const { newChat, previousChat, reply } = useContext(MyContext);
  const [latestReply, setLatestReply] = useState(null);

  // ADDED: ref for the latest question + its index
  const lastUserRef = useRef(null);
  const lastUserIndex =
    previousChat?.map((c) => c.role).lastIndexOf("user") ?? -1;

  // ADDED: when a new question is sent, scroll it to the top
  useEffect(() => {
    if (previousChat?.at(-1)?.role === "user") {
      lastUserRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [previousChat]);

  useEffect(() => {
    if (reply === "null") {
      setLatestReply(null);
      return;
    }
  });

  // CHANGED: typing effect now reveals words instead of lines
  useEffect(() => {
    if (
      !reply ||
      !previousChat?.length ||
      previousChat.at(-1).role === "user"
    ) {
      setLatestReply(null); // new line
      return;
    }

    // words and whitespace as separate pieces, so markdown stays intact
    const tokens = reply.split(/(\s+)/);
    let idx = 0;

    const interval = setInterval(() => {
      idx += 4; // 4 tokens = about 2 words per tick
      setLatestReply(tokens.slice(0, idx).join(""));
      if (idx >= tokens.length) clearInterval(interval);
    }, 30);

    return () => clearInterval(interval); // new line
  }, [previousChat, reply]);

  return (
    <>
      {newChat && previousChat.length === 0 && (
        <div className="new-chat">
          <h1>Start a new chat!</h1>
          <p>Ask AskNest anything to get going.</p>
        </div>
      )}
      <div className="chats">
        {/* {previousChat?.slice(0, -1).map((chat, index) => ( */}
        {previousChat
          ?.slice(
            0,
            latestReply !== null && previousChat.at(-1)?.role !== "user"
              ? -1
              : undefined,
          )
          .map((chat, index) => (
            <div
              className={chat.role === "user" ? "userDiv" : "gptDiv"}
              key={index}
              ref={index === lastUserIndex ? lastUserRef : null} // ADDED
            >
              <div className={chat.role === "user" ? "user" : "gpt"}>
                {chat.role === "user" ? (
                  chat.content
                ) : (
                  <div className="markdown">
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      rehypePlugins={[rehypeHighlight]}
                    >
                      {chat.content}
                    </ReactMarkdown>
                  </div>
                )}
              </div>
            </div>
          ))}
        {previousChat?.length > 0 && latestReply !== null && (
          <div className="gptDiv" key={previousChat.length - 1}>
            <div className="gpt">
              <div className="markdown">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  rehypePlugins={[rehypeHighlight]}
                >
                  {latestReply}
                </ReactMarkdown>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default Chat;
