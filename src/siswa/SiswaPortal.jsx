import { useEffect, useState } from "react";
import LoginSiswa from "./LoginSiswa";
import DashboardSiswa from "./DashboardSiswa";

const STORAGE_KEY = "edugame_siswa";

export default function SiswaPortal() {
  const [siswa, setSiswa] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const syncStorage = () => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        setSiswa(raw ? JSON.parse(raw) : null);
      } catch {
        setSiswa(null);
      }
    };
    window.addEventListener("storage", syncStorage);
    return () => window.removeEventListener("storage", syncStorage);
  }, []);

  if (!siswa) {
    return <LoginSiswa onLoginSuccess={setSiswa} />;
  }

  return (
    <DashboardSiswa
      siswa={siswa}
      onLogout={() => setSiswa(null)}
    />
  );
}