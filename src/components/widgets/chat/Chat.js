import React, { useEffect, useRef } from 'react';
import { Paper, TextField, Button, Divider } from '@material-ui/core';
import AudioRecorder from '../util/AudioRecorder';

export default function Chat() {
  const [messages, setMessages] = React.useState([]);
  const [inputValue, setInputValue] = React.useState('');
  const messagesEndRef = useRef(null);

  const handleInputChange = (event) => {
    setInputValue(event.target.value);
  };

  const handleSendMessage = () => {
    if (inputValue.trim()) {
      const newMessage = { id: messages.length + 1, type: 'user', text: inputValue };
      setMessages([...messages, newMessage]);
      simulateBotResponse(inputValue);
      setInputValue('');
    }
  };

  const simulateBotResponse = (userInput) => {
    const botMessage = { id: messages.length + 2, type: 'bot', text: `Echo: ${userInput}` };
    setTimeout(() => setMessages(prevMessages => [...prevMessages, botMessage]), 1000);
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <Paper elevation={3} style={{ padding: '20px', margin: '20px auto', display: 'flex', flexDirection: 'column', minHeight: '90vh', maxWidth: '1200px' }}>
      <div style={{ flexGrow: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column-reverse' }}>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {messages.map(message => (
            <div key={message.id} style={{
              textAlign: message.type === 'user' ? 'right' : 'left',
              border: '1px solid #ddd',
              margin: '5px',
              padding: '10px',
              borderRadius: '10px',
              backgroundColor: message.type === 'user' ? '#f0f0f0' : '#e0e0e0'
            }}>
              <p dangerouslySetInnerHTML={{ __html: message.text.replace(/\n/g, '<br/>') }}></p>
            </div>
          ))}
        </div>
        <div ref={messagesEndRef} />
      </div>
      <Divider style={{ backgroundColor: 'gray', width: '100%', margin: 10, marginBottom: 16 }} />
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <TextField
          fullWidth
          variant="outlined"
          value={inputValue}
          onChange={handleInputChange}
          placeholder="Type your message..."
          multiline
          style={{ marginRight: '10px', flexGrow: 1 }}
          onKeyPress={(event) => {
            if (event.key === 'Enter' && event.shiftKey) {
                setInputValue(inputValue + '\n');
                event.preventDefault();
            } else if (event.key === 'Enter') {
                handleSendMessage();
                event.preventDefault();
            }
          }}
        />
        <Button variant="contained" color="primary" onClick={handleSendMessage}>
          Send
        </Button>
      </div>
    </Paper>
  );
}