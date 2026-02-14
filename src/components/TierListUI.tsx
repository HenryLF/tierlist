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
        <textarea
          className="w-full flex-1 text-center font-bold cursor-move"
          value={tier.name}
          onChange={(e) => {
            const name = e.currentTarget.value;
            updateTier(tier.id, { name });
          }}
        />
        <div className="flex flex-1 w-1/2 space-x-2">
          <input
            type="color"
            value={tier.color.slice(0, 7)}
            className="cursor-pointer border"
            onChange={async (e) => {
              const color = e.currentTarget.value;
              await updateTier(tier.id, { color });
            }}
          />
          <input
            type="color"
            value={tier.textColor.slice(0, 7)}
            className="cursor-pointer border"
            onChange={async (e) => {
              const textColor = e.currentTarget.value;
              await updateTier(tier.id, { textColor });
            }}
          />
        </div>
      </div>
      <div className="flex-5/6 flex items-center space-x-2 px-2 overflow-x-scroll">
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
  // console.log(item.)
  const { minItemSize, maxItemSize, idealItemSize } = settings;
  return (
    <div
      className="border rounded p-2 relative aspect-square"
      style={{
        width: `min(max(${idealItemSize}vw,${minItemSize}px),${maxItemSize}px)`,
        color: item.color,
      }}
    >
      <div
        className="size-full bg-cover bg-center flex flex-col items-center justify-center"
        style={{
          backgroundImage: `url(${imageURL})`,
        }}
      >
        <textarea
          className="w-full h-fit text-center font-bold cursor-alias"
          value={item.name}
          onChange={async (e) => {
            const name = e.currentTarget.value;
            await updateItem(item.id, { name });
          }}
        />
        <input
          type="color"
          value={item.color.slice(0, 7)}
          className="size-3 absolute top-1 right-1 cursor-pointer"
          onChange={async (e) => {
            const color = e.currentTarget.value;
            await updateItem(item.id, { color });
          }}
        />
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
