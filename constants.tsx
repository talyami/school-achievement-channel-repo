import { AchievementGroup, AttachmentType, User } from './types';

export const APP_NAME = "بلوم";

export const INITIAL_USERS: User[] = [
  {
    id: 'u1',
    name: 'مدير النظام',
    username: 'admin',
    password: '123',
    role: 'admin',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin'
  },
  {
    id: 'u2',
    name: 'سارة الأحمد',
    username: 'teacher',
    password: '123',
    role: 'teacher',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sara'
  }
];

export const GROUP_COLORS = [
  'bg-rose-100',
  'bg-purple-100',
  'bg-emerald-100',
  'bg-orange-100',
  'bg-blue-100',
  'bg-teal-100',
  'bg-indigo-100',
  'bg-pink-100',
];

export const GROUP_ICONS = [
  'Award',
  'BookOpen',
  'ClipboardCheck',
  'Palette',
  'Briefcase',
  'Star',
  'GraduationCap',
  'Users',
  'Lightbulb',
  'Trophy'
];

export const INITIAL_GROUPS: AchievementGroup[] = [
  {
    id: 'g1',
    name: 'التميز الأكاديمي',
    description: 'درجات الطلاب، لوحات الشرف، ونتائج المسابقات.',
    icon: 'Award',
    colorClass: 'bg-rose-100',
    posts: [
      {
        id: 'p1',
        title: 'نتائج أولمبياد الرياضيات',
        description: 'حقق طلاب الصف الخامس مراكز متقدمة في أولمبياد الرياضيات الإقليمي.',
        author: 'سارة الأحمد',
        date: new Date('2023-10-15'),
        likes: 12,
        attachments: [
          { id: 'a1', type: AttachmentType.FILE, name: 'النتائج_2023.pdf', url: '#', dateAdded: new Date() }
        ]
      }
    ]
  },
  {
    id: 'g2',
    name: 'تطوير المعلمين',
    description: 'ورش العمل، الشهادات، ومراجعات الأقران.',
    icon: 'BookOpen',
    colorClass: 'bg-purple-100',
    posts: [
      {
        id: 'p2',
        title: 'ورشة الذكاء الاصطناعي في التعليم',
        description: 'شهادات من ورشة العمل حول استخدام Gemini في الفصول الدراسية.',
        author: 'د. موضي الكامل',
        date: new Date('2023-11-02'),
        likes: 24,
        attachments: [
          { id: 'a2', type: AttachmentType.LINK, name: 'شرائح العرض', url: '#', dateAdded: new Date() }
        ]
      }
    ]
  },
  {
    id: 'g3',
    name: 'التقييم الخارجي',
    description: 'تقارير الوزارة وملاحظات التدقيق الخارجي.',
    icon: 'ClipboardCheck',
    colorClass: 'bg-emerald-100',
    posts: []
  },
  {
    id: 'g4',
    name: 'الفنون الإبداعية',
    description: 'أعمال الطلاب الفنية، المسرحيات، والعروض الموسيقية.',
    icon: 'Palette',
    colorClass: 'bg-orange-100',
    posts: []
  },
  {
    id: 'g5',
    name: 'العمل الإداري',
    description: 'الخطط التشغيلية، التعاميم، ومحاضر الاجتماعات.',
    icon: 'Briefcase',
    colorClass: 'bg-blue-100',
    posts: []
  }
];