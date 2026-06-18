import { useEffect } from 'react';
import { useAppStore } from './store/useAppStore';
import { useDataStore } from './store/useDataStore';
import LandingPage from './pages/LandingPage';
import Authentication from './pages/Authentication';
import MainLayout from './components/layout/MainLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import StudentLedgerHub from './pages/admin/StudentLedgerHub';
import TeacherLedgerHub from './pages/admin/TeacherLedgerHub';
import InstituteFinanceTracker from './pages/admin/InstituteFinanceTracker';
import CourseManagement from './pages/admin/CourseManagement';
import TelegramHub from './pages/admin/TelegramHub';
import SemesterClosure from './pages/admin/SemesterClosure';
import AdminRoster from './pages/admin/AdminRoster';
import TeacherAttendancePage from './pages/admin/TeacherAttendancePage';
import StudentRoster from './pages/teacher/StudentRoster';
import AttendanceSystem from './pages/teacher/AttendanceSystem';
import Gradebook from './pages/teacher/Gradebook';
import MySchedule from './pages/teacher/MySchedule';
import MySalaryLedger from './pages/teacher/MySalaryLedger';
import AccountSettings from './pages/AccountSettings';

const ADMIN_SCREENS = ['admin_dashboard', 'admin_students', 'admin_teachers', 'admin_teacher_attendance', 'admin_finance', 'admin_courses', 'admin_telegram', 'admin_semester_closure', 'admin_roster', 'account_settings'];
const TEACHER_SCREENS = ['teacher_dashboard', 'teacher_roster', 'teacher_attendance', 'teacher_gradebook', 'teacher_schedule', 'teacher_salary', 'account_settings'];

function App() {
  const { currentScreen, currentLanguage, rtlMode, userRole, authenticated } = useAppStore();
  const fetchInitialData = useDataStore(state => state.fetchInitialData);

  useEffect(() => {
    fetchInitialData();
  }, [fetchInitialData]);

  useEffect(() => {
    document.documentElement.lang = currentLanguage;
    document.documentElement.dir = rtlMode ? 'rtl' : 'ltr';
    if (rtlMode) {
      document.body.classList.add('rtl');
    } else {
      document.body.classList.remove('rtl');
    }
  }, [currentLanguage, rtlMode]);

  const renderScreen = () => {
    if (!authenticated) {
      if (currentScreen === 'landing') return <LandingPage />;
      if (currentScreen === 'auth') return <Authentication />;
      return <LandingPage />;
    }

    return (
      <MainLayout>
        {userRole === 'admin' ? (
          <>
            {currentScreen === 'admin_dashboard'  && <AdminDashboard />}
            {currentScreen === 'admin_students'   && <StudentLedgerHub />}
            {currentScreen === 'admin_teachers'   && <TeacherLedgerHub />}
            {currentScreen === 'admin_finance'    && <InstituteFinanceTracker />}
            {currentScreen === 'admin_courses'    && <CourseManagement />}
            {currentScreen === 'admin_teacher_attendance' && <TeacherAttendancePage />}
            {currentScreen === 'admin_telegram'   && <TelegramHub />}
            {currentScreen === 'admin_semester_closure' && <SemesterClosure />}
            {currentScreen === 'admin_roster'     && <AdminRoster />}
            {currentScreen === 'account_settings' && <AccountSettings />}
            {!ADMIN_SCREENS.includes(currentScreen) && <AdminDashboard />}
          </>
        ) : (
          <>
            {currentScreen === 'teacher_dashboard'  && <TeacherDashboard />}
            {currentScreen === 'teacher_roster'     && <StudentRoster />}
            {currentScreen === 'teacher_attendance' && <AttendanceSystem />}
            {currentScreen === 'teacher_gradebook'  && <Gradebook />}
            {currentScreen === 'teacher_schedule'   && <MySchedule />}
            {currentScreen === 'teacher_salary'     && <MySalaryLedger />}
            {currentScreen === 'account_settings'   && <AccountSettings />}
            {!TEACHER_SCREENS.includes(currentScreen) && <TeacherDashboard />}
          </>
        )}
      </MainLayout>
    );
  };

  return (
    <div className="min-h-screen font-sans">
      {renderScreen()}
    </div>
  );
}

export default App;
