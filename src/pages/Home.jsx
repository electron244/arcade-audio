import { useState } from "react";
import { usePlayer } from "../context/PlayerContext";
import { useLibrary } from "../context/LibraryContext";
import { searchPreviews, trendingSongs } from "../services/onlineMusic";
import { favouriteArtist, withoutOwned } from "../utils/taste";
import { useAsync } from "../utils/useAsync";
import { useOnline } from "../utils/useOnline";
import { formatTime } from "../utils/formatTime";
import TrackArt from "../components/TrackArt";
import LikeButton from "../components/LikeButton";
import SeekBar from "../components/SeekBar";
import SongCards from "../components/SongCards";
import SongList from "../components/SongList";
import Icon from "../components/Icon";
import "./Home.css";

export default function Home() {
  const { current, upNext, isPlaying, buffering, togglePlay, jumpTo } = usePlayer();
  const { songs, everything, recent, liked } = useLibrary();
  const online = useOnline();

  // Picked once per visit so suggestions don't jump around while you listen.
  const [artist] = useState(() => favouriteArtist(songs, recent, liked));
  const trending = useAsync("trending", () => trendingSongs(null, 8));
  const similar = useAsync(artist, () => searchPreviews(artist, 24));
  const suggestions = withoutOwned(similar.data, everything).slice(0, 8);

  return (
    <div className="page home-page">
      <div className="home-topbar">
        <h1 className="pixel-font">Welcome Back, Sidharth</h1>
        <span className={"status-pill" + (online ? "" : " offline")}>● Status: {online ? "Online" : "Offline"}</span>
      </div>

      <div className="home-hero-row">
        <div className="pixel-panel hero-card">
          <div className="hero-art">
            <TrackArt song={current} size={140} />
            <button type="button" className="hero-play-overlay" onClick={togglePlay} disabled={!current.id} aria-label={isPlaying ? "Pause" : "Play"}>
              <Icon name={isPlaying ? "pause" : "play"} />
            </button>
          </div>
          <span className="now-playing-tag">{!isPlaying ? "Ready" : buffering ? "Loading" : "Now Playing"}</span>
          <h2>{current.title}</h2>
          <p>{current.artist}</p>
          <SeekBar timesClassName="hero-times" />
          <LikeButton song={current} className="pixel-icon-btn hero-like" />
        </div>

        <div className="pixel-panel up-next-card">
          <h3>Up Next</h3>
          {upNext.length === 0 ? (
            <p className="up-next-empty">That's the end of the queue. Pick another song to keep going.</p>
          ) : (
            <ul className="up-next-list">
              {upNext.slice(0, 5).map(({ pos, song }) => (
                <li key={pos}>
                  <button type="button" className="up-next-item" onClick={() => jumpTo(pos)} aria-label={`Play ${song.title} by ${song.artist}`}>
                    <TrackArt song={song} size={40} />
                    <span className="up-next-meta">
                      <span className="up-next-title">{song.title}</span>
                      <span className="up-next-artist">{song.artist}</span>
                    </span>
                    <span className="up-next-time">{song.duration ? formatTime(song.duration) : ""}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <h3 className="section-title">Recommended Blocks</h3>
      {trending.status === "done" && trending.data.length ? (
        <SongCards songs={trending.data} />
      ) : (
        <SongList songs={[]} state={trending} empty="No trending songs right now." />
      )}

      {suggestions.length > 0 && (
        <section className="home-section">
          <h3 className="section-title">More {artist}</h3>
          <p className="section-note">30-second previews</p>
          <SongCards songs={suggestions} />
        </section>
      )}
    </div>
  );
}
