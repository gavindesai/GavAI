import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { db } from "./firebase";
import type { Bot, ProviderName } from "../types";

export interface BotInput {
  name: string;
  description: string;
  systemPrompt: string;
  provider: ProviderName;
  model: string;
}

const botsCollection = (uid: string) =>
  collection(db, "users", uid, "bots");

export async function createBot(uid: string, input: BotInput) {
  return addDoc(botsCollection(uid), {
    ...input,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function getBots(uid: string): Promise<Bot[]> {
  const snapshot = await getDocs(botsCollection(uid));
  return snapshot.docs.map((item) => ({
    id: item.id,
    ...(item.data() as Omit<Bot, "id">),
  }));
}

export async function updateBot(uid: string, botId: string, input: Partial<BotInput>) {
  return updateDoc(doc(db, "users", uid, "bots", botId), {
    ...input,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteBot(uid: string, botId: string) {
  return deleteDoc(doc(db, "users", uid, "bots", botId));
}
