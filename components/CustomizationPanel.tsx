
import React, { useState, useRef, useEffect } from 'react';
import { CustomizationOptions, Project } from '../types';

// Type definitions for the Web Speech API
interface SpeechRecognitionAlternative {
  readonly transcript: string;
  readonly confidence: number;
}
interface SpeechRecognitionResult {
  readonly isFinal: boolean;
  readonly length: number;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
}
interface SpeechRecognitionResultList {
  readonly length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}
interface SpeechRecognitionEvent extends Event {
  readonly resultIndex: number;
  readonly results: SpeechRecognitionResultList;
}
interface SpeechRecognitionErrorEvent extends Event {
  readonly error: string;
  readonly message: string;
}
interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onend: (() => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onstart: (() => void) | null;
  start(): void;
  stop(): void;
}

declare global {
  interface Window {
    SpeechRecognition: { new(): SpeechRecognition };
    webkitSpeechRecognition: { new(): SpeechRecognition };
  }
}

interface CustomizationPanelProps {
  mode: 'avatar' | 'video';
  isLoading: boolean;
  // A bit of a union type here for the onGenerate prop
  onGenerate: (scriptOrOptions: string | CustomizationOptions, musicMood?: string) => void;
  
  // Avatar Mode Props
  customizationOptions?: CustomizationOptions;
  setCustomizationOptions?: (options: CustomizationOptions) => void;
  
  // Video Mode Props
  activeProject?: Project | null;
  selectedAvatar?: string | null;
}

const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
const recognitionSupported = !!SpeechRecognitionAPI;

