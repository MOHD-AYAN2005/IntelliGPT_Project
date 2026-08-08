import "./ChatWindow.css";
import Chat from './Chat.jsx'
import { MyContext } from "./MyContext.jsx";
import { useContext, useState, useEffect } from "react";
import {ScaleLoader} from 'react-spinners';
import AuthModal from "./AuthModal.jsx";
function ChatWindow(){
    const {prompt, setPrompt, reply, setReply, currThreadId, prevChats, setPrevChats, setNewChat} = useContext(MyContext);
    const [loading, setLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [showAuth, setShowAuth] = useState(false);

    const getReply = async() => {
        if(!prompt.trim()) {
            return;
        }
        const token = localStorage.getItem("token");
        if(!token) {
            setShowAuth(true);
            return;
        }
        setLoading(true);
        setNewChat(false);
        const options = {
            method : "POST",
            headers : {
                "Content-Type" : "application/json",
                "Authorization" : `Bearer ${token}`
            },
            body : JSON.stringify({
                message : prompt,
                threadId : currThreadId,
            })
        };
        try{
            const response = await fetch("https://intelligpt-project-backend.onrender.com/api/chat",options);
            if(response.status === 401) {
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                setShowAuth(true);
                setLoading(false);
                return;
            }
            const res = await response.json();
            console.log(res);
            setReply(res.reply);
        } catch(err){
            console.log(err);
        }
        setLoading(false);
    }

    useEffect(() => {
        if(prompt && reply){
          setPrevChats(prevChats => (
            [...prevChats, {
                role : "user",
                content : prompt
            }, {
                role : "assistant",
                content : reply,
            }]
          ));
        }
        setPrompt("");
    }, [reply]);

     const handleProfileClick = () => {
        setIsOpen(!isOpen);
     };
     const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setIsOpen(false);
        alert("Logged out successfully");
     };

     const token = localStorage.getItem("token");
     const user = JSON.parse(localStorage.getItem("user") || "null");

    return (
        <div className="chatwindow">
            <div className="navbar">
              <span>IntelliGPT <i className="fa-solid fa-chevron-down"></i></span>
              <div className="userIconDiv" onClick={handleProfileClick}>
              <span className="userIcon"><i className="fa-solid fa-user"></i></span>
              </div>
            </div>

            {
                isOpen && (
                <div className="dropDown">
                    {token ? (
                        <>
                        <div className="dropDownElement"><i className="fa-solid fa-user"></i>{user?.name}</div>
                        <div className="dropDownElement"><i className="fa-solid fa-gear"></i>Settings</div>
                        <div className="dropDownElement"><i className="fa-solid fa-circle-up"></i>Upgrade Plans</div>
                        <div className="dropDownElement" onClick={handleLogout}><i className="fa-solid fa-right-from-bracket"></i>Log out</div>
                        </>
                    ) : (
                        <>
                        <div className="dropDownElement" onClick={() => {
                            setShowAuth(true);
                            setIsOpen(false);
                        }}>
                            <i className="fa-solid fa-right-to-bracket"></i>Login
                            </div>
                            <div className="dropDownElement" onClick={() => {
                                setShowAuth(true);
                                setIsOpen(false);
                            }}>
                                <i className="fa-solid fa-user-plus"></i>Sign Up
                            </div>
                        </>
                    )}
                    
                </div>
            )}

            <Chat></Chat>
            <ScaleLoader color="#fff" loading={loading}></ScaleLoader>
            <div className="chatInput">
                 <div className="Inputbox">
                    <input placeholder="Ask anything" value={prompt} 
                    onChange={(e) => setPrompt(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" ? getReply() : ""}>
                    
                    </input>
                    <div id="submit" onClick={getReply}><i className="fa-solid fa-paper-plane"></i></div>
                 </div>
                 <p className="info">
                    IntelliGPT can make mistakes. Check infortant info. See Cookies Preferences.
                 </p>
            </div>
            {showAuth && (
                <AuthModal onClose={() => setShowAuth(false)}/>
            )}
        </div>
    );
}
export default ChatWindow;