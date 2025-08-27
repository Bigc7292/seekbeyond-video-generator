
import React from 'react';
import { AppPage } from '../types';

interface SidebarProps {
  currentPage: AppPage;
  setPage: (page: AppPage) => void;
  onLogout: () => void;
}

const NavItem: React.FC<{
  label: string;
  page: AppPage;
  currentPage: AppPage;
  setPage: (page: AppPage) => void;
  children: React.ReactNode;
}> = ({ label, page, currentPage, setPage, children }) => {
  const isActive = currentPage === page;
  return (
    <button
      onClick={() => setPage(page)}
      className={`flex items-center w-full p-3 my-1 rounded-lg transition-colors duration-200 ${
        isActive
          ? 'bg-blue-800 text-white shadow-md'
          : 'text-gray-400 hover:bg-gray-700 hover:text-white'
      }`}
      aria-current={isActive ? 'page' : undefined}
    >
      {children}
      <span className="ml-3 font-medium">{label}</span>
    </button>
  );
};

export const Sidebar: React.FC<SidebarProps> = ({ currentPage, setPage, onLogout }) => {
  return (
    <aside className="w-64 min-h-screen bg-gray-800 bg-opacity-50 p-4 flex flex-col justify-between border-r border-gray-700">
      <div>
        <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-yellow-400">
                Seek Beyond Realty
            </h1>
            <p className="text-xs text-blue-200">AI Video Suite</p>
        </div>
        <nav>
          <ul>
            <li>
              <NavItem
                label="Generate Video"
                page={AppPage.VIDEO_CREATION}
                currentPage={currentPage}
                setPage={setPage}
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>
              </NavItem>
            </li>
            <li>
              <NavItem
                label="Create Project"
                page={AppPage.PROJECT_SELECTION}
                currentPage={currentPage}
                setPage={setPage}
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
              </NavItem>
            </li>
          </ul>
        </nav>
      </div>
      <div>
        <button
          onClick={onLogout}
          className="flex items-center w-full p-3 rounded-lg text-gray-400 hover:bg-red-800 hover:text-white transition-colors duration-200"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
          <span className="ml-3 font-medium">Logout</span>
        </button>
      </div>
    </aside>
  );
};
