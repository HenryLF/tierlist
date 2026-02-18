import { Dexie, type EntityTable } from "dexie";
import { exportDB, importInto } from "dexie-export-import";
import { useLiveQuery } from "dexie-react-hooks";
import { saveAs } from "file-saver";
type Update<T> = Partial<Omit<T, "id">>;

interface TierList {
  id: number;
  name: string;
  tiers: number[];
  items: number[];
}
const defaultTierList = {
  name: "New tier list",
  tiers: [],
  items: [],
} satisfies Omit<TierList, "id">;

export interface Tier {
  id: number;
  parent: number;
  name: string;
  items: number[];
  color: string;
  textColor: string;
}

const defaultTier = {
  name: "New Tier",
  items: [],
  color: "#ff0000",
  textColor: "#000",
} satisfies Omit<Tier, "id" | "parent">;

export interface TierItem {
  id: number;
  parent: {
    type: "list" | "tier";
    id: number;
  };
  name: string;
  image?: File | null | undefined;
  color: string;
  fontSize: number;
}

const defaultTierItem = {
  name: "",
  color: "#000",
  fontSize: 16,
} satisfies Omit<TierItem, "id" | "parent">;

export interface Settings {
  id: string;
  backgroundImage?: File | null | undefined;
  minItemSize: number;
  maxItemSize: number;
  idealItemSize: number;
  fontColor: string;
}

const defaultSettings = {
  minItemSize: 80,
  maxItemSize: 150,
  idealItemSize: 10,
  fontColor: "#000",
  id: "settings",
} satisfies Settings;

const db = new Dexie("TierListDB") as Dexie & {
  tiers: EntityTable<Tier, "id">;
  tierLists: EntityTable<TierList, "id">;
  items: EntityTable<TierItem, "id">;
  settings: EntityTable<Settings, "id">;
};

db.version(1).stores({
  tiers: "++id, *items, *tiers",
  tierLists: "++id, *items",
  items: "++id",
  settings: "id",
});

db.on("populate", () =>
  db.transaction("rw", [db.items, db.tierLists, db.tiers], async () => {
    console.log("populate db");
    try {
      const tierListIndex = await db.tierLists.add(defaultTierList);
      const tierIndexes = await Promise.all(
        [
          { color: "#ff000060", name: "S" },
          { color: "#00ff0060", name: "A" },
          { color: "#00ff9060", name: "B" },
          { color: "#ffff0060", name: "C" },
          { color: "#2000ff60", name: "D" },
          { color: "#ff00ff60", name: "E" },
        ].map(({ color, name }) =>
          db.tiers.add({ ...defaultTier, name, color, parent: tierListIndex }),
        ),
      );
      await db.tierLists.update(tierListIndex, { tiers: tierIndexes });
      const id = await db.settings.add(defaultSettings);
      console.log(id);
    } catch (error) {
      console.error(`population error ${error}`);
    }
  }),
);

export const createTierList = () => db.tierLists.add(defaultTierList);

export const createTier = (parent: number, tier?: Partial<Update<Tier>>) =>
  db.transaction("rw", [db.tierLists, db.tiers], async () => {
    const tierIndex = await db.tiers.add({
      ...defaultTier,
      ...tier,
      parent,
    });
    await db.tierLists
      .where("id")
      .equals(parent)
      .modify((obj) => {
        obj.tiers.push(tierIndex);
      });
  });

export const createItem = (
  parentList: number,
  item?: Partial<Update<TierItem>>,
) =>
  db.transaction("rw", [db.tierLists, db.tiers, db.items], async () => {
    const itemIndex = await db.items.add({
      ...defaultTierItem,
      ...item,
      parent: { id: parentList, type: "list" },
    });
    await db.tierLists
      .where("id")
      .equals(parentList)
      .modify((obj) => {
        obj.items.push(itemIndex);
      });
  });

export const useTierListLabel = () =>
  useLiveQuery(() =>
    db.tierLists.toArray().then((e) => e.map(({ id, name }) => ({ id, name }))),
  );

export const useTierList = (key: number) =>
  useLiveQuery(() => db.tierLists.get(key), [key]);

export const useTier = (key: number) =>
  useLiveQuery(() => db.tiers.get(key), [key]);

export const useTierItem = (key: number) =>
  useLiveQuery(() => db.items.get(key), [key]);

export const useSettings = () =>
  useLiveQuery(() => db.settings.get("settings"));

export const updateTierList = (key: number, tierList: Update<TierList>) =>
  db.tierLists.update(key, tierList);
export const updateTier = (key: number, tier: Update<Tier>) =>
  db.tiers.update(key, tier);
