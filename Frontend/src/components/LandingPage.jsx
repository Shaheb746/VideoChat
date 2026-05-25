import React, {useEffect} from 'react'
import '../App.css'
import { Link, useNavigate } from 'react-router-dom'
import videoCallIllustration from '../assets/video_call_illustration.png'
import Navbar from './Navbar'


const LandingPage = () => {

  const navigate = useNavigate();

  useEffect(() => {

    const token = localStorage.getItem("token");
    const user = localStorage.getItem("user");

    // Agar user logged in hote hue "/" open kare
    if (token) {

      // logout user
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      // optional:
      localStorage.clear();

      navigate("/");
      window.location.reload(); // Force reload to clear any cached data

    }

  }, []);

  let randomNum = Math.floor(Math.random() * 100000);

  return (
    <div className='landingPageContainer'>
      
      <Navbar/>

      <div className="body">
        
        <div className="left">
          <h1>
            Connect <span>Face to Face</span> <br />
            Anytime, Anywhere
          </h1>

          <p>
            High-quality video calls with zero hassle. Fast, secure and modern communication experience.
          </p>

          <div className="cta">
            <Link to="/auth" className="authBTN">
              Get Started
            </Link>

            <Link to={`/room/${randomNum}`} className="guestBTN">
              For Guset
            </Link>
          </div>
        </div>

        <div className="right glass">
          <img 
            src={videoCallIllustration}
            alt="Video Call" 
          />
        </div>

      </div>
    </div>
  )
}

export default LandingPage
