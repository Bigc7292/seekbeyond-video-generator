
import React, { useState } from 'react';
import { Project, ProjectContextFileMeta } from '../types';

interface ProjectSelectionPageProps {
  onProjectProceed: (project: Project, files: File[]) => void;
  projects: Project[];
}

export const ProjectSelectionPage: React.FC<ProjectSelectionPageProps> = ({ onProjectProceed, projects }) => {
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  // State for the "Create New" form
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [url, setUrl] = useState('');
  const [contextFiles, setContextFiles] = useState<File[]>([]);
  const [error, setError] = useState('');
  
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      setContextFiles(Array.from(event.target.files));
    }
  };

  const handleCreateAndProceed = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Project name is required.');
      return;
    }
    setError('');
    
    const newProject: Project = {
      id: `proj_${Date.now()}`,
      name,
      description,
      url,
      contextFilesMeta: contextFiles.map(f => ({ name: f.name, type: f.type, size: f.size })),
    };
    
    onProjectProceed(newProject, contextFiles);
  };
  
  const handleSelectAndProceed = () => {
      const selectedProject = projects.find(p => p.id === selectedProjectId);
      if (selectedProject) {
          // NOTE: Persisted files are not loaded from localStorage for security/complexity reasons.
          // The user needs to re-upload files if they want to add context to an existing project video.
          onProjectProceed(selectedProject, []); 
      }
  };
  
  return (
    <main className="mt-8 bg-gray-800 bg-opacity-50 backdrop-blur-sm rounded-2xl shadow-2xl p-6 sm:p-8 border border-gray-700">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 divide-y lg:divide-y-0 lg:divide-x divide-gray-700">
        
        {/* Section 1: Select Existing Project */}
        <div className="p-4">
          <h2 className="text-2xl font-bold text-blue-200 mb-4">Select Existing Project</h2>
          {projects.length > 0 ? (
            <div className="flex flex-col gap-3 max-h-96 overflow-y-auto pr-2">
              {projects.map(p => (
                <div 
                  key={p.id}
                  onClick={() => setSelectedProjectId(p.id)}
                  onKeyDown={(e) => e.key === 'Enter' && setSelectedProjectId(p.id)}
                  tabIndex={0}
                  className={`p-4 rounded-lg cursor-pointer transition-all border-2 ${selectedProjectId === p.id ? 'bg-blue-900 border-blue-500 ring-2 ring-blue-500' : 'bg-gray-900 border-gray-700 hover:border-blue-600'}`}
                >
                  <h3 className="font-semibold text-white">{p.name}</h3>
                  <p className="text-sm text-gray-400 truncate">{p.description || "No description"}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-500 mt-8">No projects created yet.</p>
          )}
          <button 
            onClick={handleSelectAndProceed} 
            disabled={!selectedProjectId}
            className="w-full px-8 py-3 mt-6 text-lg font-bold text-white bg-gradient-to-r from-yellow-600 to-yellow-500 rounded-lg shadow-lg hover:from-yellow-700 hover:to-yellow-600 transition-all duration-300 ease-in-out transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Continue with Selected Project
          </button>
        </div>
        
        {/* Section 2: Create New Project */}
        <div className="p-4 pt-8 lg:pt-4">
          <h2 className="text-2xl font-bold text-blue-200 mb-4">Or Create New Project</h2>
          <form onSubmit={handleCreateAndProceed} className="flex flex-col gap-4">
             <div>
                <label htmlFor="project-name" className="block text-sm font-medium text-gray-300 mb-1">Project Name*</label>
                <input type="text" id="project-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Binghatti Skyblade" className="w-full p-3 bg-gray-900 border-2 border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 text-white" required/>
             </div>
             <div>
                <label htmlFor="project-description" className="block text-sm font-medium text-gray-300 mb-1">Project Description</label>
                <textarea id="project-description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Detailed info about the property, amenities..." className="w-full h-24 p-3 bg-gray-900 border-2 border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 text-white" />
             </div>
             <div>
                <label htmlFor="project-url" className="block text-sm font-medium text-gray-300 mb-1">Property URL</label>
                <input type="url" id="project-url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://example.com/property-listing" className="w-full p-3 bg-gray-900 border-2 border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 text-white"/>
             </div>
             <div>
                <label htmlFor="context-files" className="block text-sm font-medium text-gray-300 mb-1">Upload Context Files</label>
                <input type="file" id="context-files" multiple onChange={handleFileChange} className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-800 file:text-blue-100 hover:file:bg-blue-700 cursor-pointer" accept=".txt,.pdf,.png,.jpg,.jpeg,.mp4,.mov,.webm" />
             </div>
             {contextFiles.length > 0 && (
                <ul className="text-xs text-gray-400 list-disc list-inside bg-gray-900 p-2 rounded-md">
                    {contextFiles.map(file => <li key={file.name} className="truncate">{file.name}</li>)}
                </ul>
             )}
             {error && <p className="text-sm text-red-400 text-center">{error}</p>}
             <button type="submit" className="w-full px-8 py-3 mt-4 text-lg font-bold text-white bg-gradient-to-r from-blue-600 to-blue-500 rounded-lg shadow-lg hover:from-blue-700 hover:to-blue-600 transition-all duration-300 ease-in-out transform hover:scale-105">
                Create & Continue
             </button>
          </form>
        </div>
      </div>
    </main>
  );
};
