import express from "express";
import "dotenv/config";
import cors from "cors";
import mongoose from "mongoose";
import chatRoutes from "./routes/chat.js";
import dns from "dns";
dns.setServers(["1.1.1.1","8.8.8.8"]);
import passport from "./middleware/passport.js";
import authRoutes from "./routes/auth.js";

const app = express();
const PORT = 8080;

app.use(express.json());
app.use(cors());

app.use("/api", chatRoutes);

app.use(
    cors({
        origin: "https://intelligpt-project-frontend.onrender.com"
    })
);


app.use(passport.initialize());

app.use("/auth", authRoutes);

app.listen(PORT, () => {
  console.log(`app is listening on ${PORT}`);
  connectDB();
})

const connectDB = async() => {
  try{
    await mongoose.connect(process.env.MONGODB_URL);
    console.log("connected to db");
  } catch(err) {
    console.log("failed to connect db", err);
  }
}

// app.post("/test", async(req, res) => {
//   const options = {
//     method : "POST",
//     headers : {
//       "Content-Type": "application/json" ,
//       "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`
//     },
//     body : JSON.stringify({
//       model : "gpt-4o-mini",
//       messages : [{
//         role: "user",
//         content: req.body.message
//       }]
//     })
//   };
//   try{
//     const response = await fetch("https://api.openai.com/v1/chat/completions", options);
//     const data = await response.json();
//     //console.log(data.choices[0].message.content);
//     res.send(data.choices[0].message.content);
//   }catch(err){
//     console.log(err);
//   }
// });
