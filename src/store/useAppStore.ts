import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useDataStore } from './useDataStore';

export type Language = 'en' | 'am' | 'ar';
export type Screen = 
  | 'landing' 
  | 'auth' 
  | 'admin_dashboard' 
  | 'admin_students' 
  | 'admin_tuition' 
  | 'admin_teachers' 
  | 'admin_finance'
  | 'admin_courses'
  | 'admin_attendance'
  | 'admin_teacher_attendance'
  | 'admin_payroll'
  | 'admin_telegram'
  | 'admin_semester_closure'
  | 'admin_roster'
  | 'teacher_dashboard'
  | 'teacher_roster'
  | 'teacher_attendance'
  | 'teacher_gradebook'
  | 'teacher_schedule'
  | 'teacher_salary'
  | 'account_settings';

export type Role = 'admin' | 'teacher' | null;

interface User {
  id: string;
  name: string;
  username: string;
}

interface AppState {
  currentScreen: Screen;
  currentLanguage: Language;
  rtlMode: boolean;
  authenticated: boolean;
  currentUser: User | null;
  userRole: Role;
  /** Persisted password hash (plain string for local offline use) */
  userPassword: string;

  setScreen: (screen: Screen) => void;
  setLanguage: (lang: Language) => void;
  login: (username: string, password?: string) => boolean;
  logout: () => void;
  /** Update profile display name and/or username */
  updateUserProfile: (updates: Partial<Pick<User, 'name' | 'username'>>) => void;
  /** Change password — stores new password in persisted state */
  updatePassword: (newPassword: string) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      currentScreen: 'landing',
      currentLanguage: 'en',
      rtlMode: false,
      authenticated: false,
      currentUser: null,
      userRole: null,
      userPassword: '',

      setScreen: (screen) => set({ currentScreen: screen }),
      setLanguage: (lang) => set({ 
        currentLanguage: lang, 
        rtlMode: lang === 'ar' 
      }),
      login: (username, password) => {
        const { teachers, admins, dataLoaded } = useDataStore.getState();
        if (!dataLoaded) return false; // Still fetching from DB, block login
        
        const admin = admins.find(a => a.username === username);
        if (admin && password && ((admin.password && password === admin.password) || (!admin.password && password.length >= 6))) {
          set({
            authenticated: true,
            userRole: 'admin',
            userPassword: password,
            currentUser: { id: admin.id, name: admin.fullName, username: admin.username },
            currentScreen: 'admin_dashboard'
          });
          return true;
        }

        const teacher = teachers.find(t => t.username === username);
        if (teacher && password && ((teacher.password && password === teacher.password) || (!teacher.password && password === 'password123'))) {
          set({
            authenticated: true,
            userRole: 'teacher',
            userPassword: password,
            currentUser: { id: teacher.id, name: teacher.fullName, username: teacher.username },
            currentScreen: 'teacher_dashboard'
          });
          return true;
        }
        return false;
      },
      logout: () => set({ 
        authenticated: false, 
        currentUser: null, 
        userRole: null, 
        currentScreen: 'landing' 
      }),
      updateUserProfile: (updates) => set((state) => ({
        currentUser: state.currentUser ? { ...state.currentUser, ...updates } : state.currentUser,
      })),
      updatePassword: (newPassword) => set({ userPassword: newPassword }),
    }),
    {
      name: 'al-imam-app-storage',
    }
  )
);
