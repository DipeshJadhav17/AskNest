// import express from "express";
// import Thread from "../models/Thread.js";
// import getOpenAIResponse from "../utils/openai.js";

// const router = express.Router();

// // //test
// // router.post("/test", async (req, res) => {
// //     try {
// //         const thread = new Thread({
// //             threadId: 1000,
// //             title: "Dragon Ballz",
// //         })
// //         const result = await thread.save();
// //         console.log("Saved:", result);      // shows in your terminal
// //         res.status(201).json(result);       // shows in Postman/browser
// //     } catch (err) {
// //         console.error("Error saving thread:", err);
// //         res.status(500).json({ err: "Failed to save in DB" });
// //     }
// // });


// //get all threads
// router.get("/thread", async (req, res) => {
//     try {
//         const threads = await Thread.find({}).sort({ updatedAt: -1 });
//         res.status(200).json(threads);
//     } catch (err) {
//         console.error("Error fetching threads:", err);
//         res.status(500).json({ err: "Failed to fetch threads" });
//     }
// });


// //get a specific thread by threadId
// router.get("/thread/:threadId", async (req, res) => {
//     const { threadId } = req.params;
//     try {
//         const thread = await Thread.findOne({ threadId });
//         if (!thread) {
//             return res.status(404).json({ err: "Thread not found" });
//         }
//         res.status(200).json(thread.messages);
//     } catch (err) {
//         console.error("Error fetching chat:", err);
//         res.status(500).json({ err: "Failed to fetch chat" });
//     }
// });

// //delete a specific thread by threadId
// router.delete("/thread/:threadId", async (req, res) => {
//     const { threadId } = req.params;
//     try {
//         const deletethread = await Thread.findOneAndDelete({ threadId });
//         if (!deletethread) {
//             return res.status(404).json({ err: "Thread not found" });
//         }
//         res.status(200).json({ msg: "Thread deleted successfully" });
//     } catch (err) {
//         console.error("Error fetching chat:", err);
//         res.status(500).json({ err: "Failed to fetch chat" });
//     }
// });


// //add a new message to a specific thread by threadId or create a new thread if it doesn't exist
// router.post("/chat", async (req, res) => {
//     const { threadId, message } = req.body;

//     if (!threadId || !message) {
//         return res.status(400).json({ err: "missing required fields" });
//     }

//     try {
//         let thread = await Thread.findOne({ threadId });
//         if (!thread) {
//             thread = new Thread({
//                 threadId,
//                 title: message.slice(0, 30),
//                 messages: [{ role: "user", content: message }]
//             });
//         } else {
//             thread.messages.push({ role: "user", content: message });
//         }

//         // send the whole conversation as an array of { role, content }
//         const history = thread.messages.map(({ role, content }) => ({ role, content }));
//         const assistantReply = await getOpenAIResponse(history);

//         thread.messages.push({ role: "assistant", content: assistantReply });
//         thread.updatedAt = new Date();
//         await thread.save();

//         res.status(201).json({ reply: assistantReply });

//     } catch (err) {
//         console.log(err);
//         res.status(500).json({ err: "Failed to save message" });
//     }
// })



// export default router;




import express from "express";
import Thread from "../models/Thread.js";
import getOpenAIResponse from "../utils/openai.js";

import requireAuth from "../middleware/auth.js";

const router = express.Router();
router.use(requireAuth); // every chat route needs a signed-in user

// //test
// router.post("/test", async (req, res) => {
//     try {
//         const thread = new Thread({
//             threadId: 1000,
//             title: "Dragon Ballz",
//         })
//         const result = await thread.save();
//         console.log("Saved:", result);      // shows in your terminal
//         res.status(201).json(result);       // shows in Postman/browser
//     } catch (err) {
//         console.error("Error saving thread:", err);
//         res.status(500).json({ err: "Failed to save in DB" });
//     }
// });


//get all threads
router.get("/thread", async (req, res) => {
    try {
        const threads = await Thread.find({ userId: req.user._id }).sort({ updatedAt: -1 });
        res.status(200).json(threads);
    } catch (err) {
        console.error("Error fetching threads:", err);
        res.status(500).json({ err: "Failed to fetch threads" });
    }
});


//get a specific thread by threadId
router.get("/thread/:threadId", async (req, res) => {
    const { threadId } = req.params;
    try {
        const thread = await Thread.findOne({ threadId, userId: req.user._id });
        if (!thread) {
            return res.status(404).json({ err: "Thread not found" });
        }
        res.status(200).json(thread.messages);
    } catch (err) {
        console.error("Error fetching chat:", err);
        res.status(500).json({ err: "Failed to fetch chat" });
    }
});

//delete a specific thread by threadId
router.delete("/thread/:threadId", async (req, res) => {
    const { threadId } = req.params;
    try {
        const deletethread = await Thread.findOneAndDelete({ threadId, userId: req.user._id });
        if (!deletethread) {
            return res.status(404).json({ err: "Thread not found" });
        }
        res.status(200).json({ msg: "Thread deleted successfully" });
    } catch (err) {
        console.error("Error fetching chat:", err);
        res.status(500).json({ err: "Failed to fetch chat" });
    }
});


//add a new message to a specific thread by threadId or create a new thread if it doesn't exist
router.post("/chat", async (req, res) => {
    const { threadId, message } = req.body;

    if (!threadId || !message) {
        return res.status(400).json({ err: "missing required fields" });
    }

    try {
        let thread = await Thread.findOne({ threadId, userId: req.user._id });
        if (!thread) {
            thread = new Thread({
                userId: req.user._id,
                threadId,
                title: message.slice(0, 30),
                messages: [{ role: "user", content: message }]
            });
        } else {
            thread.messages.push({ role: "user", content: message });
        }

        // send the whole conversation as an array of { role, content }
        const history = thread.messages.map(({ role, content }) => ({ role, content }));
        const assistantReply = await getOpenAIResponse(history);

        thread.messages.push({ role: "assistant", content: assistantReply });
        thread.updatedAt = new Date();
        await thread.save();

        res.status(201).json({ reply: assistantReply });

    } catch (err) {
        console.log(err);
        res.status(500).json({ err: "Failed to save message" });
    }
})



export default router;