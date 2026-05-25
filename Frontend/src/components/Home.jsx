import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import { NotificationContext } from '../contexts/NotificationContext';
import Navbar from './Navbar';
import "./Home.css"
import withAuth from '../utils/withAuth'; 

const Home = () => {
  const { userData } = useContext(AuthContext);
  const { show } = useContext(NotificationContext);
  const navigate = useNavigate();
  const [roomId, setRoomId] = useState('');
  const [callHistory, setCallHistory] = useState([
    { id: 'room-123', when: 'Today, 10:30' },
    { id: 'team-sync', when: 'Yesterday, 16:00' },
  ]);

  const [showSchedule, setShowSchedule] = useState(false);
  const [scheduleTitle, setScheduleTitle] = useState('');
  const [scheduleWhen, setScheduleWhen] = useState('');
  

  const handleConnect = () => {
    if (!roomId) {
      show('Please enter a room id or name', 'warning');
      return;
    }
    // navigate to VideoMeet route which expects a param under /room/:url
    navigate(`/room/${roomId}`);
  };

  const handleRejoin = (id) => {
    setRoomId(id);
    navigate(`/room/${id}`);
  };

  const handleDeleteHistory = (id) => {
    setCallHistory(h => h.filter(c => c.id !== id));
    show('Removed from history', 'info');
  };

  const handleShareScreen = () => {
    show('Screen sharing not implemented', 'info');
  };
  const manageContacts = () => {
    show('Contact management not implemented', 'info');
  };
  const manageSettings = () => {
    show('Settings management not implemented ', 'info');
  };

  const handleScheduleSubmit = (e) => {
    e.preventDefault();
    if (!scheduleTitle || !scheduleWhen) {
      show('Please provide title and time', 'warning');
      return;
    }
    const id = scheduleTitle.toLowerCase().replace(/\s+/g, '-');
    const entry = { id, when: scheduleWhen };
    setCallHistory(h => [entry, ...h]);
    setShowSchedule(false);
    setScheduleTitle('');
    setScheduleWhen('');
    show('Meeting scheduled', 'success');
  };

  return (
    <div className='home'>
      <Navbar />
      <div className="home-body">
        <div className="welcome">
          <h1>Welcome{userData? `, ${userData}` : ''}!</h1>
          <p>You are now logged in. Start or join a meeting from the dashboard.</p>
        </div>

        <section className="quick-connect">
          <h2>Quick Connect</h2>
          <div className="connect-row">
            <input
              className="connect-input"
              placeholder="Enter room name or id"
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
            />
            <button className="btn primary" onClick={handleConnect}>Create Room</button>
            <button className="btn" onClick={() => { setRoomId(''); show('Cleared input', 'info'); }}>Clear</button>
          </div>
        </section>

        <section className="call-history">
          <h2>Call History</h2>
          <div className="history-list">
            {callHistory.length === 0 && <div className="muted">No recent calls</div>}
            {callHistory.map(c => (
              <div key={c.id} className="history-card">
                <div>
                  <div className="history-id">{c.id}</div>
                  <div className="history-when">{c.when}</div>
                </div>
                <div className="history-actions">
                  <button className="btn small" onClick={() => handleRejoin(c.id)}>Rejoin</button>
                  <button className="btn small danger" onClick={() => handleDeleteHistory(c.id)}>Remove</button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="more-features">
          <h2>More</h2>
          <div className="features-row">
            <button className="btn" onClick={() => setShowSchedule(s => !s)}>Schedule a meeting</button>
            <button className="btn" onClick={handleShareScreen}>Share screen</button>
            {/* <button className="btn" onClick={() => navigate('/contacts')}>Manage contacts</button>
            <button className="btn" onClick={() => navigate('/settings')}>Settings</button> */}

            <button className="btn" onClick={manageContacts}>Manage contacts</button>
            <button className="btn" onClick={manageSettings}>Settings</button>
          </div>

          {showSchedule && (
            <form className="schedule-form" onSubmit={handleScheduleSubmit}>
              <input placeholder="Title" value={scheduleTitle} onChange={(e) => setScheduleTitle(e.target.value)} />
              <input placeholder="When (e.g. Tomorrow 9AM)" value={scheduleWhen} onChange={(e) => setScheduleWhen(e.target.value)} />
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn primary" type="submit">Save</button>
                <button className="btn" type="button" onClick={() => setShowSchedule(false)}>Cancel</button>
              </div>
            </form>
          )}
        </section>
      </div>
    </div>
  );
};



export default withAuth(Home)
