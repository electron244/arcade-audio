import { BrowserRouter, Routes, Route } from "react-router-dom";
import { PlayerProvider } from "./context/PlayerContext";
import Sidebar from "./components/Sidebar";
import BottomNav from "./components/BottomNav";
import PlayerBar from "./components/PlayerBar";
import NowPlayingSheet from "./components/NowPlayingSheet";
import Home from "./pages/Home";
import Search from "./pages/Search";
import Library from "./pages/Library";
import "./App.css";

export default function App() {
  return (
    <PlayerProvider>
      <BrowserRouter>
        <div className="app-shell">
          <Sidebar />
          <main className="app-main">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/search" element={<Search />} />
              <Route path="/library" element={<Library />} />
            </Routes>
          </main>
          <PlayerBar />
          <BottomNav />
          <NowPlayingSheet />
        </div>
      </BrowserRouter>
    </PlayerProvider>
  );
}
