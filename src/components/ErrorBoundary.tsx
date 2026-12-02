import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unexpected application error',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center px-4 bg-[#f4efff] dark:bg-[#0d0b14] text-zinc-900 dark:text-zinc-100">
          <div className="max-w-md w-full rounded-2xl bg-white/80 dark:bg-[#1a1528]/90 backdrop-blur-xl border border-purple-200/60 dark:border-white/15 p-6 text-center shadow-lg">
            <h1 className="text-lg font-bold">เกิดข้อผิดพลาดในการโหลดหน้าเว็บ</h1>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              กรุณารีเฟรชหน้าใหม่อีกครั้ง หากยังมีปัญหาสามารถแจ้งผู้พัฒนาได้ทันที
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 px-5 py-2 rounded-full bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold cursor-pointer transition-colors"
            >
              รีเฟรชหน้าเว็บ
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
