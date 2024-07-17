// src/AudioRecorder.js

import React, { useState, useRef } from 'react';
import { Button, Container, Typography } from '@material-ui/core';
import { Mic, Stop } from '@material-ui/icons';

const AudioRecorder = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [audioURL, setAudioURL] = useState('');
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  const handleStartRecording = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaRecorderRef.current = new MediaRecorder(stream);
    mediaRecorderRef.current.ondataavailable = (event) => {
      audioChunksRef.current.push(event.data);
    };
    mediaRecorderRef.current.onstop = () => {
      const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
      const audioUrl = URL.createObjectURL(audioBlob);
      setAudioURL(audioUrl);
      audioChunksRef.current = [];
    };
    mediaRecorderRef.current.start();
    setIsRecording(true);
  };

  const handleStopRecording = () => {
    mediaRecorderRef.current.stop();
    setIsRecording(false);
  };

  return (
    <Container>
      <Typography variant="h4" gutterBottom>
        Audio Recorder
      </Typography>
      <Button
        variant="contained"
        color={isRecording ? 'secondary' : 'primary'}
        startIcon={isRecording ? <Stop /> : <Mic />}
        onClick={isRecording ? handleStopRecording : handleStartRecording}
      >
        {isRecording ? 'Stop Recording' : 'Start Recording'}
      </Button>
      {audioURL && (
        <div>
          <Typography variant="h6" gutterBottom>
            Recorded Audio:
          </Typography>
          <audio controls src={audioURL}></audio>
        </div>
      )}
    </Container>
  );
};

export default AudioRecorder;