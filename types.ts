export enum AttachmentType {
  FILE = 'FILE',
  LINK = 'LINK',
  GOOGLE_DRIVE = 'GOOGLE_DRIVE',
  ONEDRIVE = 'ONEDRIVE',
  CAMSCANNER = 'CAMSCANNER'
}

export interface Attachment {
  id: string;
  type: AttachmentType;
  name: string;
  url: string; // In a real app, this is the file URL or the external link
  dateAdded: Date;
}

export interface AchievementPost {
  id: string;
  title: string;
  description: string;
  author: string;
  date: Date;
  attachments: Attachment[];
  likes: number;
}

export interface AchievementGroup {
  id: string;
  name: string;
  description: string;
  icon: string; // Lucide icon name
  colorClass: string; // Tailwind bg class for header
  posts: AchievementPost[];
}

export interface User {
  id: string;
  name: string;
  username: string;
  password: string; // In a real app, this would be hashed
  role: 'admin' | 'teacher';
  avatarUrl?: string;
}

export type ViewState = 'LOGIN' | 'DASHBOARD' | 'GROUP_DETAIL' | 'ANALYTICS' | 'ADMIN_PANEL';