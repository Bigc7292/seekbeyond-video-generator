
import React, { useState, useCallback, useEffect } from 'react';
import { Header } from './components/Header';
import { CustomizationPanel } from './components/CustomizationPanel';
import { AvatarSelection } from './components/AvatarSelection';
import { StatusDisplay } from './components/StatusDisplay';
import { VideoPlayer } from './components/VideoPlayer';
import { ProjectSelectionPage } from './components/ProjectSelectionPage';
import { GenerationState, AppStatus, CustomizationOptions, AppPage, ImagePart, Project } from './types';
import { generateAvatars, refinePrompt, generateVideo, pollVideoStatus } from './services/geminiService';
import type { Operation, GenerateVideosResponse } from '@google/genai';

const POLLING_INTERVAL = 10000; // 10 seconds

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      resolve(result.split(',')[1]);
    };
    reader.onerror = error => reject(error);
  });
};

const LoginPage: React.FC<{ onLogin: (email: string) => void }> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.includes('@') && password.length > 0) {
      setError('');
      onLogin(email);
    } else {
      setError('Please enter a valid email and password.');
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <Header />
      <main className="mt-8 bg-gray-800 bg-opacity-50 backdrop-blur-sm rounded-2xl shadow-2xl p-8 border border-gray-700">
        <h2 className="text-2xl font-bold text-center text-blue-200 mb-6">Team Member Login</h2>
        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-1">Email Address</label>
            <input
              type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com"
              className="w-full p-3 bg-gray-900 border-2 border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-white" required
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-1">Password</label>
            <input
              type="password" id="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••"
              className="w-full p-3 bg-gray-900 border-2 border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-white" required
            />
          </div>
          {error && <p className="text-sm text-red-400 text-center">{error}</p>}
          <button type="submit" className="w-full px-8 py-3 mt-4 text-lg font-bold text-white bg-gradient-to-r from-blue-600 to-blue-500 rounded-lg shadow-lg hover:from-blue-700 hover:to-blue-600 transition-all duration-300 ease-in-out transform hover:scale-105">
            Log In
          </button>
        </form>
      </main>
    </div>
  );
};

