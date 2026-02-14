import { useState } from "react";
import About from "./About";
import Settings from "./Settings";

const modalMap = { settings: <Settings />, about: <About /> };

export default function useModal() {
  const [modalKey, setModal] = useState<keyof typeof modalMap | null>(null);
  function Modal() {
    if (!modalKey) return;
    return (
      <div
        className="fixed top-0 left-0 h-screen w-screen backdrop-blur-xs flex justify-center"
        onClick={(e) => {
          if (e.currentTarget === e.target) setModal(null);
        }}
      >
        {modalMap[modalKey]}
      </div>
    );
  }

  return { setModal, Modal };
}
