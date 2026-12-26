import { useEffect, useRef } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { MotionConfig, motion } from "framer-motion";
import { UIProvider } from "./context/UIContext";
import { LibraryProvider } from "./context/LibraryContext";
import { PlayerProvider } from "./context/PlayerContext";
import Sidebar from "./components/Sidebar";
import BottomNav from "./components/BottomNav";
import PlayerBar from "./components/PlayerBar";
import NowPlayingSheet from "./components/NowPlayingSheet";
import Dialogs from "./components/Dialogs";
import Home from "./pages/Home";
import Search from "./pages/Search";
import Library from "./pages/Library";
import Playlist from "./pages/Playlist";
import "./App.css";

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <UIProvider>
          <LibraryProvider>
            <PlayerProvider>
              <div className="app-shell">
                <Sidebar />
                <Pages />
                <PlayerBar />
                <BottomNav />
                <NowPlayingSheet />
                <Dialogs />
              </div>
            </PlayerProvider>
          </LibraryProvider>
        </UIProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}

function Pages() {
  const location = useLocation();
  const mainRef = useRef(null);

  useEffect(() => {
    mainRef.current.scrollTop = 0;
  }, [location.pathname]);

  return (
    <main className="app-main" ref={mainRef}>
      <motion.div key={location.pathname} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2, ease: "easeOut" }}>
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<Search />} />
          <Route path="/library" element={<Library />} />
          <Route path="/library/:id" element={<Playlist />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </motion.div>
    </main>
  );
}