export const CustomizationPanel: React.FC<CustomizationPanelProps> = ({
  mode,
  isLoading,
  onGenerate,
  customizationOptions,
  setCustomizationOptions,
  activeProject,
  selectedAvatar,
}) => {
  // State specific to video mode
  const [script, setScript] = useState('');
  const [musicMood, setMusicMood] = useState('');

  const [isRecording, setIsRecording] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  const handleOptionChange = (field: keyof CustomizationOptions, value: string) => {
    setCustomizationOptions?.({ ...customizationOptions!, [field]: value });
  };

  const handleGenerateClick = () => {
    if (mode === 'avatar' && customizationOptions) {
        onGenerate(customizationOptions);
    } else if (mode === 'video') {
        onGenerate(script, musicMood);
    }
  }
  
  const handleToggleRecording = () => {
    if (!recognitionSupported) {
      alert("Sorry, your browser doesn't support speech recognition.");
      return;
    }

    if (isRecording) {
      recognitionRef.current?.stop();
    } else {
      const recognition = new SpeechRecognitionAPI();
      recognitionRef.current = recognition;
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onstart = () => setIsRecording(true);
      recognition.onend = () => setIsRecording(false);
      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        if (event.error !== 'no-speech') {
          alert(`Speech recognition error: ${event.error}`);
        }
        setIsRecording(false);
      };

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setScript((prevScript) => (prevScript ? prevScript + ' ' : '') + transcript);
      };
      
      recognition.start();
    }
  };

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const isButtonDisabled = isLoading || (mode === 'video' && !script.trim());

  return (
    <div className="flex flex-col gap-6">
      {/* Influencer Section (Avatar Mode) */}
      {mode === 'avatar' && customizationOptions && (
        <div>
          <h3 className="text-xl font-semibold text-blue-200 mb-3 border-b border-gray-700 pb-2">Create Your Digital Influencer</h3>
          <p className="text-sm text-gray-400 mb-4">Define the style of the avatar you want to generate. You'll get to choose from several variations.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="clothing" className="block text-sm font-medium text-gray-300 mb-1">
                Clothing Style
              </label>
              <input
                type="text"
                id="clothing"
                value={customizationOptions.clothing}
                onChange={(e) => handleOptionChange('clothing', e.target.value)}
                placeholder="e.g., A professional blue business suit"
                className="w-full p-2 bg-gray-900 border border-gray-600 rounded-md focus:ring-1 focus:ring-blue-500"
                disabled={isLoading}
                aria-label="Influencer Clothing Style"
              />
            </div>
            <div>
              <label htmlFor="hairstyle" className="block text-sm font-medium text-gray-300 mb-1">
                Hairstyle
              </label>
              <input
                type="text"
                id="hairstyle"
                value={customizationOptions.hairstyle}
                onChange={(e) => handleOptionChange('hairstyle', e.target.value)}
                placeholder="e.g., Long, dark hair in a professional bun"
                className="w-full p-2 bg-gray-900 border border-gray-600 rounded-md focus:ring-1 focus:ring-blue-500"
                disabled={isLoading}
                aria-label="Influencer Hairstyle"
              />
            </div>
          </div>
        </div>
      )}

      {/* Video Creation Section */}
      {mode === 'video' && (
        <>
            <div className="bg-gray-900 p-4 rounded-lg border border-gray-700 flex items-center gap-4">
                {selectedAvatar && (
                    <img src={`data:image/jpeg;base64,${selectedAvatar}`} alt="Selected Avatar" className="w-16 h-16 rounded-full object-cover border-2 border-blue-400"/>
                )}
                <div>
                    <h3 className="text-lg font-semibold text-blue-200">Project: {activeProject?.name || 'N/A'}</h3>
                    <p className="text-sm text-gray-400 truncate max-w-sm">{activeProject?.description || 'No description'}</p>
                </div>
            </div>
            <div>
                <div className="flex justify-between items-center mb-2">
                    <label htmlFor="prompt-input" className="block text-lg font-semibold text-blue-200">
                    1. Write the Video Script (This will be the narration)
                    </label>
                    <button
                    type="button"
                    onClick={handleToggleRecording}
                    disabled={!recognitionSupported || isLoading}
                    title={recognitionSupported ? (isRecording ? "Stop recording" : "Start voice input") : "Voice input not supported"}
                    className={`p-2 rounded-full transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${isRecording ? 'bg-red-600 text-white animate-pulse' : 'bg-blue-800 text-blue-100 hover:bg-blue-700'}`}
                    aria-label={isRecording ? 'Stop recording' : 'Start recording'}
                    >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M7 4a3 3 0 016 0v6a3 3 0 11-6 0V4zm5 2.5a.5.5 0 01-1 0V4a2 2 0 10-4 0v2.5a.5.5 0 01-1 0V4a3 3 0 016 0v2.5zM10 12a4 4 0 004-4h-1.5a2.5 2.5 0 01-5 0H6a4 4 0 004 4zm-3.5 1.5a.5.5 0 000 1h7a.5.5 0 000-1h-7z" clipRule="evenodd"></path></svg>
                    </button>
                </div>
                <textarea
                    id="prompt-input"
                    value={script}
                    onChange={(e) => setScript(e.target.value)}
                    placeholder="e.g., Welcome to Binghatti Skyblade, where luxury meets innovation..."
                    className="w-full h-32 p-4 bg-gray-900 border-2 border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-white placeholder-gray-500"
                    disabled={isLoading}
                    aria-label="Video Scene Description"
                />
            </div>
            <div>
                <label htmlFor="music-mood" className="block text-lg font-semibold text-blue-200 mb-2">
                    2. Describe the Background Music Mood
                </label>
                <input
                    type="text"
                    id="music-mood"
                    value={musicMood}
                    onChange={(e) => setMusicMood(e.target.value)}
                    placeholder="e.g., Upbeat and motivational"
                    className="w-full p-3 bg-gray-900 border-2 border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-white"
                    disabled={isLoading}
                    aria-label="Background Music Mood"
                />
            </div>
        </>
      )}
      
      <button
        onClick={handleGenerateClick}
        disabled={isButtonDisabled}
        className="w-full sm:w-auto self-center px-8 py-3 mt-4 text-lg font-bold text-white bg-gradient-to-r from-blue-600 to-blue-500 rounded-lg shadow-lg hover:from-blue-700 hover:to-blue-600 transition-all duration-300 ease-in-out transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100"
      >
        {mode === 'avatar' 
            ? (isLoading ? 'Generating...' : 'Generate Avatars ✨') 
            : (isLoading ? 'Generating...' : '✨ Generate Video')
        }
      </button>
    </div>
  );
};
