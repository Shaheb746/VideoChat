import React from "react";
import { useNavigate } from "react-router-dom";
import "./Docs.css";

const steps = [
  {
    id: 1,
    title: "Landing Page",
    desc: "Users can register, login, or continue as a guest from the landing page.",
    image: "/images/landing.png",
  },
  {
    id: 2,
    title: "Register / Login",
    desc: "Create a new account or login for a personalized experience.",
    image: "/images/register.png",
  },
  {
    id: 3,
    title: "Dashboard",
    desc: "Create meeting rooms, manage meeting history, and rejoin previous sessions.",
    image: "/images/dashboard.png",
  },
  {
    id: 4,
    title: "Enter Username",
    desc: "Choose your username before entering the meeting room.",
    image: "/images/enterUserName.png",
  },
  {
    id: 5,
    title: "Meeting Room",
    desc: "Use camera, microphone, screen sharing, live chat, and meeting controls.",
    image: "/images/meeting.png",
  },
  {
    id: 6,
    title: "Share Meeting Link",
    desc: "Copy and share the meeting URL so others can join instantly.",
    image: "/images/sendToOther.png",
  },
  {
    id: 7,
    title: "Chat & Collaboration",
    desc: "Communicate with participants using real-time chat during meetings.",
    image: "/images/meetingWithChat.png",
  },
];

const Docs = () => {
  const navigate = useNavigate();

  return (
    <div className="docs-page">

      {/* HEADER */}
      <header className="docs-header">
        <div>
          <h1>VideoChat Docs</h1>
          <p>Complete guide to use VideoChat platform</p>
        </div>

        <button
          className="back-btn"
          onClick={() => navigate("/")}
        >
          Back Home
        </button>
      </header>

      {/* INTRO */}
      <section className="docs-intro">
        <h2>How To Use VideoChat</h2>

        <p>
          This documentation helps users understand every
          feature of the VideoChat platform including room
          creation, authentication, chatting, video meetings,
          screen sharing and collaboration features.
        </p>
      </section>

      {/* STEPS */}
      <section className="steps-container">
        {steps.map((step) => (
          <div className="step-card" key={step.id}>

            {/* IMAGE */}
            <div className="step-image">
              <img
                src={step.image}
                alt={step.title}
              />
            </div>

            {/* CONTENT */}
            <div className="step-content">

              <div className="step-number">
                {step.id}
              </div>

              <h2>{step.title}</h2>

              <p>{step.desc}</p>

            </div>
          </div>
        ))}
      </section>

      {/* FOOTER */}
      <footer className="docs-footer">

        <div className="footer-top">

          <div className="footer-left">
            <h2>VideoChat App</h2>

            <p>
              Built using React, WebRTC and Socket.IO
              for real-time video communication and
              collaboration.
            </p>
          </div>

          <div className="footer-right">
            <h3>Connect With Me</h3>

            <div className="social-icons">

              <a
                href="https://github.com/Shaheb746/"
                target="_blank"
                rel="noreferrer"
              >
                <i className="bi bi-github"></i>
              </a>

              <a
                href="https://linkedin.com/in/md-shaheb-a506b624b/"
                target="_blank"
                rel="noreferrer"
              >
                <i className="bi bi-linkedin"></i>
              </a>

              <a href="mailto:mrshahab746@gmail.com">
                <i className="bi bi-envelope"></i>
              </a>

              <a
                href="https://x.com/_devMSA"
                target="_blank"
                rel="noreferrer"
              >
                <i className="bi bi-twitter-x"></i>
              </a>

            </div>
          </div>
        </div>

        <div className="footer-bottom">
          © 2026 VideoChat. Built with ❤️ by Shahab
        </div>

      </footer>

    </div>
  );
};

export default Docs;