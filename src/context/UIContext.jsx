import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";

const UIContext = createContext(null);

// Which dialog is open, the full-screen player, and short status messages.
export function UIProvider({ children }) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [dialog, setDialog] = useState(null);
  const [toast, setToast] = useState(null);
  const timer = useRef(null);

  const showToast = useCallback((text) => {
    clearTimeout(timer.current);
    setToast({ id: Date.now(), text });
    timer.current = setTimeout(() => setToast(null), 3200);
  }, []);

  const value = useMemo(
    () => ({
      sheetOpen,
      setSheetOpen,
      dialog,
      openSongMenu: (song) => setDialog({ type: "song", song }),
      openCreatePlaylist: (song = null) => setDialog({ type: "create", song }),
      openRenamePlaylist: (playlist) => setDialog({ type: "rename", playlist }),
      openDeletePlaylist: (playlist) => setDialog({ type: "delete", playlist }),
      openImport: () => setDialog({ type: "import" }),
      closeDialog: () => setDialog(null),
      toast,
      showToast,
    }),
    [sheetOpen, dialog, toast, showToast]
  );

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}

export function useUI() {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error("useUI must be used within UIProvider");
  return ctx;
}
