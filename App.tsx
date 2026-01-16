import React, { useState, useEffect, useRef } from 'react';
import { 
  LayoutGrid, 
  FolderOpen, 
  BarChart3, 
  LogOut, 
  Plus, 
  Upload, 
  Link as LinkIcon, 
  FileText, 
  Image as ImageIcon,
  MoreVertical,
  Heart,
  Search,
  ArrowLeft,
  ArrowRight,
  Loader2,
  Sparkles,
  Cloud,
  HardDrive,
  X,
  Eye,
  ExternalLink,
  Shield,
  Users,
  Settings,
  Trash2,
  UserPlus,
  Lock,
  User as UserIcon,
  Check
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import ReactMarkdown from 'react-markdown';
import * as LucideIcons from 'lucide-react';

import { Attachment, AttachmentType, AchievementGroup, AchievementPost, User, ViewState } from './types';
import { INITIAL_GROUPS, APP_NAME, INITIAL_USERS, GROUP_COLORS, GROUP_ICONS } from './constants';
import { analyzeAchievements } from './services/geminiService';

// --- Helper Components ---

const IconRenderer = ({ name, size = 24, className = "" }: { name: string, size?: number, className?: string }) => {
  const Icon = (LucideIcons as any)[name] || FolderOpen;
  return <Icon size={size} className={className} />;
};

// --- Components ---

// 1. File Preview Modal
interface FilePreviewModalProps {
  attachment: Attachment | null;
  onClose: () => void;
}

const FilePreviewModal: React.FC<FilePreviewModalProps> = ({ attachment, onClose }) => {
  if (!attachment) return null;

  const isImage = attachment.type === AttachmentType.FILE && (
    attachment.name.toLowerCase().match(/\.(jpg|jpeg|png|gif|webp)$/) || 
    attachment.url.startsWith('blob:')
  );
  
  const isPDF = attachment.type === AttachmentType.FILE && attachment.name.toLowerCase().endsWith('.pdf');

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl h-[80vh] flex flex-col overflow-hidden animate-fade-in-up">
        <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50">
          <div className="flex items-center gap-3">
             <div className={`p-2 rounded-lg ${
               isImage ? 'bg-rose-100 text-rose-500' : 
               isPDF ? 'bg-red-100 text-red-500' : 'bg-blue-100 text-blue-500'
             }`}>
               {isImage ? <ImageIcon size={20}/> : isPDF ? <FileText size={20}/> : <LinkIcon size={20}/>}
             </div>
             <h3 className="font-semibold text-slate-800 text-lg">{attachment.name}</h3>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-500">
            <X size={24} />
          </button>
        </div>
        
        <div className="flex-1 bg-slate-100 p-4 flex items-center justify-center overflow-auto relative">
          {isImage ? (
            <img src={attachment.url} alt={attachment.name} className="max-w-full max-h-full object-contain rounded-lg shadow-md" />
          ) : isPDF ? (
            <iframe 
              src={attachment.url} 
              className="w-full h-full rounded-lg shadow-md bg-white"
              title={attachment.name}
            />
          ) : (
            <div className="text-center p-8 bg-white rounded-xl shadow-sm max-w-md">
              <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <ExternalLink size={32} />
              </div>
              <h4 className="text-xl font-semibold mb-2 text-slate-800">رابط خارجي</h4>
              <p className="text-slate-500 mb-6 break-all">{attachment.url}</p>
              <a 
                href={attachment.url} 
                target="_blank" 
                rel="noreferrer"
                className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition-colors"
              >
                فتح الرابط في نافذة جديدة
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// 2. Login Component
const Login: React.FC<{ onLogin: (user: User) => void, users: User[] }> = ({ onLogin, users }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const user = users.find(u => u.username === username && u.password === password);
    
    if (user) {
      onLogin(user);
    } else {
      setError('اسم المستخدم أو كلمة المرور غير صحيحة');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-rose-50 to-purple-100 p-4">
      <div className="bg-white/80 backdrop-blur-md p-8 rounded-3xl shadow-xl w-full max-w-md border border-white">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-rose-500 rounded-full flex items-center justify-center mx-auto mb-4 text-white shadow-lg shadow-rose-200">
            <Sparkles size={32} />
          </div>
          <h1 className="text-3xl font-serif text-slate-800 mb-2">{APP_NAME}</h1>
          <p className="text-slate-500">نظام إدارة إنجازات المدرسة</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
             <label className="block text-sm font-medium text-slate-700 mb-2">اسم المستخدم</label>
             <div className="relative">
                <UserIcon className="absolute right-3 top-3.5 text-slate-400" size={18}/>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pr-10 pl-4 py-3 rounded-xl border border-rose-200 focus:border-rose-500 focus:ring focus:ring-rose-200 transition-all outline-none bg-white/50 text-right"
                  placeholder="admin"
                />
             </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">كلمة المرور</label>
            <div className="relative">
                <Lock className="absolute right-3 top-3.5 text-slate-400" size={18}/>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pr-10 pl-4 py-3 rounded-xl border border-rose-200 focus:border-rose-500 focus:ring focus:ring-rose-200 transition-all outline-none bg-white/50 text-right"
                  placeholder="123"
                />
            </div>
            {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
          </div>
          <button
            type="submit"
            className="w-full bg-slate-800 text-white py-3 rounded-xl hover:bg-slate-700 transition-colors font-medium shadow-lg shadow-slate-200 mt-2"
          >
            دخول للنظام
          </button>
        </form>
        <div className="mt-8 text-center text-xs text-slate-400">
          نظام محمي لموظفي المدرسة فقط
        </div>
      </div>
    </div>
  );
};

// 3. Add Post Modal
interface AddPostModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (post: Omit<AchievementPost, 'id' | 'likes' | 'date'>) => void;
  groupName: string;
}

const AddPostModal: React.FC<AddPostModalProps> = ({ isOpen, onClose, onAdd, groupName }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [linkInput, setLinkInput] = useState('');
  const [isLinkInputVisible, setIsLinkInputVisible] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const objectUrl = URL.createObjectURL(file);
      
      const newAttachment: Attachment = {
        id: Math.random().toString(36).substr(2, 9),
        type: AttachmentType.FILE,
        name: file.name,
        url: objectUrl,
        dateAdded: new Date()
      };
      setAttachments([...attachments, newAttachment]);
    }
  };

  const addLink = () => {
    if (!linkInput) return;
    const type = linkInput.includes('drive.google') ? AttachmentType.GOOGLE_DRIVE :
                 linkInput.includes('onedrive') ? AttachmentType.ONEDRIVE :
                 linkInput.includes('camscanner') ? AttachmentType.CAMSCANNER : AttachmentType.LINK;
    
    const newAttachment: Attachment = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      name: linkInput,
      url: linkInput,
      dateAdded: new Date()
    };
    setAttachments([...attachments, newAttachment]);
    setLinkInput('');
    setIsLinkInputVisible(false);
  };

  const handleSubmit = () => {
    if (!title) return;
    onAdd({
      title,
      description,
      author: 'المستخدم الحالي',
      attachments
    });
    setTitle('');
    setDescription('');
    setAttachments([]);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden animate-fade-in-up">
        <div className="p-6 border-b border-rose-100 bg-rose-50/50">
          <h3 className="text-xl font-serif text-slate-800">إضافة إنجاز جديد</h3>
          <p className="text-sm text-slate-500">إلى: {groupName}</p>
        </div>
        
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">العنوان</label>
            <input 
              value={title} 
              onChange={e => setTitle(e.target.value)}
              className="w-full p-3 rounded-xl border border-slate-200 focus:border-rose-400 outline-none"
              placeholder="مثال: نتائج المعرض العلمي"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">الوصف</label>
            <textarea 
              value={description} 
              onChange={e => setDescription(e.target.value)}
              className="w-full p-3 rounded-xl border border-slate-200 focus:border-rose-400 outline-none h-24 resize-none"
              placeholder="تفاصيل حول الإنجاز..."
            />
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-medium text-slate-600">المرفقات</label>
            <div className="space-y-2 mb-2">
              {attachments.map(att => (
                <div key={att.id} className="flex items-center justify-between p-2 bg-slate-50 rounded-lg text-sm">
                  <span className="truncate flex items-center gap-2 max-w-[80%]">
                    {att.type === AttachmentType.FILE ? <FileText size={14} className="text-rose-400"/> : <LinkIcon size={14} className="text-blue-400"/>}
                    <span className="truncate" dir="ltr">{att.name}</span>
                  </span>
                  <button onClick={() => setAttachments(attachments.filter(a => a.id !== att.id))} className="text-rose-400 hover:text-rose-600">
                    &times;
                  </button>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center justify-center gap-2 p-3 rounded-xl border border-dashed border-rose-300 text-rose-600 hover:bg-rose-50 transition-colors"
              >
                <Upload size={18} /> رفع ملف
              </button>
              <input type="file" ref={fileInputRef} className="hidden" accept="image/*,application/pdf" onChange={handleFileChange} />
              
              <button 
                onClick={() => setIsLinkInputVisible(!isLinkInputVisible)}
                className="flex items-center justify-center gap-2 p-3 rounded-xl border border-dashed border-blue-300 text-blue-600 hover:bg-blue-50 transition-colors"
              >
                <LinkIcon size={18} /> إضافة رابط
              </button>
            </div>
            
            {isLinkInputVisible && (
               <div className="flex gap-2 animate-fade-in">
                 <input 
                   value={linkInput}
                   onChange={e => setLinkInput(e.target.value)}
                   placeholder="الصق الرابط (Drive, OneDrive, إلخ)"
                   className="flex-1 p-2 rounded-lg border border-slate-200 text-sm"
                   dir="ltr"
                 />
                 <button onClick={addLink} className="bg-blue-500 text-white px-3 rounded-lg text-sm">إضافة</button>
               </div>
            )}
          </div>
        </div>

        <div className="p-6 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
          <button onClick={onClose} className="px-6 py-2 rounded-xl text-slate-500 hover:bg-slate-200 transition-colors">إلغاء</button>
          <button onClick={handleSubmit} className="px-6 py-2 rounded-xl bg-slate-800 text-white hover:bg-slate-700 transition-colors shadow-lg shadow-slate-200">
            حفظ الإنجاز
          </button>
        </div>
      </div>
    </div>
  );
};


// 4. Main App Structure
const App: React.FC = () => {
  const [viewState, setViewState] = useState<ViewState>('LOGIN');
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [groups, setGroups] = useState<AchievementGroup[]>(INITIAL_GROUPS);
  
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [analyticsResult, setAnalyticsResult] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [previewAttachment, setPreviewAttachment] = useState<Attachment | null>(null);

  // Admin Panel States
  const [adminTab, setAdminTab] = useState<'USERS' | 'GROUPS'>('USERS');
  const [newUser, setNewUser] = useState({ name: '', username: '', password: '', role: 'teacher' as 'admin'|'teacher' });
  const [newGroup, setNewGroup] = useState({ name: '', description: '', icon: 'Star', color: 'bg-rose-100' });
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);

  // Computed Values
  const selectedGroup = groups.find(g => g.id === selectedGroupId);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    setViewState('DASHBOARD');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setViewState('LOGIN');
    setSelectedGroupId(null);
  };

  const handleAddPost = (postData: Omit<AchievementPost, 'id' | 'likes' | 'date'>) => {
    if (!selectedGroupId || !currentUser) return;
    
    const newPost: AchievementPost = {
      id: Math.random().toString(36).substr(2, 9),
      likes: 0,
      date: new Date(),
      author: currentUser.name,
      ...postData
    };

    setGroups(prevGroups => prevGroups.map(g => {
      if (g.id === selectedGroupId) {
        return { ...g, posts: [newPost, ...g.posts] };
      }
      return g;
    }));
  };

  const handleDeletePost = (postId: string) => {
    if (!selectedGroupId) return;
    setGroups(prevGroups => prevGroups.map(g => {
        if (g.id === selectedGroupId) {
            return { ...g, posts: g.posts.filter(p => p.id !== postId) };
        }
        return g;
    }));
  };

  const handleGenerateAnalytics = async () => {
    setIsAnalyzing(true);
    const result = await analyzeAchievements(groups);
    setAnalyticsResult(result);
    setIsAnalyzing(false);
  };

  // --- Admin Functions ---

  const handleAddUser = () => {
    if (!newUser.name || !newUser.username || !newUser.password) return;
    const user: User = {
        id: Math.random().toString(36).substr(2, 9),
        name: newUser.name,
        username: newUser.username,
        password: newUser.password,
        role: newUser.role,
        avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${newUser.username}`
    };
    setUsers([...users, user]);
    setNewUser({ name: '', username: '', password: '', role: 'teacher' });
    setIsUserModalOpen(false);
  };

  const handleDeleteUser = (userId: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذا المستخدم؟')) {
        setUsers(users.filter(u => u.id !== userId));
    }
  };

  const handleAddGroup = () => {
    if (!newGroup.name) return;
    const group: AchievementGroup = {
        id: Math.random().toString(36).substr(2, 9),
        name: newGroup.name,
        description: newGroup.description,
        icon: newGroup.icon,
        colorClass: newGroup.color,
        posts: []
    };
    setGroups([...groups, group]);
    setNewGroup({ name: '', description: '', icon: 'Star', color: 'bg-rose-100' });
    setIsGroupModalOpen(false);
  };

  const handleDeleteGroup = (groupId: string) => {
      if (window.confirm('هل أنت متأكد من حذف هذه المجموعة؟ سيتم حذف جميع المحتويات بداخلها.')) {
          setGroups(groups.filter(g => g.id !== groupId));
      }
  };

  // --- Views ---

  const renderSidebar = () => (
    <div className="w-20 md:w-64 bg-white border-l border-rose-100 h-screen sticky top-0 flex flex-col shadow-sm z-20 transition-all duration-300">
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8 bg-rose-500 rounded-full flex items-center justify-center text-white shrink-0 shadow-rose-200 shadow-md">
          <Sparkles size={16} />
        </div>
        <span className="font-serif text-xl font-bold text-slate-800 hidden md:block">{APP_NAME}</span>
      </div>
      
      <div className="px-6 mb-4 flex items-center gap-3">
         <img src={currentUser?.avatarUrl} alt="Avatar" className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200" />
         <div className="hidden md:block overflow-hidden">
             <p className="text-sm font-bold text-slate-800 truncate">{currentUser?.name}</p>
             <p className="text-xs text-slate-500 capitalize">{currentUser?.role === 'admin' ? 'مدير النظام' : 'معلم'}</p>
         </div>
      </div>

      <nav className="flex-1 px-4 py-2 space-y-2">
        <button 
          onClick={() => { setViewState('DASHBOARD'); setSelectedGroupId(null); }}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${viewState === 'DASHBOARD' ? 'bg-rose-50 text-rose-600 font-medium' : 'text-slate-500 hover:bg-slate-50'}`}
        >
          <LayoutGrid size={20} />
          <span className="hidden md:block">المجموعات</span>
        </button>
        
        <button 
          onClick={() => { setViewState('ANALYTICS'); setSelectedGroupId(null); }}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${viewState === 'ANALYTICS' ? 'bg-rose-50 text-rose-600 font-medium' : 'text-slate-500 hover:bg-slate-50'}`}
        >
          <BarChart3 size={20} />
          <span className="hidden md:block">التحليلات</span>
        </button>

        {currentUser?.role === 'admin' && (
            <button 
            onClick={() => { setViewState('ADMIN_PANEL'); setSelectedGroupId(null); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${viewState === 'ADMIN_PANEL' ? 'bg-rose-50 text-rose-600 font-medium' : 'text-slate-500 hover:bg-slate-50'}`}
            >
            <Shield size={20} />
            <span className="hidden md:block">لوحة التحكم</span>
            </button>
        )}
      </nav>

      <div className="p-4 border-t border-rose-50">
        <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-slate-600 transition-colors">
          <LogOut size={20} />
          <span className="hidden md:block">تسجيل الخروج</span>
        </button>
      </div>
    </div>
  );

  const renderAdminPanel = () => (
      <div className="p-8 max-w-7xl mx-auto animate-fade-in h-full flex flex-col">
          <header className="mb-8">
            <h2 className="text-3xl font-serif text-slate-800 mb-2">لوحة التحكم</h2>
            <p className="text-slate-500">إدارة المستخدمين وصلاحيات الوصول ومجموعات الإنجاز.</p>
          </header>

          <div className="flex gap-4 border-b border-slate-200 mb-6">
              <button 
                onClick={() => setAdminTab('USERS')}
                className={`pb-3 px-4 font-medium transition-colors relative ${adminTab === 'USERS' ? 'text-rose-600' : 'text-slate-500 hover:text-slate-700'}`}
              >
                  المستخدمين
                  {adminTab === 'USERS' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-rose-600 rounded-t-md"></div>}
              </button>
              <button 
                onClick={() => setAdminTab('GROUPS')}
                className={`pb-3 px-4 font-medium transition-colors relative ${adminTab === 'GROUPS' ? 'text-rose-600' : 'text-slate-500 hover:text-slate-700'}`}
              >
                  المجموعات
                  {adminTab === 'GROUPS' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-rose-600 rounded-t-md"></div>}
              </button>
          </div>

          <div className="flex-1 overflow-y-auto">
              {adminTab === 'USERS' ? (
                  <div>
                      <div className="flex justify-end mb-4">
                          <button onClick={() => setIsUserModalOpen(true)} className="flex items-center gap-2 bg-slate-800 text-white px-4 py-2 rounded-xl text-sm hover:bg-slate-700 transition-colors">
                              <UserPlus size={16}/> إضافة مستخدم
                          </button>
                      </div>
                      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                          <table className="w-full text-right">
                              <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-medium">
                                  <tr>
                                      <th className="px-6 py-4">المستخدم</th>
                                      <th className="px-6 py-4">اسم الدخول</th>
                                      <th className="px-6 py-4">كلمة المرور</th>
                                      <th className="px-6 py-4">الصلاحية</th>
                                      <th className="px-6 py-4">إجراءات</th>
                                  </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                  {users.map(user => (
                                      <tr key={user.id} className="hover:bg-slate-50/50">
                                          <td className="px-6 py-4">
                                              <div className="flex items-center gap-3">
                                                  <img src={user.avatarUrl} className="w-8 h-8 rounded-full bg-slate-100" alt="" />
                                                  <span className="font-medium text-slate-700">{user.name}</span>
                                              </div>
                                          </td>
                                          <td className="px-6 py-4 text-slate-500">{user.username}</td>
                                          <td className="px-6 py-4 text-slate-400 font-mono">****</td>
                                          <td className="px-6 py-4">
                                              <span className={`text-xs px-2 py-1 rounded-md font-medium ${user.role === 'admin' ? 'bg-purple-100 text-purple-600' : 'bg-blue-100 text-blue-600'}`}>
                                                  {user.role === 'admin' ? 'مدير' : 'معلم'}
                                              </span>
                                          </td>
                                          <td className="px-6 py-4">
                                              {user.id !== currentUser?.id && (
                                                  <button onClick={() => handleDeleteUser(user.id)} className="p-2 text-rose-400 hover:bg-rose-50 rounded-lg transition-colors">
                                                      <Trash2 size={16} />
                                                  </button>
                                              )}
                                          </td>
                                      </tr>
                                  ))}
                              </tbody>
                          </table>
                      </div>
                  </div>
              ) : (
                <div>
                    <div className="flex justify-end mb-4">
                        <button onClick={() => setIsGroupModalOpen(true)} className="flex items-center gap-2 bg-slate-800 text-white px-4 py-2 rounded-xl text-sm hover:bg-slate-700 transition-colors">
                            <Plus size={16}/> إضافة مجموعة
                        </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {groups.map(group => (
                            <div key={group.id} className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className={`w-10 h-10 ${group.colorClass} rounded-lg flex items-center justify-center text-slate-700`}>
                                        <IconRenderer name={group.icon} size={20} />
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-slate-800">{group.name}</h4>
                                        <p className="text-xs text-slate-500">{group.posts.length} عنصر</p>
                                    </div>
                                </div>
                                <button onClick={() => handleDeleteGroup(group.id)} className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors">
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
              )}
          </div>

          {/* User Modal */}
          {isUserModalOpen && (
              <div className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                  <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
                      <h3 className="text-lg font-bold text-slate-800 mb-4">إضافة مستخدم جديد</h3>
                      <div className="space-y-3">
                          <input 
                            placeholder="الاسم الكامل" 
                            className="w-full p-2 border rounded-lg"
                            value={newUser.name}
                            onChange={e => setNewUser({...newUser, name: e.target.value})}
                          />
                          <input 
                            placeholder="اسم المستخدم (للدخول)" 
                            className="w-full p-2 border rounded-lg"
                            value={newUser.username}
                            onChange={e => setNewUser({...newUser, username: e.target.value})}
                          />
                          <input 
                            placeholder="كلمة المرور" 
                            type="password"
                            className="w-full p-2 border rounded-lg"
                            value={newUser.password}
                            onChange={e => setNewUser({...newUser, password: e.target.value})}
                          />
                          <select 
                            className="w-full p-2 border rounded-lg bg-white"
                            value={newUser.role}
                            onChange={e => setNewUser({...newUser, role: e.target.value as any})}
                          >
                              <option value="teacher">معلم</option>
                              <option value="admin">مدير</option>
                          </select>
                      </div>
                      <div className="flex justify-end gap-2 mt-6">
                          <button onClick={() => setIsUserModalOpen(false)} className="px-4 py-2 text-slate-500">إلغاء</button>
                          <button onClick={handleAddUser} className="px-4 py-2 bg-slate-800 text-white rounded-lg">حفظ</button>
                      </div>
                  </div>
              </div>
          )}

          {/* Group Modal */}
          {isGroupModalOpen && (
              <div className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                  <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
                      <h3 className="text-lg font-bold text-slate-800 mb-4">إضافة مجموعة جديدة</h3>
                      <div className="space-y-3">
                          <input 
                            placeholder="اسم المجموعة" 
                            className="w-full p-2 border rounded-lg"
                            value={newGroup.name}
                            onChange={e => setNewGroup({...newGroup, name: e.target.value})}
                          />
                          <textarea 
                            placeholder="وصف المجموعة" 
                            className="w-full p-2 border rounded-lg h-20 resize-none"
                            value={newGroup.description}
                            onChange={e => setNewGroup({...newGroup, description: e.target.value})}
                          />
                          <div>
                              <label className="text-xs text-slate-500 mb-1 block">الأيقونة</label>
                              <div className="flex flex-wrap gap-2">
                                  {GROUP_ICONS.map(icon => (
                                      <button 
                                        key={icon}
                                        onClick={() => setNewGroup({...newGroup, icon})}
                                        className={`p-2 rounded-lg border ${newGroup.icon === icon ? 'bg-slate-800 text-white border-slate-800' : 'bg-slate-50 border-slate-200 text-slate-500'}`}
                                      >
                                          <IconRenderer name={icon} size={16} />
                                      </button>
                                  ))}
                              </div>
                          </div>
                          <div>
                              <label className="text-xs text-slate-500 mb-1 block">اللون</label>
                              <div className="flex flex-wrap gap-2">
                                  {GROUP_COLORS.map(color => (
                                      <button 
                                        key={color}
                                        onClick={() => setNewGroup({...newGroup, color})}
                                        className={`w-8 h-8 rounded-full border-2 ${color} ${newGroup.color === color ? 'border-slate-800' : 'border-transparent'}`}
                                      />
                                  ))}
                              </div>
                          </div>
                      </div>
                      <div className="flex justify-end gap-2 mt-6">
                          <button onClick={() => setIsGroupModalOpen(false)} className="px-4 py-2 text-slate-500">إلغاء</button>
                          <button onClick={handleAddGroup} className="px-4 py-2 bg-slate-800 text-white rounded-lg">حفظ</button>
                      </div>
                  </div>
              </div>
          )}
      </div>
  );

  const renderDashboard = () => (
    <div className="p-8 max-w-7xl mx-auto animate-fade-in">
      <header className="mb-10">
        <h2 className="text-3xl font-serif text-slate-800 mb-2">إنجازات المدرسة</h2>
        <p className="text-slate-500">اختر فئة لإدارة المستندات والسجلات.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {groups.map(group => {
          // Get first 4 attachments from all posts in this group for preview
          const allAttachments = group.posts.flatMap(p => p.attachments);
          const previewAttachments = allAttachments.slice(0, 4);

          return (
            <div 
              key={group.id}
              onClick={() => { setSelectedGroupId(group.id); setViewState('GROUP_DETAIL'); }}
              className="group bg-white p-5 rounded-3xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-transparent hover:border-rose-100 cursor-pointer relative overflow-hidden flex flex-col h-full"
            >
              <div className={`absolute top-0 left-0 w-24 h-24 ${group.colorClass} rounded-full -ml-10 -mt-10 opacity-50 group-hover:scale-110 transition-transform`}></div>
              
              <div className="relative z-10 flex-1 flex flex-col">
                <div className={`w-10 h-10 ${group.colorClass} rounded-xl flex items-center justify-center text-slate-700 mb-3`}>
                  <IconRenderer name={group.icon} size={20} />
                </div>
                {/* Reduced font sizes */}
                <h3 className="text-lg font-bold text-slate-800 mb-1">{group.name}</h3>
                <p className="text-xs text-slate-500 mb-4 h-8 line-clamp-2 leading-relaxed">{group.description}</p>
                
                {/* Thumbnail Preview Section */}
                {previewAttachments.length > 0 ? (
                  <div className="grid grid-cols-4 gap-2 mb-4 mt-auto">
                    {previewAttachments.map((att, i) => {
                       const isImage = att.name.match(/\.(jpg|jpeg|png|gif|webp)$/i) || att.url.startsWith('blob:');
                       return (
                        <div key={i} className="aspect-square rounded-lg bg-slate-50 border border-slate-100 overflow-hidden flex items-center justify-center relative">
                          {isImage ? (
                            <img src={att.url} alt="" className="w-full h-full object-cover opacity-80" />
                          ) : (
                            <div className="text-slate-400 scale-75">
                               {att.type === AttachmentType.FILE ? <FileText size={20}/> : <LinkIcon size={20}/>}
                            </div>
                          )}
                        </div>
                       );
                    })}
                  </div>
                ) : (
                  <div className="mb-4 mt-auto h-12 rounded-lg border border-dashed border-slate-100 bg-slate-50/50 flex items-center justify-center">
                    <span className="text-[10px] text-slate-400">لا توجد ملفات</span>
                  </div>
                )}

                <div className="flex items-center justify-between pt-3 border-t border-slate-50">
                  <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">
                    {group.posts.length} عناصر
                  </span>
                  <span className="w-7 h-7 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-rose-500 group-hover:text-white transition-colors">
                    <ArrowLeft size={14} className="rotate-0 transform" /> 
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  const renderGroupDetail = () => {
    if (!selectedGroup) return null;
    return (
      <div className="p-6 md:p-8 max-w-7xl mx-auto animate-slide-in-right h-full flex flex-col">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 sticky top-0 z-10 bg-inherit backdrop-blur-md py-4">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => { setViewState('DASHBOARD'); setSelectedGroupId(null); }}
              className="p-2 rounded-xl bg-white text-slate-500 hover:text-slate-800 shadow-sm border border-slate-100 group"
            >
              <ArrowRight size={20} className="group-hover:scale-110 transition-transform"/>
            </button>
            <div>
              <h2 className="text-2xl font-serif text-slate-800">{selectedGroup.name}</h2>
              <p className="text-slate-500 text-sm">{selectedGroup.description}</p>
            </div>
          </div>
          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2 bg-slate-800 text-white px-6 py-3 rounded-xl hover:bg-slate-700 transition-all shadow-lg shadow-slate-200"
          >
            <Plus size={18} />
            <span>إضافة إنجاز</span>
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto pr-2 pl-2">
          {selectedGroup.posts.length === 0 ? (
            <div className="h-96 flex flex-col items-center justify-center text-slate-400 bg-white/50 rounded-3xl border-2 border-dashed border-slate-200">
              <FolderOpen size={48} className="mb-4 opacity-50" />
              <p className="text-lg">لا توجد إنجازات مسجلة حتى الآن.</p>
              <p className="text-sm">انقر على "إضافة إنجاز" للبدء في بناء هذه المجموعة.</p>
            </div>
          ) : (
            <div className="columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
              {selectedGroup.posts.map(post => (
                <div key={post.id} className="break-inside-avoid bg-white p-3 rounded-xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow relative group/card">
                  {currentUser?.role === 'admin' && (
                      <button 
                        onClick={(e) => { e.stopPropagation(); handleDeletePost(post.id); }}
                        className="absolute top-2 left-2 p-1.5 bg-white/80 hover:bg-rose-100 text-slate-400 hover:text-rose-500 rounded-full opacity-0 group-hover/card:opacity-100 transition-opacity z-10"
                      >
                          <Trash2 size={14} />
                      </button>
                  )}

                  <div className="flex justify-between items-start mb-2">
                    <span className="text-[10px] font-medium text-rose-500 bg-rose-50 px-1.5 py-0.5 rounded-md">
                      {new Date(post.date).toLocaleDateString('ar-EG')}
                    </span>
                    <button className="text-slate-300 hover:text-slate-600">
                      <MoreVertical size={14} />
                    </button>
                  </div>
                  
                  <h3 className="font-bold text-slate-800 text-sm mb-1">{post.title}</h3>
                  <p className="text-slate-600 text-xs leading-relaxed mb-2 line-clamp-3">{post.description}</p>
                  
                  {/* Attachments Preview - Grid Layout for Thumbnails */}
                  {post.attachments.length > 0 && (
                    <div className="grid grid-cols-3 gap-1.5 mb-2">
                      {post.attachments.map(att => {
                         const isImage = att.name.match(/\.(jpg|jpeg|png|gif|webp)$/i) || att.url.startsWith('blob:');
                         const isPDF = att.name.toLowerCase().endsWith('.pdf');
                         const isDrive = att.type === AttachmentType.GOOGLE_DRIVE;
                         
                         return (
                          <div 
                            key={att.id} 
                            onClick={() => setPreviewAttachment(att)}
                            className="aspect-square bg-slate-50 rounded-lg overflow-hidden border border-slate-100 hover:border-rose-300 cursor-pointer relative group flex items-center justify-center transition-all"
                          >
                            {isImage ? (
                              <img src={att.url} alt={att.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                            ) : (
                              <div className="flex flex-col items-center gap-1 text-slate-400 group-hover:text-rose-500">
                                {isPDF ? <FileText size={16} /> : 
                                 isDrive ? <HardDrive size={16} /> : 
                                 <LinkIcon size={16} />}
                                <span className="text-[8px] px-1 text-center line-clamp-1">{isPDF ? 'PDF' : 'LINK'}</span>
                              </div>
                            )}
                            
                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                                <Eye className="text-white opacity-0 group-hover:opacity-100 drop-shadow-md" size={16} />
                            </div>
                          </div>
                         );
                      })}
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2 border-t border-slate-50">
                    <div className="flex items-center gap-1">
                      <div className="w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-600">
                        {post.author.charAt(0)}
                      </div>
                      <span className="text-[10px] text-slate-500">{post.author}</span>
                    </div>
                    <button className="flex items-center gap-1 text-slate-400 hover:text-rose-500 transition-colors">
                      <Heart size={14} />
                      <span className="text-[10px]">{post.likes}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        <AddPostModal 
          isOpen={isAddModalOpen} 
          onClose={() => setIsAddModalOpen(false)}
          onAdd={handleAddPost}
          groupName={selectedGroup.name}
        />
        
        {/* Preview Modal */}
        {previewAttachment && (
          <FilePreviewModal 
            attachment={previewAttachment} 
            onClose={() => setPreviewAttachment(null)} 
          />
        )}
      </div>
    );
  };

  const renderAnalytics = () => {
    // Basic Calculations for Charts
    const postsPerGroup = groups.map(g => ({ name: g.name, count: g.posts.length, fill: g.colorClass.replace('bg-', 'text-').replace('-100', '-500') })); 
    
    const COLORS = ['#fb7185', '#c084fc', '#34d399', '#fbbf24', '#60a5fa'];

    return (
      <div className="p-8 max-w-7xl mx-auto h-full overflow-y-auto">
        <header className="mb-8">
          <h2 className="text-3xl font-serif text-slate-800 mb-2">رؤى الذكاء الاصطناعي والتحليلات</h2>
          <p className="text-slate-500">بدعم من Gemini لتحليل اتجاهات أداء المدرسة.</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Chart 1 */}
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-semibold text-slate-700 mb-4">التوزيع حسب المجموعة</h3>
            <div className="h-64" dir="ltr"> {/* Charts usually render LTR internally even in RTL pages for axis */}
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={postsPerGroup}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="count"
                  >
                    {postsPerGroup.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2 */}
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 col-span-1 lg:col-span-2">
            <h3 className="text-lg font-semibold text-slate-700 mb-4">نظرة عامة على النشاط</h3>
            <div className="h-64" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={postsPerGroup}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} interval={0} />
                  <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} />
                  <RechartsTooltip cursor={{fill: '#fff1f2'}} />
                  <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                    {postsPerGroup.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* AI Section */}
        <div className="bg-gradient-to-br from-rose-50 to-white p-8 rounded-3xl shadow-sm border border-rose-100">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-rose-100 text-rose-600 rounded-lg">
                <Sparkles size={24} />
              </div>
              <div>
                <h3 className="text-xl font-serif text-slate-800">التقرير الشهري الذكي</h3>
                <p className="text-sm text-slate-500">قم بإنشاء ملخص احترافي لجميع الإنجازات.</p>
              </div>
            </div>
            <button 
              onClick={handleGenerateAnalytics}
              disabled={isAnalyzing}
              className="px-6 py-2 bg-slate-800 text-white rounded-xl hover:bg-slate-700 disabled:opacity-50 transition-all shadow-lg shadow-slate-200 flex items-center gap-2"
            >
              {isAnalyzing ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
              {isAnalyzing ? 'جاري التحليل...' : 'إصدار التقرير'}
            </button>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-100 min-h-[200px] prose prose-rose max-w-none prose-headings:font-serif">
            {analyticsResult ? (
              <ReactMarkdown>{analyticsResult}</ReactMarkdown>
            ) : (
              <div className="flex flex-col items-center justify-center h-48 text-slate-400 text-center">
                <Sparkles size={32} className="mb-2 opacity-50" />
                <p>انقر على "إصدار التقرير" للسماح لـ Gemini بتحليل بيانات مدرستك.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  if (viewState === 'LOGIN') {
    return <Login onLogin={handleLogin} users={users} />;
  }

  return (
    <div className="flex bg-[#fdf2f8] min-h-screen font-sans text-slate-600">
      {renderSidebar()}
      <main className="flex-1 h-screen overflow-hidden">
        {viewState === 'DASHBOARD' && renderDashboard()}
        {viewState === 'GROUP_DETAIL' && renderGroupDetail()}
        {viewState === 'ANALYTICS' && renderAnalytics()}
        {viewState === 'ADMIN_PANEL' && renderAdminPanel()}
      </main>
    </div>
  );
};

export default App;