import express from "express";
import Thread from "../models/Thread.js";
import getOpenAIAPIResponse from "../utils/openai.js";
import passport from "passport";

const router = express.Router();

router.post("/test", async(req, res) => {
    try{
       const thread = new Thread({
        threadId : "123",
        title : "Test for Thread2"
    }); 
    const response = await thread.save();
    res.send(response);
    } catch(err) {
        console.log(err);
        res.status(500).json({ error : "failed to save in db"});
    }
    
});

router.get("/thread", async(req, res) => {
    try {
       const threads = await Thread.find({}).sort({updatedAt : -1});
       res.json(threads);
    } catch(err){
        console.log(err);
        res.status(500).json({error : "failed to fetch thread"});
    }
   
});

router.get("/thread/:threadId", async(req, res) => {
    const {threadId} = req.params;
    try{
        const thread = await Thread.findOne({threadId});
        if(!thread){
            res.status(404).json({error : "No thread found"});
        } 
        res.json(thread.messages);
    } catch(err){
        console.log(err);
        res.status(500).json({error : "failed to fetch chat"});
    }
});

router.delete("/thread/:threadId", async(req, res) => {
    const {threadId} = req.params;
    try {
        const deleteThread = await Thread.findOneAndDelete({threadId});
        if(!deleteThread){
            res.status(404).json({error : "No thread found"});
        } 
        res.status(200).json({success : "Thread deleted successfully"});
    } catch(err){
        console.log(err);
        res.status(500).json({error : "failed to delete thread"});
    }
});

router.post("/chat", passport.authenticate("jwt", {
        session: false
    }),
    async(req, res) => {
    const {threadId, message} = req.body;
    if(!threadId || !message){
        res.status(400).json({error : "missing required field"});
    } 
    try {
        let thread = await Thread.findOne({threadId});
        if(!thread){
            thread = new Thread({
                threadId,
                title : message,
                messages : [{role : "user", content : message}]
            });
        } else {
            thread.messages.push({role : "user", content : message});
        }
        const assistantReply = await getOpenAIAPIResponse(message);
        thread.messages.push({role : "assistant", content : assistantReply});
        thread.updatedAt = new Date();
        await thread.save();
        res.json({reply : assistantReply});
    } catch(err){
        console.log(err);
        res.status(500).json({error : "something went wrong"});
    }
});
export default router;