export type SceneMode = 'outdoor' | 'indoor';

export type ModalType =
  | null
  | 'mailbox'
  | 'door_locked'
  | 'key_found'
  | 'npc'
  | 'rosyid'
  | 'scroll'
  | 'cake'
  | 'celebration'
  | 'computer'
  | 'arcade'
  | 'photobooth'
  | 'editor';

export type InteractableId =
  | 'mailbox'
  | 'door'
  | 'key_stall'
  | 'npc'
  | 'arcade'
  | 'photobooth'
  | 'rosyid'
  | 'cake'
  | 'computer'
  | 'exit_door';

export interface AlbumPhoto {
  id: string;
  title: string;
  caption: string;
  date: string;
  imageUrl: string;
}

export type BuiltInMelodyId = 'senja_lullaby' | 'kotak_musik' | 'hujan_hangat';

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  durationSec: number;
  builtInMelody?: BuiltInMelodyId;
  audioUrl?: string;
  audioName?: string;
}

export interface NoteCard {
  id: string;
  label: string;
  title: string;
  body: string;
}

export interface GiftConfig {
  recipientName: string;
  recipientNickname: string;
  senderName: string;
  occasionTitle: string;
  secretCode: string;
  showCodeHint: boolean;
  cardHeadline: string;
  cardSubtitle: string;
  mailboxTitle: string;
  mailboxBody: string;
  npcName: string;
  npcDialogue: string;
  keyFoundTitle: string;
  keyFoundBody: string;
  rosyidGreeting: string;
  scrollTitle: string;
  scrollBody: string;
  cakeTitle: string;
  cakeWishPrompt: string;
  celebrationHeadline: string;
  celebrationMessage: string;
  photos: AlbumPhoto[];
  tracks: MusicTrack[];
  notes: NoteCard[];
  avatarHijabColor: string;
  avatarOutfitColor: string;
}

export interface QuestState {
  readMailbox: boolean;
  triedDoor: boolean;
  hasKey: boolean;
  enteredHouse: boolean;
  talkedToRosyid: boolean;
  readScroll: boolean;
  blewCandles: boolean;
  wishText: string;
}

export interface InteractableHint {
  id: InteractableId;
  label: string;
  actionText: string;
  screenX: number;
  screenY: number;
  visible: boolean;
}
