import "./Sidebar.css";
import { useContext, useEffect } from "react";
import { MyContext } from "./MyContext";
import { v4 as uuidv4 } from 'uuid';

function Sidebar(){
    const {allThreads, setAllThreads, currThreadId, setNewChat, setPrompt, setReply, setCurrThreadId, setPrevChats} = useContext(MyContext);

    const getAllThread = async () => {
        try{
            const response = await fetch("https://intelligpt-project-backend.onrender.com/api/thread");
            const res = await response.json();
            const filteredData = res.map(thread => ({threadId : thread.threadId, title : thread.title}));
            console.log(filteredData);
            setAllThreads(filteredData);
        } catch(err){
            console.log(err);
        }
    };
    
    useEffect(() => {
        getAllThread();
    }, [currThreadId]);

    const createNewChat = () => {
        setNewChat(true);
        setPrompt("");
        setReply(null);
        setCurrThreadId(uuidv4());
        setPrevChats([]);
    }

    const createNewThread = async(newThreadId) => {
        setCurrThreadId(newThreadId);
        try{
            const response = await fetch(`https://intelligpt-project-backend.onrender.com/api/thread/${newThreadId}`);
            const res = await response.json();
            console.log(res);
            setPrevChats(res);
            setNewChat(false);
            setReply(null);
        }catch(err){
            console.log(err);
        }
    }

    const deleteThread = async(threadId) => {
        try{
            const response = await fetch(`https://intelligpt-project-backend.onrender.com/api/thread/${threadId}`, {method: "DELETE"});
            const res = await response.json();
            console.log(res);

            setAllThreads(prev => prev.filter(thread => thread.threadId !== threadId));

            if(threadId === currThreadId){
                createNewChat();
            }
        }catch(err){
            console.log(err);
        }
    }

    return (
        <section className="sidebar">
            <button onClick={createNewChat}>
               <img src="/src/assets/blacklogo.png" alt="gpt logo" className="logo"></img>
               <span><i className="fa-solid fa-pen-to-square"></i></span>
            </button>
            <ul className="history">
                {
                    allThreads?.map((thread, idx) => (
                        <li key={idx} onClick={(e) => createNewThread(thread.threadId)}
                         className={thread.threadId === currThreadId ? "highlighted" : " "}>
                            {thread.title}
                            <i className="fa-solid fa-trash"
                            onClick={(e) => {
                                e.stopPropagation();
                                deleteThread(thread.threadId);
                            }}
                            ></i>
                            </li>
                    ))
                }
            </ul>
            <div className="sign">
                <p>By MOHD &hearts;</p>
            </div>
        </section>
    );
}
export default Sidebar;