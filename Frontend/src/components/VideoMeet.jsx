import React, { useEffect, useRef, useState } from 'react'
import io from "socket.io-client";
import "./VideoMeet.css"
import VideoSection from './VideoSection';
import server from '../../environment.js';


const serverUrl = `${server}`;
const peerConnectionConfig = {
  'iceServers': [
    { 'urls': 'stun:stun.l.google.com:19302' }
  ]
};


const VideoMeet = () => {
  
    const connections = useRef({});
    var socketRef = useRef();  
    let socketIdRef = useRef(); 
    let localVideoRef = useRef(null); 
    let [videoAvailable, setVideoAvailable] = useState(true); 
    let [audioAvailable, setAudioAvailable] = useState(true); 
    let [video, setVideo] = useState(); 
    let [audio, setAudio] = useState(); 
    let [screen, setScreen] = useState(null);
    let [schreenAvailable, setScreenAvailable] = useState(false);
    let [messages, setMessages] = useState([]);
    let [message, setMessage] = useState("");
    // let [newMessage, setNewMessage] = useState(0);
    let [askForUsername, setAskForUsername] = useState(true);
    let [username, setUsername] = useState("");
    let [videos, setVideos] = useState([])
    let [cameraOn, setCameraOn] = useState(true);
    let [micOn, setMicOn] = useState(true);
    let [showChat, setShowChat] = useState(false);

 
    // This is for toggling camera on and off
    const toggleCamera = () => {
      const videoTrack = localVideoRef.current?.srcObject
        ?.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setCameraOn(videoTrack.enabled);
      }
    };
    // This is for toggling microphone on and off
    const toggleMic = () => {
      const audioTrack = localVideoRef.current?.srcObject
        ?.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setMicOn(audioTrack.enabled);
      }
    };

    let sendMessage = () => {
      socketRef.current.emit(
        "chat-message",
        {
          message: message,
          username: username
        }
      );
      setMessage("");
    }
    // handleEndCall 
    let handleEndCall = () =>{
      try {
        let tracks = localVideoRef.current.srcObject.getTracks()
        tracks.forEach((track) => track.stop())
        
      } catch (error) {  }
      window.location.href = "/home";
    }

   // This is for handling screen share
    const handleScreenShare = async () => {
      try {

        // Get screen stream
        const screenStream =
          await navigator.mediaDevices.getDisplayMedia({
            video: true,
            audio: true
          });

        // Get screen video track
        const screenTrack =
          screenStream.getVideoTracks()[0];

        // Show locally
        localVideoRef.current.srcObject = screenStream;

        // Replace track for all peers
        for (let id in connections.current) {

          const sender =
            connections.current[id]
              .getSenders()
              .find(
                (s) =>
                  s.track &&
                  s.track.kind === "video"
              );

          if (sender) {

            sender.replaceTrack(screenTrack);

          }

        }

        // Save screen stream
        setScreen(screenStream);

        // When user stops screen sharing
        screenTrack.onended = async () => {
          try {

            // Back to camera
            const cameraStream =
              await navigator.mediaDevices.getUserMedia({
                video: true,
                audio: true
              });
              // console.log("cameraStream : ", cameraStream);
            // Update local video
            localVideoRef.current.srcObject = cameraStream;
            window.localStream = cameraStream;
            // Replace back camera track
            const cameraTrack = cameraStream.getVideoTracks()[0];
            for (let id in connections.current) {
              const sender =
                connections.current[id]
                  .getSenders()
                  .find(
                    (s) =>
                      s.track &&
                      s.track.kind === "video"
                  );
              if (sender) {
                sender.replaceTrack(cameraTrack);
              }
            }
            setScreen(null);
          } catch (err) {
            // console.log(err);
            alert("Could not start camera");
            setVideoAvailable(false);

          }
        };
      } catch (err) {
        console.log(
          "Screen share error:",
          err
        );
      }
    };

    let getPermissions = async () => {
        try {
           // video Permission
            const videoPermission = await navigator.mediaDevices.getUserMedia({ video: true });    
            if (videoPermission) {
              setVideoAvailable(true)
            }else{
              setVideoAvailable(false)
            }
            // Audio Permission
            const audioPermission = await navigator.mediaDevices.getUserMedia({audio: true});
            if (audioPermission) {
              setAudioAvailable(true)
            }else{
              setAudioAvailable(false)
            }
            // Screen Share Support
            if (navigator.mediaDevices.getDisplayMedia) {
              setScreenAvailable(true)
            }else{
              setScreenAvailable(false)
            }
            // Main Stream
            if (videoPermission || audioPermission) {
              const userMediaStream = await navigator.mediaDevices.getUserMedia({video: videoAvailable, audio: audioAvailable})
                // console.log("videoAvailable :", videoAvailable);
                // console.log("audioAvailable :", audioAvailable);
              if (userMediaStream) {
                window.localStream = userMediaStream;
                if (localVideoRef.current) {
                  localVideoRef.current.srcObject = userMediaStream;
                };
              };
            };
        } catch (err) {
            // console.log("Error getting permissions:", err);
            alert("Please allow camera and microphone permissions to join the call.");
              setVideoAvailable(false);
              setAudioAvailable(false);
        }
    }

    useEffect(() => {
      getPermissions();
    }, []);

    // CLEANUP SOCKET
    useEffect(() => {
      const cleanup = () => {
        if (window.localStream) {
          window.localStream
            .getTracks()
            .forEach((track) => track.stop());
        }
      };
      window.addEventListener("beforeunload", cleanup);
      return () => {
        cleanup();
        window.removeEventListener(
          "beforeunload",
          cleanup
        );
      };
    }, []);

    let getUserMediaSuccess = (stream) => {
      try {
        window.localStream.getTracks().forEach(track => {
          track.stop();
        });
      } catch (error) {
        console.error("Error stopping local stream tracks:", error);
      }
      window.localStream = stream;
      localVideoRef.current.srcObject = stream;

      for (let id in connections.current) {
        if (id === socketIdRef.current) continue;

        const senders = connections.current[id].getSenders();

        window.localStream.getTracks().forEach((track) => {

          const alreadyAdded = senders.find(
            (sender) => sender.track && sender.track.kind === track.kind
          );

          if (!alreadyAdded) {
            connections.current[id].addTrack(track, window.localStream);
          }
        });
        connections.current[id].createOffer().then((description) => { 
          connections.current[id].setLocalDescription(description).then(() => {
            socketRef.current.emit("signal", id, JSON.stringify({"sdp": connections.current[id].localDescription}))
          }).catch(e => console.log(e))
        }).catch(e => console.log(e))
      }

      stream.getTracks().forEach(track =>  track.onended = () => {
          setVideo(false);
          setAudio(false);

          try {
            let tracks = localVideoRef.current.srcObject.getTracks();
            tracks.forEach(track => track.stop());
          } catch (error) {
            console.error("Error stopping stream tracks:", error);
          }

          // TODO : blackSlience
          let blackSlience = (...args) => new MediaStream([black(...args), silence()])
          window.localStream = blackSlience();
          localVideoRef.current.srcObject = window.localStream;


          for (let id in connections.current) {
            connections.current[id].createOffer().then((description) => {
              connections.current[id].setLocalDescription(description).then(() => {
                socketRef.current.emit("signal", id, JSON.stringify({"sdp": connections.current[id].localDescription}))
              }).catch(e => console.log(e))
            })
          }

        })

    }
    // creating silence
    let silence = () => {
      let ctx = new AudioContext();
      let oscillator = ctx.createOscillator();
      let dst = oscillator.connect(ctx.createMediaStreamDestination());
      oscillator.start();
      return Object.assign(dst.stream.getAudioTracks()[0], {enabled: false});
    }

    let black = ({width = 640, height = 480} = {}) => {
      let canvas = Object.assign(document.createElement("canvas"), {width, height});
      canvas.getContext("2d").fillRect(0, 0, width, height);
      let stream = canvas.captureStream();
      return Object.assign(stream.getVideoTracks()[0], {enabled: false});
    }

    let getUserMedia = () =>{
      if (video && videoAvailable || audio && audioAvailable) {
        navigator.mediaDevices.getUserMedia({video: video, audio: audio})
      //TODO : getUserMediaSuccess
        .then((stream) => { getUserMediaSuccess(stream) })
        .catch((e)=> console.log("this is getUserMedia : ",e))
      }else{
        try {
          let tracks = localVideoRef.current.srcObject.getTracks()
          tracks.forEach(track => {
            track.stop()
          });
        } catch (e) {
          console.log("else : ", e);
        }
      }
    }

    useEffect(()=>{
      if (video !== undefined && audio !== undefined) {
        getUserMedia()
      }
    }, [audio, video])
    

    //TODO : gotMessageFromServer
    let gotMessageFromServer = async (fromId, message) => {

    const signal = JSON.parse(message);

    // console.log("gotMessageFromServer", fromId, signal);

    if (fromId === socketIdRef.current) return;

    // CREATE CONNECTION IF NOT EXISTS
    if (!connections.current[fromId]) {

      connections.current[fromId] =
        new RTCPeerConnection(peerConnectionConfig);

      // ICE
      connections.current[fromId].onicecandidate = (event) => {

        if (event.candidate) {

          socketRef.current.emit(
            "signal",
            fromId,
            JSON.stringify({
              ice: event.candidate
            })
          );

        }

      };

      // TRACK
      connections.current[fromId].ontrack = (event) => {

        console.log("TRACK RECEIVED");

        const remoteStream = event.streams[0];

        setVideos((videos) => {

          const videoExists = videos.find(
            (video) => video.socketId === fromId
          );

          if (videoExists) {

            return videos.map((video) =>
              video.socketId === fromId
                ? { ...video, stream: remoteStream }
                : video
            );

          }

          return [
            ...videos,
            {
              socketId: fromId,
              stream: remoteStream
            }
          ];

        });

      };

      // ADD LOCAL TRACKS
      if (window.localStream) {

        window.localStream.getTracks().forEach((track) => {

          connections.current[fromId].addTrack(
            track,
            window.localStream
          );

        });

      }

    }


    // SDP
    if (signal.sdp) {

      await connections.current[fromId]
        .setRemoteDescription(
          new RTCSessionDescription(signal.sdp)
        );

      if (signal.sdp.type === "offer") {

        const description =
          await connections.current[fromId].createAnswer();

        await connections.current[fromId]
          .setLocalDescription(description);

        socketRef.current.emit(
          "signal",
          fromId,
          JSON.stringify({
            sdp: connections.current[fromId].localDescription
          })
        );
      }
    }


    // ICE
    if (signal.ice) {
      try {
        await connections.current[fromId]
          .addIceCandidate(
            new RTCIceCandidate(signal.ice)
          );
      } catch (e) {
        console.log(e);
      }
    }

};
    // TODO : addMessage
    let addMessage = ( data, socketIdSender) => {
      console.log("this is data: ",data);
      console.log("this is socketIdSender : ",socketIdSender);
      setMessages((prev) => [...prev, { sender: data.username, message: data.message, own: socketIdSender === socketIdRef.current}]);
    }

    let connectToSocketServer = () => { 
      if (socketRef.current) return;
      socketRef.current = io.connect(serverUrl, { transports: ["websocket"], secure: true });
      socketRef.current.on("signal", gotMessageFromServer)
      socketRef.current.on("room-full", () => {

        alert("Room is full! please create another Room");
        socketRef.current.disconnect();
        // check login
        const isLoggedIn = localStorage.getItem("token");
        if (isLoggedIn) {
          window.location.href = "/home";
        } else {
          window.location.href = "/";
        }
      });
      socketRef.current.on("connect", () => {
        // console.log("Connected to socket server with id:", socketRef.current.id);
        socketRef.current.emit("join-call", window.location.href); 
        socketIdRef.current = socketRef.current.id;

        socketRef.current.on("chat-message", addMessage);
        socketRef.current.on("user-left", (id) => {
          setVideos((videos) => videos.filter((video) => video.socketId !== id));
        });


        //TODO : user-joined
        socketRef.current.on("user-joined", (id, clients)=>{
          console.log("New User : ", clients);
          clients.forEach((socketListId) => {
            // DON'T CREATE AGAIN
            if (connections.current[socketListId]) return;
            // DON'T CONNECT TO SELF
            if (socketListId === socketIdRef.current) return;
            connections.current[socketListId] = new RTCPeerConnection(peerConnectionConfig)
            // Wait for their ice candidate 
            connections.current[socketListId].onicecandidate = (event) => {
              if (event.candidate !== null) {
                socketRef.current.emit("signal", socketListId, JSON.stringify({'ice': event.candidate}))
              }
            }
            // Wait for their video stream
            connections.current[socketListId].ontrack = (event) => {
            const remoteStream = event.streams[0];
            setVideos((prevVideos) => {
              const alreadyExists = prevVideos.some(
                (video) => video.socketId === socketListId
              );

              if (alreadyExists) {

                return prevVideos.map((video) =>
                  video.socketId === socketListId
                    ? { ...video, stream: remoteStream }
                    : video
                );
              }

              return [
                ...prevVideos,
                {
                  socketId: socketListId,
                  stream: remoteStream,
                },
              ];
            });
          };
            // Add the local video stream
            if (window.localStream !== undefined && window.localStream !== null) {
              window.localStream.getTracks().forEach((track) => {
                connections.current[socketListId].addTrack(track, window.localStream);
              });
            }else{
              //TODO : blackSlience
              let blackSlience = (...args) => new MediaStream([black(...args), silence()])
              window.localStream = blackSlience();
              window.localStream.getTracks().forEach((track) => {
                connections.current[socketListId].addTrack(track, window.localStream);
              });
            }
          });

          for (let id2 in connections.current) {
            // skip self
            if (id2 === socketIdRef.current) continue;

            try {

              // ADD TRACKS
              if (window.localStream) {
                window.localStream.getTracks().forEach((track) => {
                  const alreadyExists =
                    connections.current[id2]
                      .getSenders()
                      .find(
                        (sender) =>
                          sender.track &&
                          sender.track.kind === track.kind
                      );

                  if (!alreadyExists) {
                    connections.current[id2].addTrack(
                      track,
                      window.localStream
                    );
                  }
                });
              }

              // CREATE OFFER
              connections.current[id2]
                .createOffer()
                .then((description) => {
                  return connections.current[id2]
                    .setLocalDescription(description);
                })
                .then(() => {
                  socketRef.current.emit(
                    "signal",
                    id2,
                    JSON.stringify({
                      sdp: connections.current[id2].localDescription,
                    })
                  );
                })
                .catch((e) => console.log(e));
            } catch (error) {
              console.error(
                "Error adding tracks:",
                error
              );
            }
          }
        })
      });
    }
    

    let getMedia = () => {
      setVideo(videoAvailable);
      setAudio(audioAvailable);

      connectToSocketServer();
    }

    let connect = async () =>{
      if (!username.trim()) {
        alert("Please enter username");
        return;
      }
      setAskForUsername(false);
      getMedia();
    }  

  return (
    <div className='app-container'>
        {askForUsername === true ? 
        <div className='lobby-container'>
            {/* Local Video Preview */}
            <div className="video-preview">
              <video className='video' ref={localVideoRef} autoPlay muted playsInline/>
            </div>

            {/* Input Section */}
            <div className='username-container'>
              <input className='username-input' type="text" placeholder='Enter Your Username' value={username} onChange={(e) => setUsername(e.target.value)} />
              <button className='connect-btn' onClick={connect}>Connect</button>
            </div>
        </div> : <div className='meeting-container'>
                  {/* VIDEO SECTION */}
                  <VideoSection
                    localVideoRef={localVideoRef}
                    videos={videos}
                    showChat={showChat}
                    toggleMic={toggleMic}
                    toggleCamera={toggleCamera}
                    handleScreenShare={handleScreenShare}
                    micOn={micOn}
                    cameraOn={cameraOn}
                    screen={screen}
                    setShowChat={setShowChat}
                    handleEndCall={handleEndCall}
                  />

                  {/* CHAT PANEL  */}
                  {showChat && (
                    <div className='chat-panel'>

                      <div className='chat-header'>
                        <h3>Chat</h3>

                        <button
                          className='close-chat'
                          onClick={() => setShowChat(false)}
                        >
                          ✕
                        </button>
                      </div>
                     {/* chat Start box */}
                      <div className='chat-messages'>

                        {messages.length === 0 ? (

                          <p className='no-message'>
                            No messages yet
                          </p>

                        ) : (

                          messages
                            .filter((item) => item.message)
                            .map((item, index) => {

                              return (

                                <div
                                  className={
                                    item.own
                                      ? "message own"
                                      : "message"
                                  }
                                  key={index}
                                >

                                  <p style={{ fontSize: "9px", margin: "0px" }}>
                                    {item.sender}
                                  </p>

                                  <span>{item.message}</span>

                                </div>

                              );

                            })

                        )}

                      </div>
                     {/* chat end box*/}
                      <div className='chat-input-section'>
                        <input
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          type='text'
                          placeholder='Type message...'
                          autoComplete='off'
                          spellCheck={false}
                        />
                        <button title='Send' onClick={sendMessage} >Send</button>
                      </div>

                    </div>
                  )}

                </div>
    }
    </div>
    
  )
}

export default VideoMeet
