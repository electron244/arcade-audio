import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLibrary } from "../context/LibraryContext";
import { useUI } from "../context/UIContext";
import { readPlaylist } from "../utils/spotifyCsv";
import { countLabel } from "../utils/countLabel";
import { Modal } from "./Modal";

const sameSongs = (a, b) => a.length === b.length && a.every((s, i) => s.id === b[i].id);

async function readFiles(files) {
  const found = [];
  const skipped = [];
  for (const file of files) {
    const playlist = await file
      .text()
      .then((text) => readPlaylist(file.name, text))
      .catch(() => null);
    if (!playlist?.songs.length) skipped.push(`${file.name}: no songs in this file`);
    else if (found.some((p) => p.name === playlist.name && sameSongs(p.songs, playlist.songs))) {
      skipped.push(`${file.name}: same playlist twice`);
    } else found.push({ ...playlist, file: file.name, chosen: true });
  }
  return { found, skipped };
}

export default function ImportDialog() {
  const { importPlaylists } = useLibrary();
  const { closeDialog, showToast } = useUI();
  const navigate = useNavigate();
  const [result, setResult] = useState(null);
  const chosen = result?.found.filter((p) => p.chosen) ?? [];
  const unavailable = result?.found.reduce((n, p) => n + p.unavailable, 0) ?? 0;

  async function onPick(e) {
    const files = [...e.target.files];
    e.target.value = ""; // lets the same file be picked again
    if (files.length) setResult(await readFiles(files));
  }

  function toggle(file) {
    setResult((r) => ({ ...r, found: r.found.map((p) => (p.file === file ? { ...p, chosen: !p.chosen } : p)) }));
  }

  function onImport() {
    importPlaylists(chosen);
    showToast(`Imported ${chosen.length} ${chosen.length === 1 ? "playlist" : "playlists"}`);
    closeDialog();
    navigate("/library");
  }

  return (
    <Modal title="Import from Spotify">
      {!result && (
        <p className="modal-text">
          Export your playlists at{" "}
          <a href="https://exportify.app/" target="_blank" rel="noreferrer">
            exportify.app
          </a>
          , then choose the CSV files here. You can pick several at once.
        </p>
      )}

      {result && result.found.length > 0 && (
        <div className="modal-list">
          {result.found.map((p) => (
            <label key={p.file} className="modal-item import-item">
              <input type="checkbox" checked={p.chosen} onChange={() => toggle(p.file)} />
              <span className="modal-item-name">{p.name}</span>
              <span className="modal-item-note">{countLabel(p.songs.length)}</span>
            </label>
          ))}
        </div>
      )}

      {result && (
        <div className="import-notes" role="status">
          {!result.found.length && <p>None of these files has a song list. Choose the CSV files from Exportify.</p>}
          {unavailable > 0 && (
            <p>
              Left out {unavailable} {unavailable === 1 ? "entry" : "entries"} that Spotify no longer has.
            </p>
          )}
          {result.skipped.map((note) => (
            <p key={note}>Skipped {note}</p>
          ))}
        </div>
      )}

      <div className="modal-actions">
        <label className={"pixel-btn file-btn" + (chosen.length ? " ghost" : "")}>
          {result ? "Choose again" : "Choose CSV files"}
          <input type="file" accept=".csv,text/csv" multiple onChange={onPick} />
        </label>
        {result?.found.length > 0 && (
          <button type="button" className="pixel-btn" onClick={onImport} disabled={!chosen.length}>
            Import
          </button>
        )}
      </div>
    </Modal>
  );
}
