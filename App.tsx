import React from 'react';
import ConceptPhotosetExpander from './components/ConceptPhotosetExpander';

const Header: React.FC = () => (
  <header className="py-4 px-8">
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 bg-amber-400 rounded-md flex items-center justify-center">
        <span className="text-black font-bold text-2xl">D</span>
      </div>
      <h1 className="text-xl font-bold tracking-wider text-white">DINHKHACTIEN STUDIO</h1>
    </div>
  </header>
);

const App: React.FC = () => {
  return (
    <div className="min-h-screen bg-black text-gray-200 font-sans">
      <Header />
      <main className="p-4 md:p-8">
        <header className="text-center mb-8">
            <h1 className="text-4xl font-bold text-white tracking-tight">Mở Rộng Bộ Ảnh</h1>
            <p className="text-amber-400 mt-1">Một ảnh đẹp → cả bộ ảnh cùng concept. Tải ảnh gốc, chọn góc & dáng mới để AI tạo ra bộ ảnh liền mạch.</p>
        </header>
        <ConceptPhotosetExpander />
      </main>
    </div>
  );
};

export default App;
