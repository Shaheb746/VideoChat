import React, { useState, useContext, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";
import { NotificationContext } from "../contexts/NotificationContext";
import "./Authentication.css";

const Authentication = () => {
  const [tab, setTab] = useState("login");
  const [error, setError] = useState("");
  // const [message, setMessage] = useState("");
  const { show } = useContext(NotificationContext);
  // const [message, setMessage] = useState("");
  const location = useLocation();

  useEffect(() => {
    if (location?.state?.tab) setTab(location.state.tab);
  }, [location]);

  const { handleRegister, handleLogin } = useContext(AuthContext);

  const [loginData, setLoginData] = useState({
    username: "",
    password: ""
  });

  const [signupData, setSignupData] = useState({
    name: "",
    username: "",
    password: ""
  });

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await handleLogin(loginData.username, loginData.password);
      // setMessage("Login successful ✅");
      show("Login successful woo hoo!", "success");
      
    } catch (err) {
      setError("Login failed");
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      // await console.log( "this is signup data:",signupData);
      const res = await handleRegister(
        signupData.name,
        signupData.username,
        signupData.password
      );
      show("Registration successful woo hoo!", "success");
      setTab("login");
    } catch (err) {
      setError("Signup failed");
    }
  };

  return (
    <div className="authContainer">

      {/* BACK BUTTON */}
      <Link to="/" className="backBtn">←</Link>

      {/* CENTER FORM */}
      <div className="authCenter">
        <div className="authBox glass">

          <h2>{tab === "login" ? "Login" : "Register"}</h2>

          {/* TABS */}
          <div className="tabs">
            <button
              className={tab === "login" ? "active" : ""}
              onClick={() => setTab("login")}
            >
              Login
            </button>

            <button
              className={tab === "register" ? "active" : ""}
              onClick={() => setTab("register")}
            >
              Register
            </button>
          </div>

          {/* MESSAGE */}
          {/* {message && <p className="success">{message}</p>} */}

          {/* LOGIN */}
          {tab === "login" && (
            <form onSubmit={handleLoginSubmit}>
              <input
                type="text"
                placeholder="Username"
                value={loginData.username}
                onChange={(e) =>
                  setLoginData({ ...loginData, username: e.target.value })
                }
                required
              />

              <input
                type="password"
                placeholder="Password"
                value={loginData.password}
                onChange={(e) =>
                  setLoginData({ ...loginData, password: e.target.value })
                }
                required
              />

              {error && <p className="error">{error}</p>}

              <button type="submit" className="primaryBtn">
                Login
              </button>
            </form>
          )}

          {/* REGISTER */}
          {tab === "register" && (
            <form onSubmit={handleSignupSubmit}>

              <input
                type="text"
                placeholder="Name"
                value={signupData.name}
                onChange={(e) =>
                  setSignupData({ ...signupData, name: e.target.value })
                }
                required
              />

                <input
                  type="text"
                  placeholder="Username"
                  value={signupData.username}
                  onChange={(e) =>
                    setSignupData({ ...signupData, username: e.target.value })
                  }
                  required
                />

              <input
                type="password"
                placeholder="Password"
                value={signupData.password}
                onChange={(e) => 
                  setSignupData({ ...signupData, password: e.target.value })
                }
                required
              />

              {error && <p className="error">{error}</p>}

              <button type="submit" className="primaryBtn">
                Register
              </button>
            </form>
          )}

        </div>
      </div>
    </div>
  );
};

export default Authentication;