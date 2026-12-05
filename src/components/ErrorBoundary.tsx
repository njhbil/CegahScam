import { Component } from "react";
import type { ReactNode } from "react";

// Tanpa ini, satu galat saat menggambar halaman membuat layar putih kosong.
export default class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;

    return (
      <main className="flex min-h-dvh items-center justify-center px-4">
        <div role="alert" className="w-full max-w-sm rounded-3xl bg-white px-7 py-8 text-center shadow-xl">
          <h1 className="text-xl font-bold text-[#446685]">Halaman gagal ditampilkan</h1>
          <p className="mt-2 text-sm leading-relaxed text-[#5B6B7C]">
            Muat ulang halaman ini. Kalau masih gagal, kembali ke beranda.
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <button type="button" onClick={() => window.location.reload()} className="cs-pop-confirm">
              Muat ulang
            </button>
            <button type="button" onClick={() => window.location.assign("/")} className="cs-pop-cancel">
              Ke beranda
            </button>
          </div>
        </div>
      </main>
    );
  }
}
