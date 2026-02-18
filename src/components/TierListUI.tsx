import { useState, type PropsWithChildren } from "react";
import wasteBasket from "../assets/wasteBasket.svg";
import wasteBasketOpen from "../assets/wasteBasketOpen.svg";
import useCachedObjectURL from "../lib/ObjectURL";
import {
  createItem,
  deleteItem,
  deleteTier,
  updateItem,
  updateTier,
  useSettings,
  type Tier,
  type TierItem,
} from "../lib/dexieDB";
import PopOver from "./PopOver";

interface TierUIProps extends PropsWithChildren {
  tier: Tier | undefined;
}
export function TierUI({ tier, children: itemCards }: TierUIProps) {
  if (!tier) return;
  return (
    <div
      className="flex p-2 rounded "
      style={{ background: tier.color, color: tier.textColor }}
    >
      <div className="flex-1/6 flex flex-col items-center border-r">
        <input
          type="text"
          className="w-full flex-1 text-center font-bold cursor-move text-2xl"
          value={tier.name}
          onChange={(e) => {
            const name = e.currentTarget.value;
            updateTier(tier.id, { name });
          }}
        />
        <div className="flex flex-1 space-x-2">
          <input
            type="color"
            value={tier.color.slice(0, 7)}
            onChange={async (e) => {
              const color = e.currentTarget.value;
              await updateTier(tier.id, { color });
            }}
            className="size-10"
          />
          <input
            type="color"
            value={tier.textColor.slice(0, 7)}
            onChange={async (e) => {
              const textColor = e.currentTarget.value;
              await updateTier(tier.id, { textColor });
            }}
            className="size-10"
          />
        </div>
      </div>
      <div className="flex-5/6 flex items-center space-x-2 px-2 overflow-x-auto">
        {itemCards}
      </div>
    </div>
  );
}

interface ItemUIProps {
  item: TierItem | undefined;
}
export function ItemUI({ item }: ItemUIProps) {
  const { getURL } = useCachedObjectURL();
  const settings = useSettings();
  const imageURL = getURL(item?.image);
  if (!item || !settings) return;
  const { minItemSize, maxItemSize, idealItemSize } = settings;
  return (
    <div
      className="border rounded p-2 relative aspect-square"
      style={{
        width: `min(max(${idealItemSize}vw,${minItemSize}px),${maxItemSize}px)`,
        color: item.color,
        fontSize: item.fontSize,
      }}
    >
      <div
        className="size-full bg-cover bg-center flex flex-col items-center justify-center"
        style={{
          backgroundImage: `url(${imageURL})`,
        }}
      >
        <textarea
          className="w-full h-fit my-auto text-center font-bold cursor-alias overflow-hiddenu"
          value={item.name}
          onChange={async (e) => {
            const name = e.currentTarget.value;
            await updateItem(item.id, { name });
          }}
        />
        <PopOver
          className="absolute top-1 right-1 rounded"
          containerClassName="flex flex-col items-end right-0"
          logoClassName="w-10"
          style={{ backgroundColor: "#ffffff80" }}
        >
          <input
            type="color"
            value={item.color.slice(0, 7)}
            className="w-full aspect-square"
            onChange={async (e) => {
              const color = e.currentTarget.value;
              await updateItem(item.id, { color });
            }}
          />
          <input
            type="number"
            value={item.fontSize}
            className="w-full! text-base!"
            onChange={async (e) => {
              const fontSize = e.currentTarget.valueAsNumber;
              await updateItem(item.id, { fontSize });
            }}
          />
        </PopOver>
      </div>
    </div>
  );
}

interface BenchUIProps extends PropsWithChildren {
  tierListIndex: number;
}

export function BenchUI({ children: benchItems, tierListIndex }: BenchUIProps) {
  const settings = useSettings();
  if (!settings) return;
  const { minItemSize, maxItemSize, idealItemSize } = settings;
  return (
    <div
      className="grid place-items-center p-5"
      style={{ gridTemplateColumns: "5fr 1fr" }}
    >
      <div className="size-full flex flex-wrap space-x-2 space-y-2">
        {benchItems}
      </div>
      <div
        className="flex flex-col items-center justify-center size-full"
        style={{
          width: `min(max(${idealItemSize}vw,${minItemSize}px),${maxItemSize}px)`,
        }}
      >
        <button onClick={() => createItem(tierListIndex)} className=" button">
          Create Item
        </button>
        <WasteBasket />
      </div>
    </div>
  );
}

function WasteBasket() {
  const [dragOver, setDragOver] = useState(false);
  return (
    <img
      draggable={false}
      src={dragOver ? wasteBasketOpen : wasteBasket}
      className="select-none w-1/2"
      onDragStart={(e) => e.preventDefault()}
      onDragOver={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        setDragOver(false);
        e.stopPropagation();
        const itemId = parseInt(e.dataTransfer.getData("plain/text/itemId"));
        if (!isNaN(itemId)) {
          deleteItem(itemId);
          return;
        }
        const tierId = parseInt(e.dataTransfer.getData("plain/text/tierId"));
        if (!isNaN(tierId)) deleteTier(tierId);
      }}
    />
  );
}
