import { supabase, isSupabaseConfigured } from './supabase';

export async function signInWithGoogle() {
  if (!isSupabaseConfigured || !supabase) {
    return { error: new Error('Supabase is not configured yet.') };
  }
  return supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: window.location.origin,
    },
  });
}

export async function signOut() {
  if (!isSupabaseConfigured || !supabase) return { error: null };
  return supabase.auth.signOut();
}

export async function getSession() {
  if (!isSupabaseConfigured || !supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data?.session ?? null;
}

export async function createCircle(circleName) {
  if (!isSupabaseConfigured || !supabase) return { data: null, error: null };
  return supabase.rpc('create_circle', { circle_name: circleName });
}

export async function createInvite(circleId) {
  if (!isSupabaseConfigured || !supabase) return { data: null, error: null };
  return supabase.rpc('create_invite', { c: circleId });
}

export async function joinCircle(inviteCode, consent) {
  if (!isSupabaseConfigured || !supabase) return { data: null, error: null };
  return supabase.rpc('join_circle', { invite: inviteCode, consent });
}

export async function approveMember(circleId, userId) {
  if (!isSupabaseConfigured || !supabase) return { data: null, error: null };
  return supabase.rpc('approve_member', { c: circleId, u: userId });
}

export async function setSharingPaused(circleId, paused) {
  if (!isSupabaseConfigured || !supabase) return { data: null, error: null };
  return supabase.rpc('set_sharing', { c: circleId, paused });
}

export async function upsertLocation({ circleId, userId, lat, lng, accuracy, battery, speed, heading }) {
  if (!isSupabaseConfigured || !supabase) return { error: null };
  return supabase.from('locations').upsert({
    circle_id: circleId,
    user_id: userId,
    lat,
    lng,
    accuracy,
    battery,
    speed,
    heading,
    updated_at: new Date().toISOString(),
  });
}

export async function savePlace({ circleId, name, kind, lat, lng, radius_m = 150 }) {
  if (!isSupabaseConfigured || !supabase) return { data: null, error: null };
  return supabase.from('places').insert({ circle_id: circleId, name, kind, lat, lng, radius_m }).select().single();
}

export async function deletePlace(placeId) {
  if (!isSupabaseConfigured || !supabase) return { error: null };
  return supabase.from('places').delete().eq('id', placeId);
}

export async function sendEvent({ circleId, type, placeId = null, lat = null, lng = null }) {
  if (!isSupabaseConfigured || !supabase) return { error: null };
  return supabase.from('events').insert({ circle_id: circleId, type, place_id: placeId, lat, lng });
}

export async function sendMessage({ circleId, body }) {
  if (!isSupabaseConfigured || !supabase) return { data: null, error: null };
  return supabase.from('messages').insert({ circle_id: circleId, body }).select().single();
}

export async function updateProfile({ userId, name, phone, language }) {
  if (!isSupabaseConfigured || !supabase) return { error: null };
  return supabase.from('profiles').update({ name, phone, language }).eq('id', userId);
}

export async function setMemberLabel({ targetId, label }) {
  if (!isSupabaseConfigured || !supabase) return { error: null };
  return supabase.from('member_labels').upsert({ target_id: targetId, label });
}
