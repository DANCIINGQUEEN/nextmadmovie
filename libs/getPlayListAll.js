import mongoose from 'mongoose';
import { unstable_cache } from 'next/cache';
import playList from '@/models/playlist';

const readArchive = unstable_cache(async () => {
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
  const playlist = await playList.find({}).sort({ date: -1 }).lean();
  return { playlist: JSON.parse(JSON.stringify(playlist)) };
}, ['home-playlist-archive'], { revalidate: 30 });

export default async function getPlayListAll() {
  if (!process.env.MONGODB_URI) return null;
  try {
    return await readArchive();
  } catch {
    console.error('Playlist database unavailable; using the saved archive.');
    return null;
  }
}
