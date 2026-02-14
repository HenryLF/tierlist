import { useEffect, useMemo, useState } from "react";
import useModal from "./components/Modals";
import TierList from "./components/TierListGrid";
import {
  createTierList,
  updateTierList,
  useSettings,
  useTierListLabel,
} from "./lib/dexieDB";
import useCachedObjectURL, { useObjectURL } from "./lib/ObjectURL";

function App() {
  const listLabel = useTierListLabel();
  const settings = useSettings();
  const [currentIndex, setCurrentIndex] = useState<number>(1);
  const listName = useMemo(
    () => listLabel?.find(({ id }) => id === currentIndex)?.name,
    [currentIndex, listLabel],
  );
  const { Modal, setModal } = useModal();
  const { revokeAll } = useCachedObjectURL();
  const url = useObjectURL(settings?.backgroundImage);
  useEffect(() => {
    document.body.style.backgroundImage = `url(${url})`;
    document.body.style.color = settings?.fontColor ?? "#000";
  }, [url, settings?.fontColor]);

  useEffect(() => {
    revokeAll();
  }, [currentIndex]);

  if (!listLabel || !settings) return;
  return (
    <>
      <header
        className="grid p-1 w-full place-items-center"
        style={{ gridTemplateColumns: "1fr 2fr 1fr" }}
      >
        <div>
          <select
            onChange={(e) => {
              const val = parseInt(e.currentTarget.value);
              if (!isNaN(val)) setCurrentIndex(val);
            }}
            value={currentIndex}
          >
            {listLabel?.map(({ name, id }, key) => (
              <option key={key} value={id}>
                {name}
              </option>
            ))}
          </select>
          <button
            className="button"
            onClick={async () => {
              const index = await createTierList();
              console.log(index)
              setCurrentIndex(index);
            }}
          >
            New tier list
          </button>
        </div>
        <input
          type="text"
          value={listName}
          className="text-xl text-center w-full"
          onChange={(e) => {
            const name = e.currentTarget.value;
            updateTierList(currentIndex, { name });
          }}
        />
        <div>
          <button className="button" onClick={() => setModal("settings")}>
            Settings
          </button>
          <button className="button" onClick={() => setModal("about")}>
            About
          </button>
        </div>
      </header>
      <TierList tierListIndex={currentIndex} />
      <Modal />
    </>
  );
}

export default App;
