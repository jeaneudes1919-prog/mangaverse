import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import TopBar from './components/TopBar'; // <--- 1. IMPORT DE LA TOPBAR

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import SocialFeed from './pages/SocialFeed';
import Marketplace from './pages/Marketplace';
import ClanHub from './pages/ClanHub';
import StreamingPortal from './pages/StreamingPortal';
import AethelAwakening from './pages/AethelAwakening';
import GroupDetail from './pages/GroupDetail';
import Profile from './pages/Profile';
import GroupsPage from './pages/GroupsPage';
import FriendsPage from './pages/FriendsPage'; // <--- 2. NOUVELLE PAGE UNIQUE
import ChatPage from './pages/ChatPages'; // <--- 3. PAGE DE MESSAGERIE
import Awaken from './pages/Awaken'; // <--- 4. PAGE D'AWAKENING

function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <Router>
          {/* Conteneur Principal avec gestion du Thème */}
          <div className="bg-skin-base min-h-screen text-skin-text transition-colors duration-500">
            <Routes>
              {/* Routes Publiques */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Routes Protégées */}
              <Route path="/*" element={
                <ProtectedRoute>
                  <div className="flex flex-col lg:flex-row min-h-screen relative">

                    {/* BARRE DE NAVIGATION (Gauche) */}
                    <Navbar />

                    {/* BARRE DE NOTIFICATIONS (Haut Droite) */}
                    <TopBar />

                    {/* CONTENU PRINCIPAL */}
                    <main className="flex-1 lg:ml-64 p-4 lg:p-10 transition-all pt-20 lg:pt-10">
                      <div className="max-w-[1400px] mx-auto">
                        <Routes>
                          {/* Général */}
                          <Route path="/dashboard" element={<Dashboard />} />
                          <Route path="/feed" element={<SocialFeed />} />
                          <Route path="/awaken" element={<Awaken />} />

                          {/* Social & Profils */}
                          <Route path="/profile/:id" element={<Profile />} />
                          <Route path="/groups" element={<GroupsPage />} />
                          <Route path="/groups/:id" element={<GroupDetail />} />
                          <Route path="/friends" element={<FriendsPage />} /> {/* <--- Route unique */}
                          <Route path="/chat" element={<ChatPage />} />      {/* Page de base (Inbox) */}
                          <Route path="/chat/:id" element={<ChatPage />} /> {/* Discussion spécifique */}


                          {/* Archégyre (Gamers) */}
                          <Route path="/market" element={<Marketplace />} />
                          <Route path="/clan" element={<ClanHub />} />
                          <Route path="/streaming" element={<StreamingPortal />} />
                          <Route path="/awaken" element={<AethelAwakening />} />

                          {/* Redirection par défaut */}
                          <Route path="*" element={<Navigate to="/feed" replace />} />
                        </Routes>
                      </div>
                    </main>
                  </div>
                </ProtectedRoute>
              } />
            </Routes>
          </div>
        </Router>
      </ThemeProvider>
    </AuthProvider>
  );
}

export default App;