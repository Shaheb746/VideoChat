import React, { memo } from "react";
// import "./VideoMeet.css"

const VideoSection = memo(({
  localVideoRef,
  videos,
  showChat,
  toggleMic,
  toggleCamera,
  handleScreenShare,
  micOn,
  cameraOn,
  screen,
  setShowChat,
  handleEndCall
}) => {

  // console.log("VIDEO SECTION RENDER");

  return (
    <div className={`video-section ${showChat ? "shrink" : ""}`}>

      {/* Local Video */}
      <div className='local-small'>
        <video
          ref={localVideoRef}
          autoPlay
          muted
          playsInline
        />
      </div>

      {/* Remote Videos */}
      <div className='large-video'>
        {videos.map((video) => (
          <RemoteVideo
            key={video.socketId}
            stream={video.stream}
          />
        ))}
      </div>

      {/* Controls */}
      <div className='controls'>

        <button title='Mic' onClick={toggleMic}>
          {micOn
            ? <i className="bi bi-mic-fill"></i>
            : <i className="bi bi-mic-mute"></i>}
        </button>

        <button title='Camera' onClick={toggleCamera}>
          {cameraOn
            ? <i className="bi bi-camera-video-fill"></i>
            : <i className="bi bi-camera-video-off"></i>}
        </button>

        <button
          title='Screen Share'
          onClick={handleScreenShare}
        >
          {screen
            ? <i className="bi bi-display-fill"></i>
            : <i className="bi bi-display"></i>}
        </button>

        <button
          title='Chat'
          onClick={() => setShowChat(!showChat)}
        >
          <i className="bi bi-chat-dots-fill"></i>
        </button>

        <button
          title="Leave"
          style={{ backgroundColor: "#dc2626" }}
          onClick={handleEndCall}
        >
            Leave
        </button>

      </div>
    </div>
  );
});

export default VideoSection;



const RemoteVideo = ({ stream }) => {

  const videoRef = React.useRef();

  React.useEffect(() => {

    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }

  }, [stream]);

  return (
    <div className='remote-video'>
      <video
        ref={videoRef}
        autoPlay
        playsInline
      />
    </div>
  );
};