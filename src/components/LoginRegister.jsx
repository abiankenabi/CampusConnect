import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser, registerUser } from "../services/api";
import "../styles/Auth.css";

export default function LoginRegister() {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });

  const [registerData, setRegisterData] = useState({
    name: "",
    studentId: "",
    email: "",
    department: "CSE",
    password: "",
    terms: false,
  });

  function switchForm(login) {
    setIsLogin(login);
    setMessage("");
    setMessageType("");
  }

  async function handleLogin(e) {
    e.preventDefault();
    setMessage("Logging in...");
    setMessageType("");
    
    try {
      const user = await loginUser(loginData.email, loginData.password);
      
      setMessageType("success");
      
      if (user.role === "admin") {
        setMessage("Welcome Admin!");
      } else {
        setMessage(`Welcome back, ${user.name}!`);
      }

      // TODO: Once you build the Home/Dashboard page, uncomment this to redirect:
      // setTimeout(() => navigate("/home"), 1000);
      
    } catch (error) {
      setMessage(error.message);
      setMessageType("error");
    }
  }

  async function handleRegister(e) {
    e.preventDefault();
    setMessage("");
    setMessageType("");

    // 1. Frontend Validation
    if (!registerData.email.toLowerCase().endsWith("@ulab.edu.bd")) {
      setMessage("Please use your university email (@ulab.edu.bd).");
      setMessageType("error");
      return;
    }

    if (registerData.password.length < 6) {
      setMessage("Password must contain at least 6 characters.");
      setMessageType("error");
      return;
    }

    if (!registerData.terms) {
      setMessage("Please agree to the Terms and Conditions.");
      setMessageType("error");
      return;
    }

    // 2. Send data to the fake backend (api.js)
    try {
      await registerUser(registerData);
      setMessage("Registration successful! You can now log in.");
      setMessageType("success");
      
      // Switch to login form and pre-fill the email
      setLoginData({ ...loginData, email: registerData.email });
      setIsLogin(true);
      
      // Clear the register form
      setRegisterData({
        name: "",
        studentId: "",
        email: "",
        department: "CSE",
        password: "",
        terms: false,
      });

    } catch (error) {
      setMessage(error.message);
      setMessageType("error");
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">

        <div className="auth-header">
          <h1>Campus Connect</h1>
          <p>ULAB</p>
        </div>

        <div className="auth-tabs">
          <button
            type="button"
            className={isLogin ? "active" : ""}
            onClick={() => switchForm(true)}
          >
            Log In
          </button>

          <button
            type="button"
            className={!isLogin ? "active" : ""}
            onClick={() => switchForm(false)}
          >
            Create Account
          </button>
        </div>

        {isLogin ? (

          <form onSubmit={handleLogin}>

            <h2>Welcome</h2>
            <p className="form-description">
              Log in to your account
            </p>

            <label>University Email</label>
            <input
              type="email"
              placeholder="name@ulab.edu.bd"
              required
              value={loginData.email}
              onChange={(e) =>
                setLoginData({
                  ...loginData,
                  email: e.target.value,
                })
              }
            />

            <label>Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              required
              value={loginData.password}
              onChange={(e) =>
                setLoginData({
                  ...loginData,
                  password: e.target.value,
                })
              }
            />

            <button type="submit" className="auth-submit">
              Log In
            </button>

          </form>

        ) : (

          <form onSubmit={handleRegister}>

            <h2>Create Your Account</h2>
            <p className="form-description">
              Join your community
            </p>

            <label>Full Name</label>
            <input
              type="text"
              placeholder="Enter your full name"
              required
              value={registerData.name}
              onChange={(e) =>
                setRegisterData({
                  ...registerData,
                  name: e.target.value,
                })
              }
            />

            <label>Student ID</label>
            <input
              type="text"
              placeholder="Enter your student ID"
              required
              value={registerData.studentId}
              onChange={(e) =>
                setRegisterData({
                  ...registerData,
                  studentId: e.target.value,
                })
              }
            />

            <label>University Email</label>
            <input
              type="email"
              placeholder="name@ulab.edu.bd"
              required
              value={registerData.email}
              onChange={(e) =>
                setRegisterData({
                  ...registerData,
                  email: e.target.value,
                })
              }
            />

            <label>Department</label>
            <select
              value={registerData.department}
              onChange={(e) =>
                setRegisterData({
                  ...registerData,
                  department: e.target.value,
                })
              }
            >
              <option value="CSE">CSE</option>
              <option value="EEE">EEE</option>
              <option value="BBA">BBA</option>
              <option value="English">English</option>
              <option value="MSJ">MSJ</option>
              <option value="ESS">ESS</option>
              <option value="Bangla">Bangla</option>
             
            </select>

            <label>Password</label>
            <input
              type="password"
              placeholder="At least 6 characters"
              minLength={6}
              required
              value={registerData.password}
              onChange={(e) =>
                setRegisterData({
                  ...registerData,
                  password: e.target.value,
                })
              }
            />

            <label className="terms">
              <input
                type="checkbox"
                checked={registerData.terms}
                onChange={(e) =>
                  setRegisterData({
                    ...registerData,
                    terms: e.target.checked,
                  })
                }
              />
              <span>I agree to the Terms and Conditions</span>
            </label>

            <button type="submit" className="auth-submit">
              Create Account
            </button>

          </form>
        )}

        {message && (
          <p className={`auth-message ${messageType}`}>
            {message}
          </p>
        )}

        <p className="auth-footer">
          Campus Connect ULAB 
        </p>

      </div>
    </div>
  );
}