const App: React.FC = () => {
  const [page, setPage] = useState<AppPage>(AppPage.LOGIN);
  const [userEmail, setUserEmail] = useState<string>('');
  
  // Project data
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [activeContextFiles, setActiveContextFiles] = useState<File[]>([]);

  // Avatar data
  const [selectedAvatar, setSelectedAvatar] = useState<string | null>(null);
  const [avatars, setAvatars] = useState<string[]>([]);
  const [avatarStatus, setAvatarStatus] = useState<AppStatus>({ state: GenerationState.IDLE, message: '' });
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [customizationOptions, setCustomizationOptions] = useState<CustomizationOptions>({
    clothing: 'A professional blue business suit',
    hairstyle: 'Long, dark hair in a professional bun',
  });
  
  // Video generation data
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [videoError, setVideoError] = useState<string | null>(null);
  const [videoStatus, setVideoStatus] = useState<AppStatus>({ state: GenerationState.IDLE, message: 'Ready to generate your video.' });
  const [refinedPrompt, setRefinedPrompt] = useState<string>('');
  const [operation, setOperation] = useState<Operation<GenerateVideosResponse> | null>(null);

  useEffect(() => {
    try {
      const savedProjects = localStorage.getItem('sbr-projects');
      if (savedProjects) setProjects(JSON.parse(savedProjects));
    } catch (error) { console.error("Failed to load projects", error); }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('sbr-projects', JSON.stringify(projects));
    } catch (error) { console.error("Failed to save projects", error); }
  }, [projects]);
  
  const handleLogin = (email: string) => {
    setUserEmail(email.split('@')[0]);
    setPage(AppPage.PROJECT_SELECTION);
  };
  
  const handleLogout = () => {
    setUserEmail('');
    setPage(AppPage.LOGIN);
    // Full reset
    setActiveProject(null);
    setActiveContextFiles([]);
    setSelectedAvatar(null);
    setAvatars([]);
    setVideoUrl(null);
    setVideoStatus({ state: GenerationState.IDLE, message: 'Ready.' });
    setAvatarStatus({ state: GenerationState.IDLE, message: '' });
  };
  
  const handleProjectProceed = (project: Project, files: File[]) => {
    // Check if it's a new project
    if (!projects.find(p => p.id === project.id)) {
      setProjects(prev => [...prev, project]);
    }
    setActiveProject(project);
    setActiveContextFiles(files);
    setPage(AppPage.AVATAR_CREATION);
  };

  const handleGenerateAvatars = useCallback(async () => {
    setAvatarError(null);
    setAvatarStatus({ state: GenerationState.GENERATING_AVATARS, message: 'Generating avatar concepts...' });
    try {
      const generatedAvatars = await generateAvatars(customizationOptions);
      setAvatars(generatedAvatars);
      setAvatarStatus({ state: GenerationState.IDLE, message: '' });
      setPage(AppPage.AVATAR_SELECTION);
    } catch (e: any) {
      console.error(e);
      setAvatarError(`An error occurred while generating avatars: ${e.message}`);
      setAvatarStatus({ state: GenerationState.ERROR, message: 'Failed to generate avatars.' });
    }
  }, [customizationOptions]);
  
  const handleAvatarSelected = (avatarBase64: string) => {
    setSelectedAvatar(avatarBase64);
    setPage(AppPage.VIDEO_CREATION);
  };
  
  const processContext = async (): Promise<{ contextText: string; contextImages: ImagePart[] }> => {
    let contextText = `Project Name: ${activeProject?.name}\nProject URL: ${activeProject?.url}\n\n`;
    const contextImages: ImagePart[] = [];

    for (const file of activeContextFiles) {
      if (file.type.startsWith('image/')) {
        try {
          const base64Data = await fileToBase64(file);
          contextImages.push({ inlineData: { data: base64Data, mimeType: file.type } });
          contextText += `Reference to an uploaded image named "${file.name}".\n`;
        } catch (e) {
          contextText += `Reference to unreadable image file: "${file.name}"\n`;
        }
      } else if (file.type === 'text/plain') {
        try {
          const text = await file.text();
          contextText += `Content from file "${file.name}":\n${text}\n\n`;
        } catch (e) {
          contextText += `Reference to unreadable text file: "${file.name}"\n`;
        }
      } else {
        contextText += `Reference to a file: "${file.name}"\n`;
      }
    }
    return { contextText, contextImages };
  };

  const handleGenerateVideo = useCallback(async (script: string, musicMood: string) => {
    if (!selectedAvatar || !activeProject) {
      setVideoError("An avatar and project must be selected.");
      setVideoStatus({ state: GenerationState.ERROR, message: "Avatar or project not selected." });
      return;
    }

    setVideoError(null);
    setVideoUrl(null);
    setRefinedPrompt('');
    setVideoStatus({ state: GenerationState.REFINING, message: 'Refining your prompt...' });

    try {
      const { contextText, contextImages } = await processContext();
      const fullScript = `Project Description: ${activeProject.description}\n\nNarration Script: ${script}`;
      const prompt = await refinePrompt(fullScript, musicMood, contextText, contextImages);
      setRefinedPrompt(prompt);
      setVideoStatus({ state: GenerationState.GENERATING, message: 'Sending request to the video model...' });

      const startOperation = await generateVideo(prompt, selectedAvatar);
      setOperation(startOperation);
      setVideoStatus({ state: GenerationState.POLLING, message: 'Video generation in progress...' });

      const poll = async (op: Operation<GenerateVideosResponse>) => {
        try {
          const updatedOp = await pollVideoStatus(op);
          setOperation(updatedOp);
          if (updatedOp.done) {
            const videoUri = updatedOp.response?.generatedVideos?.[0]?.video?.uri;
            if (videoUri) {
              setVideoUrl(`${videoUri}&key=${process.env.API_KEY}`);
              setVideoStatus({ state: GenerationState.SUCCESS, message: 'Video generation complete!' });
            } else {
              throw new Error('Video generation finished, but no video URL was found.');
            }
          } else {
            setTimeout(() => poll(updatedOp), POLLING_INTERVAL);
          }
        } catch (e: any) {
           setVideoError(`An error occurred during polling: ${e.message}`);
           setVideoStatus({ state: GenerationState.ERROR, message: 'Failed to get video status.' });
        }
      };
      setTimeout(() => poll(startOperation), POLLING_INTERVAL);
    } catch (e: any) {
      setVideoError(`An error occurred: ${e.message}`);
      setVideoStatus({ state: GenerationState.ERROR, message: 'Failed to generate video.' });
    }
  }, [selectedAvatar, activeProject, activeContextFiles]);

  const handleCustomizationPanelGenerate = useCallback((
    scriptOrOptions: string | CustomizationOptions,
    musicMood?: string
  ) => {
    if (typeof scriptOrOptions === 'string') {
      handleGenerateVideo(scriptOrOptions, musicMood || '');
    } else {
      handleGenerateAvatars();
    }
  }, [handleGenerateVideo, handleGenerateAvatars]);
  
  const startNewVideo = () => {
    setPage(AppPage.PROJECT_SELECTION);
    setActiveProject(null);
    setActiveContextFiles([]);
    setSelectedAvatar(null);
    setAvatars([]);
    setVideoUrl(null);
    setVideoError(null);
    setVideoStatus({ state: GenerationState.IDLE, message: 'Ready.' });
    setAvatarError(null);
    setAvatarStatus({ state: GenerationState.IDLE, message: '' });
  };
  
  const renderPage = () => {
    switch (page) {
      case AppPage.LOGIN:
        return <LoginPage onLogin={handleLogin} />;
      
      case AppPage.PROJECT_SELECTION:
        return (
          <div className="w-full max-w-4xl mx-auto">
             <Header welcomeUser={userEmail} onLogout={handleLogout}/>
             <ProjectSelectionPage onProjectProceed={handleProjectProceed} projects={projects} />
          </div>
        );
        
      case AppPage.AVATAR_CREATION:
        return (
          <div className="w-full max-w-4xl mx-auto">
             <Header welcomeUser={userEmail} onLogout={handleLogout}/>
             <main className="mt-8 bg-gray-800 bg-opacity-50 backdrop-blur-sm rounded-2xl shadow-2xl p-6 sm:p-8 border border-gray-700">
                <CustomizationPanel
                    mode="avatar"
                    isLoading={avatarStatus.state === GenerationState.GENERATING_AVATARS}
                    onGenerate={handleCustomizationPanelGenerate}
                    customizationOptions={customizationOptions}
                    setCustomizationOptions={setCustomizationOptions}
                />
                <StatusDisplay status={avatarStatus} error={avatarError} refinedPrompt={null}/>
             </main>
          </div>
        );
        
      case AppPage.AVATAR_SELECTION:
        return (
            <div className="w-full max-w-4xl mx-auto">
                <Header welcomeUser={userEmail} onLogout={handleLogout}/>
                <main className="mt-8 bg-gray-800 bg-opacity-50 backdrop-blur-sm rounded-2xl shadow-2xl p-6 sm:p-8 border border-gray-700">
                    <AvatarSelection avatars={avatars} onSaveAndContinue={handleAvatarSelected} />
                </main>
            </div>
        );
        
      case AppPage.VIDEO_CREATION:
        return (
            <div className="w-full max-w-4xl mx-auto">
                <Header welcomeUser={userEmail} onLogout={handleLogout}/>
                <main className="mt-8 bg-gray-800 bg-opacity-50 backdrop-blur-sm rounded-2xl shadow-2xl p-6 sm:p-8 border border-gray-700">
                    {videoUrl && videoStatus.state === GenerationState.SUCCESS ? (
                        <VideoPlayer videoUrl={videoUrl} onReset={startNewVideo} />
                    ) : (
                        <>
                          <CustomizationPanel
                            mode="video"
                            isLoading={videoStatus.state === GenerationState.REFINING || videoStatus.state === GenerationState.GENERATING || videoStatus.state === GenerationState.POLLING}
                            onGenerate={handleCustomizationPanelGenerate}
                            activeProject={activeProject}
                            selectedAvatar={selectedAvatar}
                          />
                          <StatusDisplay status={videoStatus} error={videoError} refinedPrompt={refinedPrompt}/>
                        </>
                    )}
                </main>
            </div>
        );
        
      default:
        return <LoginPage onLogin={handleLogin} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans flex items-center justify-center p-4">
      {renderPage()}
    </div>
  );
};

export default App;
