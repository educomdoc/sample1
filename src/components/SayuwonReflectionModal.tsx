import React, { useState, useEffect } from 'react';
import {
  X,
  MessageSquareHeart,
  Heart,
  Send,
  Sparkles,
  MapPin,
  Building2,
  Trees,
  User,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import {
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  doc,
  updateDoc,
  increment,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../lib/firebase';

export interface SayuwonReflection {
  id: string;
  author: string;
  plant: string;
  spot: string;
  content: string;
  likes: number;
  createdAt?: Timestamp | null;
}

interface SayuwonReflectionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PLANT_OPTIONS = [
  '구미 사업장',
  '군산 사업장',
  '대구 사업장',
  '안성 사업장',
  '유구 사업장',
  '울산 사업장',
  '본사 / 기타',
];

const SPOT_OPTIONS = [
  '사유원 전체',
  '치허문',
  '소대 (전망대)',
  '소요헌 (예술관)',
  '풍설기천년 (모과나무 숲)',
  '유원 (바람의 정원)',
  '명정 (물의 사유정원)',
  '가가빈빈 (카페)',
  '몽몽차방 (다도실)',
];

export const SayuwonReflectionModal: React.FC<SayuwonReflectionModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [reflections, setReflections] = useState<SayuwonReflection[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Form states
  const [author, setAuthor] = useState('');
  const [plant, setPlant] = useState('구미 사업장');
  const [spot, setSpot] = useState('사유원 전체');
  const [content, setContent] = useState('');
  const [likedMap, setLikedMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!isOpen) return;

    setIsLoading(true);
    setErrorMessage(null);

    const q = query(
      collection(db, 'sayuwon_reflections'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items: SayuwonReflection[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            author: data.author || '익명의 참가자',
            plant: data.plant || '도레이첨단소재',
            spot: data.spot || '사유원',
            content: data.content || '',
            likes: typeof data.likes === 'number' ? data.likes : 0,
            createdAt: data.createdAt || null,
          };
        });
        setReflections(items);
        setIsLoading(false);
      },
      (error) => {
        console.error('Firestore snapshot error:', error);
        setErrorMessage('소감을 불러오는 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.');
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, [isOpen]);

  // Handle ESC key to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      await addDoc(collection(db, 'sayuwon_reflections'), {
        author: author.trim() || '도레이 가족',
        plant,
        spot,
        content: content.trim(),
        likes: 0,
        createdAt: serverTimestamp(),
      });

      setContent('');
      // Keep author and plant for ease of writing additional comments
    } catch (err) {
      console.error('Failed to add reflection:', err);
      setErrorMessage('소감 등록에 실패했습니다. 네트워크 연결을 확인해 주세요.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLike = async (reflectionId: string) => {
    if (likedMap[reflectionId]) return;

    setLikedMap((prev) => ({ ...prev, [reflectionId]: true }));
    try {
      const ref = doc(db, 'sayuwon_reflections', reflectionId);
      await updateDoc(ref, {
        likes: increment(1),
      });
    } catch (err) {
      console.error('Failed to like reflection:', err);
      setLikedMap((prev) => ({ ...prev, [reflectionId]: false }));
    }
  };

  const formatTimestamp = (ts?: Timestamp | null) => {
    if (!ts || !ts.toDate) return '방금 전';
    try {
      const date = ts.toDate();
      const month = date.getMonth() + 1;
      const day = date.getDate();
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      return `${month}월 ${day}일 ${hours}:${minutes}`;
    } catch {
      return '';
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-[#fcfaf7] w-full max-w-2xl max-h-[90vh] rounded-3xl shadow-2xl border border-[#e5d8cb] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#21432c] via-[#2d5a3c] to-[#3a6b4a] text-white p-5 sm:p-6 relative flex items-start justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 text-[#b9e6c4] text-xs font-semibold mb-2">
              <Trees className="w-3.5 h-3.5" />
              <span>군위 사유원 (思惟園)</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold font-serif-kr flex items-center gap-2">
              <MessageSquareHeart className="w-6 h-6 text-[#9fe3b0]" />
              <span>사유원 소감 공유</span>
            </h3>
            <p className="text-xs sm:text-sm text-white/80 mt-1">
              10만 평 숲과 건축 거장들의 공간에서 부부가 함께 느낀 사유와 감동을 기록하고 나눠보세요.
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="닫기"
            className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors flex-shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body: Scrollable */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* Write Box */}
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-2xl p-4 sm:p-5 border border-[#e8dcd0] shadow-sm space-y-3"
          >
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#2d5a3c] mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>나만의 사유원 소감 남기기</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {/* Author */}
              <div>
                <label className="block text-[11px] font-semibold text-[#6e6154] mb-1">
                  작성자 (이름 / 호칭)
                </label>
                <div className="relative">
                  <User className="w-3.5 h-3.5 absolute left-2.5 top-3 text-[#998b7e]" />
                  <input
                    type="text"
                    placeholder="예: 홍길동 부부"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    maxLength={20}
                    className="w-full pl-8 pr-3 py-2 text-xs sm:text-sm rounded-xl border border-[#dfd0c1] bg-[#fdfcf9] focus:outline-none focus:border-[#2d5a3c] focus:ring-1 focus:ring-[#2d5a3c]"
                  />
                </div>
              </div>

              {/* Plant */}
              <div>
                <label className="block text-[11px] font-semibold text-[#6e6154] mb-1">
                  소속 사업장
                </label>
                <div className="relative">
                  <Building2 className="w-3.5 h-3.5 absolute left-2.5 top-3 text-[#998b7e]" />
                  <select
                    value={plant}
                    onChange={(e) => setPlant(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 text-xs sm:text-sm rounded-xl border border-[#dfd0c1] bg-[#fdfcf9] focus:outline-none focus:border-[#2d5a3c] focus:ring-1 focus:ring-[#2d5a3c]"
                  >
                    {PLANT_OPTIONS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Spot */}
              <div>
                <label className="block text-[11px] font-semibold text-[#6e6154] mb-1">
                  가장 인상 깊었던 거점
                </label>
                <div className="relative">
                  <MapPin className="w-3.5 h-3.5 absolute left-2.5 top-3 text-[#998b7e]" />
                  <select
                    value={spot}
                    onChange={(e) => setSpot(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 text-xs sm:text-sm rounded-xl border border-[#dfd0c1] bg-[#fdfcf9] focus:outline-none focus:border-[#2d5a3c] focus:ring-1 focus:ring-[#2d5a3c]"
                  >
                    {SPOT_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Content text */}
            <div>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="사유원에서 아내와 함께 나눈 이야기, 풍경을 바라보며 느낀 감정, 추천하고 싶은 장소 등을 자유롭게 들려주세요."
                rows={3}
                maxLength={500}
                className="w-full p-3 text-xs sm:text-sm rounded-xl border border-[#dfd0c1] bg-[#fdfcf9] focus:outline-none focus:border-[#2d5a3c] focus:ring-1 focus:ring-[#2d5a3c] placeholder:text-[#a09489] resize-none"
              />
              <div className="flex items-center justify-between text-[11px] text-[#938478] mt-1">
                <span>공개 공유되며 동료 부부들과 함께 열람할 수 있습니다.</span>
                <span>{content.length}/500자</span>
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                disabled={isSubmitting || !content.trim()}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#2d5a3c] hover:bg-[#23472f] disabled:bg-[#a8baa4] text-white text-xs sm:text-sm font-bold shadow-sm transition-all"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>등록 중...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>소감 등록하기</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Error Banner */}
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* List of Reflections */}
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <h4 className="text-sm font-bold text-[#2d2722] flex items-center gap-1.5">
                <span>동료 참가자 소감</span>
                <span className="text-xs font-mono font-bold bg-[#e8efe9] text-[#2d5a3c] px-2 py-0.5 rounded-full">
                  {reflections.length}
                </span>
              </h4>
              <span className="text-[11px] text-[#85776c]">실시간 업데이트</span>
            </div>

            {isLoading ? (
              <div className="py-12 text-center text-[#8e8175] flex flex-col items-center justify-center gap-2">
                <Loader2 className="w-6 h-6 animate-spin text-[#2d5a3c]" />
                <span className="text-xs">사유원 소감을 불러오는 중입니다...</span>
              </div>
            ) : reflections.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 text-center border border-[#ece0d4] text-[#8e8175]">
                <Trees className="w-8 h-8 mx-auto text-[#a5c2aa] mb-2" />
                <p className="text-sm font-semibold text-[#4f4339]">
                  아직 등록된 소감이 없습니다.
                </p>
                <p className="text-xs text-[#8c7f73] mt-1">
                  사유원을 거닐며 느낀 첫 번째 소감의 주인공이 되어보세요!
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {reflections.map((item) => {
                  const isLiked = likedMap[item.id];
                  return (
                    <div
                      key={item.id}
                      className="bg-white rounded-2xl p-4 sm:p-5 border border-[#e9ded2] shadow-2xs hover:shadow-xs transition-shadow"
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs font-bold text-[#241f1b]">
                            {item.author}
                          </span>
                          <span className="text-[10px] font-semibold text-[#2d5a3c] bg-[#eaf2e7] px-2 py-0.5 rounded-md">
                            {item.plant}
                          </span>
                          <span className="text-[10px] text-[#7d6f62] bg-[#f5ede3] px-2 py-0.5 rounded-md flex items-center gap-0.5">
                            <MapPin className="w-2.5 h-2.5" />
                            {item.spot}
                          </span>
                        </div>
                        <span className="text-[11px] text-[#9c8e82] flex-shrink-0">
                          {formatTimestamp(item.createdAt)}
                        </span>
                      </div>

                      <p className="text-xs sm:text-sm text-[#453c34] leading-relaxed whitespace-pre-line mb-3">
                        {item.content}
                      </p>

                      <div className="flex items-center justify-end">
                        <button
                          onClick={() => handleLike(item.id)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs transition-colors ${
                            isLiked
                              ? 'bg-rose-50 text-rose-600 font-bold border border-rose-200'
                              : 'bg-[#faf6f1] hover:bg-rose-50 text-[#7a6d61] hover:text-rose-600 border border-[#ecdcd0]'
                          }`}
                        >
                          <Heart
                            className={`w-3.5 h-3.5 ${
                              isLiked ? 'fill-rose-500 text-rose-500' : ''
                            }`}
                          />
                          <span>공감 {item.likes}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-3.5 sm:p-4 bg-[#f4ebe1] border-t border-[#e2d4c5] flex items-center justify-between text-xs text-[#706458]">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Firebase 실시간 연동 중</span>
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-white hover:bg-[#eae0d4] text-[#4d4237] font-semibold border border-[#d8c8b7] transition-colors"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};