export const updateItem = (key: number, item: Update<TierItem>) =>
  db.items.update(key, item);
export const updateSettings = (settings: Update<Settings>) =>
  db.settings.update("settings", settings);

async function deleteItemFromParent(
  key: number,
  parent: { type: "list" | "tier"; id: number },
) {
  if (parent.type === "list") {
    await db.tierLists
      .where("id")
      .equals(parent.id)
      .modify((obj) => {
        obj.items = obj.items.filter((target) => target != key);
      });
  } else {
    await db.tiers
      .where("id")
      .equals(parent.id)
      .modify((obj) => {
        obj.items = obj.items.filter((target) => target != key);
      });
  }
}

export const deleteItem = async (key: number) => {
  await db.transaction("rw", [db.tiers, db.items, db.tierLists], async () => {
    const itemToDelete = await db.items.get(key);
    if (!itemToDelete) return;
    await deleteItemFromParent(key, itemToDelete.parent);
    await db.items.delete(key);
  });
};

export const deleteTier = async (key: number) => {
  await db.transaction("rw", [db.tiers, db.items, db.tierLists], async () => {
    const tierToDelete = await db.tiers.get(key);
    if (!tierToDelete) return;
    await db.tierLists
      .where("id")
      .equals(tierToDelete.parent)
      .modify((obj) => {
        obj.tiers = obj.tiers.filter((listId) => listId != key);
      });
    await Promise.all(tierToDelete.items.map((itemKey) => deleteItem(itemKey)));
    await db.tiers.delete(key);
  });
};

export const deleteTierList = async (key: number) => {
  await db.transaction("rw", [db.tiers, db.items, db.tierLists], async () => {
    const tierListToDelete = await db.tierLists.get(key);
    if (!tierListToDelete) return;
    await Promise.all(
      tierListToDelete.tiers.map(async (tierKey) => deleteTier(tierKey)),
    );
    await Promise.all(
      tierListToDelete.items.map(async (itemKey) => deleteItem(itemKey)),
    );
    await db.tierLists.delete(key);
  });
};

function insertAtPosition(obj: TierList | Tier, targetId: number, key: number) {
  const insertIndex = obj.items.findIndex((id) => id == targetId);
  obj.items.splice(insertIndex, 0, key);
  return obj;
}
export const insertItem = async (
  key: number,
  destination: { type: "tier" | "list" | "item"; id: number },
) =>
  db.transaction("rw", [db.tierLists, db.tiers, db.items], async () => {
    const itemToInsert = await db.items.get(key);
    if (!itemToInsert) return;
    await deleteItemFromParent(key, itemToInsert.parent);

    const { type, id: targetId } = destination;
    switch (type) {
      case "tier":
        await db.tiers
          .where("id")
          .equals(targetId)
          .modify((obj) => {
            obj.items.push(key);
          });
        await db.items.update(key, { parent: { type, id: targetId } });
        break;
      case "list":
        await db.tierLists
          .where("id")
          .equals(targetId)
          .modify((obj) => {
            obj.items.push(key);
          });
        await db.items.update(key, { parent: { type, id: targetId } });

        break;
      case "item":
        const targetItem = await db.items.get(targetId);
        if (!targetItem) return;

        if (targetItem.parent.type == "list") {
          await db.tierLists
            .where("id")
            .equals(targetItem.parent.id)
            .modify((obj) => {
              insertAtPosition(obj, targetId, key);
            });
        } else {
          await db.tiers
            .where("id")
            .equals(targetItem.parent.id)
            .modify((obj) => {
              insertAtPosition(obj, targetId, key);
            });
        }
        await db.items.update(key, { parent: targetItem.parent });

        break;
    }
  });

export const insertTier = async (key: number, targetPosition: number) =>
  db.transaction("rw", [db.tierLists, db.tiers], async () => {
    const tierToInsert = await db.tiers.get(key);
    if (!tierToInsert) return;
    await db.tierLists
      .where("id")
      .equals(tierToInsert.parent)
      .modify((obj) => {
        obj.tiers = obj.tiers.filter((e) => e != key);
        const insertIndex = obj.tiers.findIndex((e) => e == targetPosition);
        obj.tiers.splice(insertIndex, 0, key);
      });
  });

export const clearDatabase = () => db.delete();

export const exportDatabase = async () => {
  const blob = await exportDB(db);
  saveAs(blob, `Tierlist - ${new Date()}.json`);
};

export const importDatabase = async (file: File | undefined | null) => {
  if (!file) return;
  await importInto(db, file, { overwriteValues: true });
};
