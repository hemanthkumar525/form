import React, { useState, useRef, useEffect } from 'react';
import { Mic, Square, Play, Trash2 } from './Icons';

interface VoiceRecorderProps {
  onRecordingComplete: (blob: Blob) => void;
  maxDuration?: number;
}

export const VoiceRecorder: React.FC<VoiceRecorderProps> = ({ onRecordingComplete, maxDuration = 60 }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [audioURL, setAudioURL] = useState<string | null>(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(audioBlob);
        setAudioURL(url);
        onRecordingComplete(audioBlob);
        stream.getTracks().forEach(track => track.stop()); // Stop mic usage
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);

      timerRef.current = window.setInterval(() => {
        setRecordingTime(prev => {
          if (prev >= maxDuration) {
            stopRecording();
            return prev;
          }
          return prev + 1;
        });
      }, 1000);

    } catch (error) {
      console.error("Error accessing microphone:", error);
      alert("Could not access microphone. Please check permissions.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const deleteRecording = () => {
    setAudioURL(null);
    setRecordingTime(0);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col items-center gap-4 p-6 bg-slate-50 rounded-xl border-2 border-dashed border-slate-300 transition-all hover:border-indigo-400">
      
      {!audioURL ? (
        <div className="flex flex-col items-center gap-2">
          {isRecording ? (
            <div className="flex flex-col items-center animate-pulse">
               <span className="text-red-500 font-bold text-xl mb-2">{formatTime(recordingTime)} / {formatTime(maxDuration)}</span>
               <button 
                onClick={stopRecording}
                className="w-16 h-16 rounded-full bg-red-500 flex items-center justify-center hover:bg-red-600 shadow-lg transition-transform hover:scale-105"
              >
                <Square className="w-6 h-6 text-white fill-current" />
              </button>
              <span className="text-sm text-slate-500 mt-2">Tap to stop</span>
            </div>
          ) : (
            <div className="flex flex-col items-center">
               <button 
                onClick={startRecording}
                className="w-16 h-16 rounded-full bg-indigo-600 flex items-center justify-center hover:bg-indigo-700 shadow-lg transition-transform hover:scale-105"
              >
                <Mic className="w-8 h-8 text-white" />
              </button>
              <span className="text-sm text-slate-500 mt-2">Tap to record answer</span>
            </div>
          )}
        </div>
      ) : (
        <div className="w-full flex items-center gap-4 bg-white p-4 rounded-lg shadow-sm border border-slate-200">
           <button 
             onClick={() => new Audio(audioURL).play()}
             className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 hover:bg-indigo-200"
           >
             <Play className="w-5 h-5 fill-current" />
           </button>
           <div className="flex-1 h-1 bg-slate-200 rounded-full overflow-hidden">
             <div className="h-full bg-indigo-500 w-full" />
           </div>
           <span className="text-xs font-mono text-slate-500">{formatTime(recordingTime)}</span>
           <button 
             onClick={deleteRecording}
             className="text-slate-400 hover:text-red-500 transition-colors"
           >
             <Trash2 className="w-5 h-5" />
           </button>
        </div>
      )}
    </div>
  );
};