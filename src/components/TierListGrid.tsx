import { saveAs } from "file-saver";
import { useState } from "react";
import captureIcon from "../assets/capture.svg";
import {
  createItem,
  createTier,
  createTierList,
  insertItem,
  insertTier,
  useTier,
  useTierItem,
  useTierList,
} from "../lib/dexieDB";
import useObjectCapture from "../lib/useObjectCapture";
import { BenchUI, ItemUI, TierUI } from "./TierListUI";
interface TierListProps {
  tierListIndex: number;
}

export default function TierListGrid({ tierListIndex }: TierListProps) {
  const tierList = useTierList(tierListIndex);
  const [dragOver, setDragOver] = useState<number | null>(null);
  const { nodeToCapture, takeCapture } = useObjectCapture((data) =>
    saveAs(data, `${tierList?.name}.png`),
  );
  if (!tierList)
    return (
      <div className="flex justify-center">
        <button className="button" onClick={() => createTierList()}>
          Create Tier List
        </button>
      </div>
    );
  return (
    <main
      className="flex flex-col h-full"
      onPaste={async (e) => {
        for (let file of e.clipboardData.files) {
          if (file.type.startsWith("image/"))
            createItem(tierListIndex, { image: file });
        }
      }}
      onDragOver={(e) => e.preventDefault()}
      onDropCapture={(e) => {
        e.preventDefault();
        const files = [...e.dataTransfer.files];
        if (files.length) {
          e.stopPropagation();
          for (const file of files) {
            if (file.type.startsWith("image/"))
              createItem(tierListIndex, { image: file });
          }
        }
      }}
    >
      <section className="flex-1 overflow-y-scroll border-y flex flex-col">
        <img
          src={captureIcon}
          onClick={takeCapture}
          className="sticky self-end top-4 mr-5 interactible size-10"
        />
        <div className="flex flex-col space-y-2 p-2" ref={nodeToCapture}>
          {tierList.tiers.map((tier, key) => (
            <TierDnD tierIndex={tier} key={key} />
          ))}
        </div>
        <button
          className="button self-center"
          onClick={() => createTier(tierListIndex)}
        >
          Create Tier
        </button>
      </section>
      <section
        className="h-fit"
        onDragOver={(e) => {
          e.preventDefault();
          const itemId = parseInt(e.dataTransfer.getData("plain/text/itemId"));
          if (!isNaN(itemId)) setDragOver(itemId);
        }}
        onDragLeave={() => {
          setDragOver(null);
        }}
        onDrop={(e) => {
          for (let file of e.dataTransfer.files) {
            if (file.type.startsWith("image/"))
              createItem(tierListIndex, { image: file });
          }
          const dt = parseInt(e.dataTransfer.getData("plain/text/itemId"));
          insertItem(dt, { type: "list", id: tierListIndex });
          setDragOver(null);
        }}
      >
        <BenchUI tierListIndex={tierListIndex}>
          {tierList.items.map((itemIndex, key) => (
            <ItemDnD key={key} itemIndex={itemIndex} />
          ))}
          {dragOver && (
            <Item
              itemIndex={dragOver}
              className="opacity-60 pointer-events-none"
            />
          )}
        </BenchUI>
      </section>
    </main>
  );
}

interface TierProps {
  tierIndex: number;
}
function TierDnD({ tierIndex }: TierProps) {
  const [dragOver, setDragOver] = useState<number | null>(null);
  return (
    <div
      draggable
      className="space-y-2"
      onDragOver={(e) => {
        e.preventDefault();
        const tierId = parseInt(e.dataTransfer.getData("plain/text/tierId"));
        if (!isNaN(tierId) && tierId != tierIndex) setDragOver(tierId);
      }}
      onDragLeave={() => {
        setDragOver(null);
      }}
      onDrop={(e) => {
        e.preventDefault();
        const tierId = parseInt(e.dataTransfer.getData("plain/text/tierId"));
        if (!isNaN(tierId)) insertTier(tierId, tierIndex);
        setDragOver(null);
      }}
    >
      {dragOver && (
        <TierSection
          tierIndex={dragOver}
          className="opacity-60 pointer-events-none"
        />
      )}
      <TierSection tierIndex={tierIndex} />
    </div>
  );
}
function TierSection({
  tierIndex,
  className = "",
}: TierProps & { className?: string }) {
  const tier = useTier(tierIndex);
  const [dragOver, setDragOver] = useState<number | null>(null);
  const [dragged, setDragged] = useState(false);
  return (
    <div
      draggable
      className={`flex-1 cursor-move 
        ${className} ${dragged ? "opacity-40" : ""} `}
      onDragStart={(e) => {
        e.dataTransfer.setData("plain/text/tierId", tierIndex.toString());
        setDragged(true);
      }}
      onDragEnd={() => setDragged(false)}
      onDragOver={(e) => {
        e.preventDefault();
        const itemId = parseInt(e.dataTransfer.getData("plain/text/itemId"));
        if (itemId) setDragOver(itemId);
      }}
      onDrop={(e) => {
        const itemId = parseInt(e.dataTransfer.getData("plain/text/itemId"));
        if (itemId) insertItem(itemId, { type: "tier", id: tierIndex });
        setDragOver(null);
      }}
      onDragLeave={() => setDragOver(null)}
    >
      <TierUI tier={tier}>
        {tier?.items.map((itemIndex, key) => (
          <ItemDnD itemIndex={itemIndex} key={key} />
        ))}
        {dragOver && (
          <Item
            itemIndex={dragOver}
            className="opacity-60 pointer-events-none"
          />
        )}
      </TierUI>
    </div>
  );
}

interface ItemProps {
  itemIndex: number;
}
function ItemDnD({ itemIndex }: ItemProps) {
  const [dragOver, setDragOver] = useState<number | null>(null);
  return (
    <div
      className="cursor-move flex space-x-2"
      onDragOver={(e) => {
        e.preventDefault();
        e.stopPropagation();
        const itemId = parseInt(e.dataTransfer.getData("plain/text/itemId"));
        if (!isNaN(itemId) && itemId != itemIndex) setDragOver(itemId);
      }}
      onDragLeave={() => {
        setDragOver(null);
      }}
      onDrop={(e) => {
        e.stopPropagation();
        const itemId = parseInt(e.dataTransfer.getData("plain/text/itemId"));
        if (!isNaN(itemId)) insertItem(itemId, { type: "item", id: itemIndex });
        setDragOver(null);
      }}
    >
      {dragOver && (
        <Item itemIndex={dragOver} className="opacity-60 pointer-events-none" />
      )}
      <Item itemIndex={itemIndex} />
    </div>
  );
}

function Item({
  itemIndex,
  className = "",
}: ItemProps & { className?: string }) {
  const item = useTierItem(itemIndex);
  const [dragged, setDragged] = useState(false);
  return (
    <div
      draggable
      tabIndex={0}
      onDragStart={(e) => {
        e.stopPropagation();
        e.dataTransfer.setData("plain/text/itemId", itemIndex.toString());
        e.dataTransfer.setDragImage(e.currentTarget, 50, 50);
        setDragged(true);
      }}
      onDragEnd={() => setDragged(false)}
      className={`${dragged ? "opacity-40" : ""} ${className}`}
    >
      <ItemUI item={item} />
    </div>
  );
}
