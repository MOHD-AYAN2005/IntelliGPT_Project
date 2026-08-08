import { useState } from "react";
import "./AuthModal.css";

function AuthModal({ onClose }) {

    const [isLogin, setIsLogin] = useState(true);

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleSubmit = async (e) => {

        e.preventDefault();

        const url = isLogin
            ? "https://intelligpt-project-backend.onrender.com/auth/login"
            : "https://intelligpt-project-backend.onrender.com/auth/signup";

        const body = isLogin
            ? {
                email,
                password
            }
            : {
                name,
                email,
                password
            };

        try {

            const response = await fetch(url, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(body)

            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.message || "Something went wrong");
                return;
            }


            // LOGIN
            if (isLogin) {

                localStorage.setItem(
                    "token",
                    data.token
                );

                localStorage.setItem(
                    "user",
                    JSON.stringify(data.user)
                );

                alert("Login successful!");

                onClose();

            }

            // SIGNUP
            else {

                alert("Signup successful!");

                // Switch to login
                setIsLogin(true);

                setName("");
                setPassword("");

            }

        } catch (error) {

            console.log(error);

            alert("Server error");

        }
    };


    return (

        <div className="authOverlay">

            <div className="authModal">

                {/* Close button */}

                <button
                    className="closeButton"
                    onClick={onClose}
                >
                    ×
                </button>


                <h2>
                    {isLogin
                        ? "Welcome to IntelliGPT"
                        : "Create your account"
                    }
                </h2>


                <p className="authSubtitle">

                    {isLogin
                        ? "Login to continue using IntelliGPT"
                        : "Sign up to start using IntelliGPT"
                    }

                </p>


                <form onSubmit={handleSubmit}>

                    {!isLogin && (

                        <input
                            type="text"
                            placeholder="Name"
                            value={name}
                            onChange={(e) =>
                                setName(e.target.value)
                            }
                            required
                        />

                    )}


                    <input
                        type="email"
                        placeholder="Email"
                        value={email}
                        onChange={(e) =>
                            setEmail(e.target.value)
                        }
                        required
                    />


                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) =>
                            setPassword(e.target.value)
                        }
                        required
                    />


                    <button
                        type="submit"
                        className="authButton"
                    >
                        {isLogin ? "Login" : "Sign Up"}
                    </button>

                </form>


                <div className="switchAuth">

                    {isLogin
                        ? "Don't have an account?"
                        : "Already have an account?"
                    }

                    <button
                        onClick={() => {
                            setIsLogin(!isLogin);
                            setName("");
                            setEmail("");
                            setPassword("");
                        }}
                    >
                        {isLogin ? "Sign Up" : "Login"}
                    </button>

                </div>

            </div>

        </div>
    );
}

export default AuthModal;