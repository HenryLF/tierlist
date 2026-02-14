import { type PropsWithChildren } from "react";
import wasteBasket from "../assets/wasteBasket.svg";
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
            value={tier.color}
            className="cursor-pointer border"
            onChange={(e) => {
              const color = e.currentTarget.value;
              updateTier(tier.id, { color });
            }}
          />
          <input
            type="color"
            value={tier.textColor}
            className="cursor-pointer border"
            onChange={(e) => {
              const textColor = e.currentTarget.value;
              updateTier(tier.id, { textColor });
            }}
          />
        </div>
      </div>
      <div className="flex-5/6 flex space-x-2 px-2 overflow-x-scroll">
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
      className="border rounded p-2 relative aspect-square 
    "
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
          onChange={(e) => {
            const name = e.currentTarget.value;
            updateItem(item.id, { name });
          }}
        />
        <input
          type="color"
          value={item.color}
          className="size-2 absolute top-1 right-1 cursor-pointer"
          onChange={(e) => {
            const color = e.currentTarget.value;
            updateItem(item.id, { color });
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
    <div className={`flex space-x-2 p-2 `}>
      <div className="flex flex-1 flex-wrap space-x-2 space-y-2 items-start w-fit">
        {benchItems}
      </div>
      <div
        className="aspect-square flex flex-col items-center"
        style={{
          width: `min(max(${idealItemSize}vw,${minItemSize}px),${maxItemSize}px)`,
        }}
      >
        <WasteBasket />
        <button onClick={() => createItem(tierListIndex)} className=" button">
          Create Item
        </button>
      </div>
    </div>
  );
}

function WasteBasket() {
  return (
    <img
      draggable={false}
      src={wasteBasket}
      className="select-none"
      onDragStart={(e) => e.preventDefault()}
      onDragOver={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      onDrop={(e) => {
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
