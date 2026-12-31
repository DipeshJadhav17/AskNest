
// import express from "express";
// import cors from "cors";
// import "dotenv/config";
// import mongoose from "mongoose";
// import chatRoutes from "./routes/chat.js";


// const port = 3000;
// const app = express();


// app.use(express.json());
// app.use(cors());

// app.use("/api", chatRoutes);


// const connectDB = async () =>{
//     try{
//         await mongoose.connect(process.env.MONGODB_URI)
//         console.log("MongoDB connected")
//     }
//     catch(error){
//         console.error("MongoDB connection error:", error);
//     }
// }


// app.listen(port, () => {
//     console.log(`Server is running on port ${port}`);
//     connectDB();
// })










// // app.post("/test", async (req, res) => {

    
// // });






import express from "express";
import cors from "cors";
import "dotenv/config";
import mongoose from "mongoose";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.js";
import chatRoutes from "./routes/chat.js";


const port = 3000;
const app = express();


app.use(express.json());
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(cookieParser());

app.use("/api/auth", authRoutes);

app.use("/api", chatRoutes);


const connectDB = async () =>{
    try{
        await mongoose.connect(process.env.MONGODB_URI)
        console.log("MongoDB connected")
    }
    catch(error){
        console.error("MongoDB connection error:", error);
    }
}


app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
    connectDB();
})










// app.post("/test", async (req, res) => {

    
// });