import Link from 'next/link';

export default function OfflinePage() {
  return (
    <main className="min-h-screen bg-[#FAF7F2] flex items-center justify-center p-6">
      <div className="hanji-card rounded-2xl max-w-md w-full p-6 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-[#E5EFEA] text-[#2F5D50] mx-auto flex items-center justify-center font-editorial font-bold text-xl">
          결
        </div>
        <h1 className="font-editorial text-xl font-bold text-[#1F2421]">
          네트워크 연결이 원활하지 않습니다
        </h1>
        <p className="text-sm text-[#5C645E] leading-relaxed">
          오프라인 상태에서는 민감 건강정보 보호를 위해 서버 데이터를 불러오지 않습니다.
          연결을 확인한 뒤 다시 시도해주세요.
        </p>
        <Link
          href="/"
          className="inline-flex items-center justify-center rounded-xl bg-[#2F5D50] text-white px-5 py-2.5 text-sm font-medium hover:bg-[#24483E] transition-colors"
        >
          홈으로 다시 연결하기
        </Link>
      </div>
    </main>
  );
}
