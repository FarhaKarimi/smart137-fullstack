
import React, { useState, useCallback, useEffect } from 'react';
import { type Report, type User, type Role, ReportStatusEnum } from './types.ts';
import Header from './components/Header.tsx';
import ReportForm from './components/ReportForm.tsx';
import Confirmation from './components/Confirmation.tsx';
import StatusTracker from './components/StatusTracker.tsx';
import MyReports from './components/MyReports.tsx';
import Auth from './components/Auth.tsx';
import AdminDashboard from './components/AdminDashboard.tsx';
import ProfileModal from './components/ProfileModal.tsx';
import { authService, reportService } from './services/api.ts';

type View = 'form' | 'confirmation' | 'tracking' | 'my-reports' | 'admin-dashboard';

const App: React.FC = () => {
  const [view, setView] = useState<View>('form');
  const [showProfileModal, setShowProfileModal] = useState(false);
  
  // Data States
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(false);

  // Auth State
  const [user, setUser] = useState<User | null>(() => {
      const savedSession = localStorage.getItem('smart137_currentUser');
      return savedSession ? JSON.parse(savedSession) : null;
  });

  // Load Data Effect
    const refreshData = useCallback(async () => {
        if (!user) return;
        setIsLoadingData(true);

        try {
            const userId = (user.id ?? user.phoneNumber ?? "").trim();

            if (user.role === "ADMIN") {
                const fetchedReports = await reportService.getAll();
                setReports(fetchedReports);

                const fetchedUsers = await authService.getAllUsers();
                setAllUsers(fetchedUsers);
            } else {
                // ✅ این خط مهمه: فقط گزارش‌های خود کاربر
                const fetchedReports = await reportService.getMine(userId);
                setReports(fetchedReports);
            }
        } catch (err) {
            console.error("Failed to fetch data", err);
        } finally {
            setIsLoadingData(false);
        }
    }, [user]);


  // Initial Data Load
  useEffect(() => {
      if (user) {
          refreshData();
      }
  }, [user, refreshData]);

  // Update view based on role login
  useEffect(() => {
    if (user) {
        if (user.role === 'ADMIN') {
            setView('admin-dashboard');
        } else {
            if (view === 'admin-dashboard') setView('form');
        }
    }
  }, [user]);

  // Active Report States
  const [activeReportId, setActiveReportId] = useState<string | null>(null);
  const [editingReportId, setEditingReportId] = useState<string | null>(null);

  const handleLogin = useCallback(async (identifier: string, password: string, fullName: string, role: Role) => {
      try {
        let loggedInUser: User;
        
        // Try to login
        try {
            loggedInUser = await authService.login(identifier, password);
        } catch (error) {
            // If login fails (and not admin), try to register
            if (role !== 'ADMIN') {
                 if (!fullName) throw new Error("برای ثبت نام نام الزامی است");
                 const newUser: User = {
                    id: identifier,
                    phoneNumber: identifier,
                    fullName,
                    role,
                    password
                 };
                 loggedInUser = await authService.register(newUser);
            } else {
                throw error;
            }
        }

        setUser(loggedInUser);
        localStorage.setItem('smart137_currentUser', JSON.stringify(loggedInUser));
      } catch (err: any) {
          alert(err.message || "خطا در ورود به سیستم");
      }
  }, []);

  const handleLogout = useCallback(() => {
      setUser(null);
      localStorage.removeItem('smart137_currentUser');
      setView('form');
      setActiveReportId(null);
      setEditingReportId(null);
      setReports([]);
  }, []);

  const handleUpdatePassword = useCallback(async (newPassword: string) => {
      if (!user) return;
      try {
          await authService.updatePassword(user, newPassword);
          const updatedUser = { ...user, password: newPassword };
          setUser(updatedUser);
          localStorage.setItem('smart137_currentUser', JSON.stringify(updatedUser));
          alert("رمز عبور با موفقیت تغییر کرد.");
      } catch (err) {
          alert("خطا در تغییر رمز عبور");
      }
  }, [user]);

  const handleReportSubmit = useCallback(async (reportData: Omit<Report, 'trackingCode' | 'status' | 'createdAt' | 'userId'>) => {
    if (!user) return;

    try {
        if (editingReportId) {
            // Update existing report
            const existing = reports.find(r => r.trackingCode === editingReportId);
            if (existing) {
                const updatedReport = { ...existing, ...reportData, status: ReportStatusEnum.SUBMITTED };
                await reportService.update(updatedReport);
                
                // Refresh local state
                setReports(prev => prev.map(r => r.trackingCode === editingReportId ? updatedReport : r));
                setActiveReportId(editingReportId);
                setEditingReportId(null);
                setView('tracking');
            }
        } else {
            // Create new report
            const newReportPayload: Report = {
                ...reportData,
                userId: (user.id ?? user.phoneNumber).trim(),
                trackingCode: `UM-${Date.now().toString().slice(-6)}`,
                status: ReportStatusEnum.SUBMITTED,
                createdAt: new Date(),
            };
            
            const savedReport = await reportService.create(newReportPayload);
            
            setReports(prev => [savedReport, ...prev]);
            
            if (user.role === 'ADMIN') {
                alert(`گزارش با کد ${savedReport.trackingCode} ثبت شد.`);
                refreshData(); // Refresh admin list
            } else {
                setActiveReportId(savedReport.trackingCode);
                setView('confirmation');
            }
        }
    } catch (err) {
        alert("خطا در ثبت گزارش. لطفاً مجدداً تلاش کنید.");
    }
  }, [editingReportId, user, reports, refreshData]);

  // Admin update
  const handleAdminUpdateReport = useCallback(async (updatedReport: Report) => {
    try {
        await reportService.update(updatedReport);
        setReports(prev => prev.map(r => 
            r.trackingCode === updatedReport.trackingCode ? updatedReport : r
        ));
    } catch (err) {
        alert("خطا در بروزرسانی وضعیت گزارش");
    }
  }, []);

  const handleTrackReport = useCallback(() => {
    if (activeReportId) {
      setView('tracking');
    }
  }, [activeReportId]);

  const handleCreateNewReport = useCallback(() => {
    setActiveReportId(null);
    setEditingReportId(null);
    setView('form');
  }, []);

  const handleGoToMyReports = useCallback(() => {
    setView('my-reports');
  }, []);

  const handleSelectReport = useCallback((report: Report) => {
    setActiveReportId(report.trackingCode);
    setEditingReportId(null);
    setView('tracking');
  }, []);

  const handleCancelReport = useCallback(async (trackingCode: string) => {
    const report = reports.find(r => r.trackingCode === trackingCode);
    if (report) {
        const updated = { ...report, status: ReportStatusEnum.CANCELLED };
        await reportService.update(updated);
        setReports(prev => prev.map(r => r.trackingCode === trackingCode ? updated : r));
        setActiveReportId(null);
        setView('my-reports');
    }
  }, [reports]);
  
  const handleEditReport = useCallback((trackingCode: string) => {
      setEditingReportId(trackingCode);
      setView('form');
  }, []);
  
  const handleCancelEdit = useCallback(() => {
      setEditingReportId(null);
      if (activeReportId) {
          setView('tracking');
      } else {
          setView('my-reports');
      }
  }, [activeReportId]);

  const handleRateReport = useCallback(async (trackingCode: string, rating: number) => {
    const report = reports.find(r => r.trackingCode === trackingCode);
    if (report) {
        const updated = { ...report, rating };
        await reportService.update(updated);
        setReports(prev => prev.map(r => r.trackingCode === trackingCode ? updated : r));
    }
  }, [reports]);

  // Filter reports
    const userReports = user && user.role !== "ADMIN"
        ? reports.filter(r => r.userId === (user.id ?? user.phoneNumber).trim())
        : [];
  const activeReport = reports.find(r => r.trackingCode === activeReportId);
  const editingReport = reports.find(r => r.trackingCode === editingReportId);

  if (!user) {
      return <Auth onLogin={handleLogin} />;
  }

  // Admin View
  if (user.role === 'ADMIN') {
      return (
        <div className="min-h-screen text-slate-800 bg-slate-100">
             <Header 
                user={user} 
                onGoHome={() => {}} 
                onGoToReports={() => {}} 
                onLogout={handleLogout} 
                onChangePassword={() => setShowProfileModal(true)}
             />
             <main className="container mx-auto p-4 mt-2">
                 {isLoadingData ? (
                     <div className="text-center py-10">در حال دریافت اطلاعات...</div>
                 ) : (
                     <AdminDashboard 
                        reports={reports} 
                        users={allUsers}
                        onUpdateReport={handleAdminUpdateReport}
                        onManualSubmit={handleReportSubmit}
                     />
                 )}
             </main>
             {showProfileModal && (
                 <ProfileModal 
                    onClose={() => setShowProfileModal(false)}
                    onUpdatePassword={handleUpdatePassword}
                    currentUserName={user.fullName}
                 />
             )}
        </div>
      );
  }

  // Citizen View
  const renderUserContent = () => {
    switch (view) {
      case 'form':
        return (
            <ReportForm 
                onSubmit={handleReportSubmit} 
                initialData={editingReport} 
                onCancelEdit={handleCancelEdit}
            />
        );
      case 'confirmation':
        if (activeReport) {
          return (
            <Confirmation
              trackingCode={activeReport.trackingCode}
              onTrack={handleTrackReport}
              onNewReport={handleCreateNewReport}
            />
          );
        }
        return <ReportForm onSubmit={handleReportSubmit} />;
      case 'tracking':
        if (activeReport) {
          return (
            <StatusTracker 
                report={activeReport} 
                onNewReport={handleCreateNewReport}
                onCancelReport={handleCancelReport}
                onEditReport={handleEditReport}
                onRateReport={handleRateReport}
            />
          );
        }
        return <MyReports reports={userReports} onSelectReport={handleSelectReport} onNewReport={handleCreateNewReport} />;
      case 'my-reports':
        return (
            <MyReports 
                reports={userReports} 
                onSelectReport={handleSelectReport} 
                onNewReport={handleCreateNewReport}
            />
        );
      default:
        return <ReportForm onSubmit={handleReportSubmit} />;
    }
  };

  return (
    <div className="min-h-screen text-slate-800 pb-10">
      <Header 
        user={user} 
        onGoHome={handleCreateNewReport} 
        onGoToReports={handleGoToMyReports} 
        onLogout={handleLogout} 
        onChangePassword={() => setShowProfileModal(true)}
      />
      <main className="container mx-auto max-w-2xl p-4 mt-2">
        {isLoadingData ? (
            <div className="text-center py-10">در حال بارگذاری...</div>
        ) : (
            renderUserContent()
        )}
      </main>
      
      {showProfileModal && (
         <ProfileModal 
            onClose={() => setShowProfileModal(false)}
            onUpdatePassword={handleUpdatePassword}
            currentUserName={user.fullName}
         />
      )}
    </div>
  );
};

export default App;
