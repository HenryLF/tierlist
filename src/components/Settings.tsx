import {
  clearDatabase,
  exportDatabase,
  importDatabase,
  updateSettings,
  useSettings,
} from "../lib/dexieDB";
import useFileInput from "../lib/useFileInput";

interface SettingsProps {}

export default function Settings({}: SettingsProps) {
  const settings = useSettings();
  const loadBackground = useFileInput((files) => {
    const backgroundImage = files?.item(0);
    updateSettings({ backgroundImage });
  }, "image/*");

  const importData = useFileInput((files) => {
    const data = files?.item(0);
    importDatabase(data);
  }, "application/json");

  if (!settings) return;
  return (
    <section className="m-auto flex flex-col items-center space-y-5 bg-white/60 p-5 rounded">
      <h1 className="text-2xl font-bold">Settings</h1>
      <div className="flex">
        <button onClick={exportDatabase} className="button">
          Export
        </button>
        <button onClick={importData} className="button">
          Import
        </button>
        <button
          onClick={() => {
            clearDatabase();
            window.location.assign("/");
          }}
          className="button"
        >
          Clear Data
        </button>
      </div>
      <div className="flex">
        <button onClick={loadBackground} className="button">
          Change Background
        </button>

        <button
          onClick={() => updateSettings({ backgroundImage: null })}
          className="button"
        >
          Clear Background
        </button>
      </div>
      <div className="border rounded p-2">
        <h2 className="underline">Item size:</h2>
        <div className="flex space-x-2">
          <span>
            <label htmlFor="minItemSize">Minimum :</label>
            <input
              name="minItemSize"
              type="number"
              value={settings.minItemSize}
              onChange={(e) => {
                const minItemSize = e.currentTarget.valueAsNumber;
                updateSettings({ minItemSize });
              }}
            />
            px
          </span>
          <span>
            <label htmlFor="idealItemSize">Ideal size :</label>
            <input
              name="idealItemSize"
              type="number"
              value={settings.idealItemSize}
              onChange={(e) => {
                const idealItemSize = e.currentTarget.valueAsNumber;
                updateSettings({ idealItemSize });
              }}
            />
            %
          </span>

          <span>
            <label htmlFor="idealItemSize">Maximum :</label>
            <input
              name="idealItemSize"
              type="number"
              value={settings.maxItemSize}
              onChange={(e) => {
                const maxItemSize = e.currentTarget.valueAsNumber;
                updateSettings({ maxItemSize });
              }}
            />
            px
          </span>
        </div>
      </div>
      <div className="flex items-center space-x-5">
        <label htmlFor="fontColor">Font color :</label>
        <input
          name="fontColor"
          type="color"
          value={settings.fontColor}
          onChange={(e) => {
            const fontColor = e.currentTarget.value;
            updateSettings({ fontColor });
          }}
        />
      </div>
    </section>
  );
}
