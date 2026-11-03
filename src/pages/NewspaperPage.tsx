/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Newspaper,
  Calendar,
  Vote,
  Sparkles,
  HelpCircle,
  BookOpen,
  Award,
  ChevronRight,
  ChevronLeft,
  Flame,
  CheckCircle,
  Archive,
  Eye,
  Plus,
} from 'lucide-react';
import { storage } from '../lib/storage';

export const NewspaperPage: React.FC = () => {
  const auth = storage.getAuthState();
  const newspapers = storage.getNewspapers();
  const [selectedIssueId, setSelectedIssueId] = useState<string>(newspapers[0]?.id || '');
  const activeIssue = newspapers.find(n => n.id === selectedIssueId) || newspapers[0];
  const articles = storage.getNewspaperArticles(activeIssue?.id);

  // Puzzle reveal answers state
  const [revealedPuzzles, setRevealedPuzzles] = useState<Record<string, boolean>>({});
  // Poll vote selected state
  const [votedPolls, setVotedPolls] = useState<Record<string, number>>({});

  // Admin New Issue Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newIssueNumber, setNewIssueNumber] = useState(newspapers.length + 15);
  const [newIssueTitle, setNewIssueTitle] = useState('');
  const [newIssueSummary, setNewIssueSummary] = useState('');
  const [newIssueCover, setNewIssueCover] = useState('https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1200&q=80');

  const handleCreateIssue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newIssueTitle) return;
    const issue = storage.createNewspaperIssue(
      newIssueNumber,
      newIssueTitle,
      new Date().toISOString().split('T')[0],
      newIssueSummary,
      newIssueCover
    );
    setSelectedIssueId(issue.id);
    setShowCreateModal(false);
  };

  const handleVote = (articleId: string, optionIndex: number) => {
    if (votedPolls[articleId] !== undefined) return;
    storage.voteOnPoll(articleId, optionIndex);
    setVotedPolls(prev => ({ ...prev, [articleId]: optionIndex }));
  };

  const togglePuzzleReveal = (articleId: string) => {
    setRevealedPuzzles(prev => ({ ...prev, [articleId]: !prev[articleId] }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Newspaper Masthead */}
      <div className="bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 text-white rounded-3xl p-6 sm:p-10 shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-amber-900/60 backdrop-blur-md px-3.5 py-1 rounded-full text-xs font-black">
              <Newspaper className="w-4 h-4 text-amber-300" />
              <span>مجلة وجريدة مدرسة الطاهر الأسبوعية التفاعلية</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black font-['Tajawal'] tracking-tight">
              جريدة الطاهر التعليمية
            </h1>
            <p className="text-xs sm:text-sm text-amber-100 leading-relaxed">
              منبر إعلامي وتربوي أسبوعي يعرض إبداعات الطلاب، أخبار المدرسة، زوايا العلوم واللغات، وتحديات الذكاء الأسبوعية.
            </p>
          </div>

          {/* Admin issue creator button */}
          {(auth.role === 'admin' || auth.role === 'vice_principal') && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-5 py-3 bg-white text-slate-900 font-black rounded-2xl text-xs sm:text-sm shadow-md hover:bg-amber-50 transition-colors flex items-center gap-2 cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4 text-amber-600" />
              <span>إصدار عدد أسبوعي جديد</span>
            </button>
          )}
        </div>
      </div>

      {/* Issues Bar & Archive Selector */}
      <div className="flex items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex-wrap">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
          <Archive className="w-4 h-4 text-amber-600" />
          <span>تصفح الأعداد الأسبوعية:</span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto">
          {newspapers.map(issue => (
            <button
              key={issue.id}
              onClick={() => setSelectedIssueId(issue.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                selectedIssueId === issue.id
                  ? 'bg-amber-500 text-white shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              العدد {issue.issue_number}
            </button>
          ))}
        </div>
      </div>

      {/* Main Magazine Layout */}
      {activeIssue && (
        <div className="space-y-8">
          {/* Issue Header Bar */}
          <div className="border-b-2 border-slate-900 pb-3 flex flex-col sm:flex-row sm:items-center justify-between text-xs text-slate-600 font-bold gap-2">
            <span>مدرسة الطاهر التعليمية • السنة الدراسية 2026/2027</span>
            <span className="text-amber-800 font-black text-sm">{activeIssue.title}</span>
            <span className="font-mono">تاريخ الصدور: {new Date(activeIssue.publication_date).toLocaleDateString('ar-EG', { dateStyle: 'long' })}</span>
          </div>

          {/* Top Feature: Cover & Lead Story */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              <div className="relative rounded-3xl overflow-hidden border border-slate-200 shadow-md">
                <img
                  src={activeIssue.cover_image}
                  alt={activeIssue.title}
                  className="w-full h-80 sm:h-96 object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/40 to-transparent p-6 sm:p-8 flex flex-col justify-end text-white space-y-2">
                  <span className="text-xs bg-amber-500 text-slate-950 font-black px-2.5 py-1 rounded-md w-fit">
                    غلاف العدد {activeIssue.issue_number}
                  </span>
                  <h2 className="text-xl sm:text-3xl font-black font-['Tajawal']">
                    {activeIssue.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-200 line-clamp-2">
                    {activeIssue.summary}
                  </p>
                </div>
              </div>
            </div>

            {/* Sidebar: Star of the Week & Quick Highlights */}
            <div className="space-y-4">
              <div className="bg-gradient-to-br from-amber-500/10 to-yellow-500/20 rounded-3xl p-6 border border-amber-300 space-y-4">
                <div className="flex items-center gap-2 text-amber-900 font-black text-xs uppercase">
                  <Award className="w-4 h-4 text-amber-600" />
                  <span>نجم الأسبوع في هذا العدد</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center font-black">
                    <Award className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-slate-900">عمر طاهر العفيفي</h3>
                    <span className="text-xs font-bold text-amber-800">الصف الرابع الأساسي</span>
                  </div>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed bg-white/80 p-3 rounded-2xl border border-amber-200">
                  "التفوق في مسابقات الرياضيات والحساب الذهني، والأخلاق الرفيعة ومساعدة زملائه في الفصل."
                </p>
              </div>

              {/* Personality of the Week Spotlight */}
              {articles.filter(a => a.category === 'personality').map(pArt => (
                <div key={pArt.id} className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-2 text-xs">
                  <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                    شخصية الأسبوع
                  </span>
                  <h3 className="text-sm font-bold text-slate-900">{pArt.title}</h3>
                  <p className="text-slate-600 leading-relaxed">{pArt.content}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Section: News & Corner Columns */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.filter(a => a.category === 'school_news').map(art => (
              <div key={art.id} className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-3">
                <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                  أخبار المدرسة
                </span>
                <h3 className="text-base font-bold text-slate-900">{art.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{art.content}</p>
                <div className="text-[11px] text-slate-400 pt-2 border-t border-slate-100">
                  بقلم: {art.author_name}
                </div>
              </div>
            ))}

            {articles.filter(a => a.category === 'did_you_know').map(art => (
              <div key={art.id} className="bg-emerald-50/70 rounded-3xl p-6 border border-emerald-200 shadow-xs space-y-3">
                <span className="text-[10px] font-bold text-emerald-900 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                  هل تعلم؟
                </span>
                <h3 className="text-base font-bold text-emerald-950">{art.title}</h3>
                <p className="text-xs text-emerald-900 leading-relaxed">{art.content}</p>
                <div className="text-[11px] text-emerald-700 pt-2 border-t border-emerald-200/60">
                  إعداد: {art.author_name}
                </div>
              </div>
            ))}

            {/* Puzzles & Riddles */}
            {articles.filter(a => a.category === 'puzzles').map(art => (
              <div key={art.id} className="bg-purple-50/70 rounded-3xl p-6 border border-purple-200 shadow-xs space-y-3">
                <span className="text-[10px] font-bold text-purple-900 bg-purple-100 px-2.5 py-0.5 rounded-full flex items-center gap-1 w-fit">
                  <HelpCircle className="w-3 h-3" />
                  <span>ألغاز ومسابقات</span>
                </span>
                <h3 className="text-base font-bold text-purple-950">{art.title}</h3>
                <p className="text-xs text-purple-900 leading-relaxed">{art.content}</p>

                {revealedPuzzles[art.id] ? (
                  <div className="p-3 bg-white rounded-xl border border-purple-200 text-xs font-bold text-purple-800">
                    الحل: {art.puzzle_answer}
                  </div>
                ) : (
                  <button
                    onClick={() => togglePuzzleReveal(art.id)}
                    className="w-full py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
                  >
                    انقر هنا لكشف الحل
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Interactive Challenge & Poll Section */}
          {articles.filter(a => a.category === 'weekly_challenge').map(art => {
            const hasVoted = votedPolls[art.id] !== undefined;
            return (
              <div key={art.id} className="bg-gradient-to-br from-slate-900 to-teal-950 text-white rounded-3xl p-6 sm:p-10 shadow-xl space-y-6">
                <div className="max-w-2xl space-y-2">
                  <div className="inline-flex items-center gap-1.5 bg-amber-500 text-slate-950 px-3 py-0.5 rounded-full text-xs font-black">
                    <Vote className="w-3.5 h-3.5" />
                    <span>تحدي الأسبوع التفاعلي المباشر</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black font-['Tajawal']">{art.title}</h2>
                  <p className="text-xs text-slate-300 leading-relaxed">{art.content}</p>
                </div>

                {art.poll_data && (
                  <div className="space-y-3 max-w-xl">
                    <div className="text-xs font-bold text-amber-300">
                      {art.poll_data.question}
                    </div>

                    <div className="space-y-2">
                      {art.poll_data.options.map((opt, oIdx) => (
                        <button
                          key={oIdx}
                          disabled={hasVoted}
                          onClick={() => handleVote(art.id, oIdx)}
                          className={`w-full p-3.5 rounded-2xl border text-xs font-bold flex items-center justify-between transition-all cursor-pointer ${
                            hasVoted && votedPolls[art.id] === oIdx
                              ? 'bg-amber-500 text-slate-950 border-amber-400'
                              : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
                          }`}
                        >
                          <span>{opt.text}</span>
                          <span className="font-mono text-[11px] bg-black/30 px-2 py-0.5 rounded-md">
                            {opt.votes} صوت
                          </span>
                        </button>
                      ))}
                    </div>

                    {hasVoted && (
                      <p className="text-[11px] text-emerald-400 font-bold">
                        شكراً لمشاركتك! تم احتساب صوتك في تحدي هذا العدد بنجاح.
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Admin Create Issue Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 text-xs">
            <h3 className="text-base font-bold text-slate-800">إصدار عدد جديد من الجريدة المدرسية</h3>
            <form onSubmit={handleCreateIssue} className="space-y-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">رقم العدد الأسبوعي:</label>
                <input
                  type="number"
                  value={newIssueNumber}
                  onChange={e => setNewIssueNumber(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">عنوان العدد الرئيسي:</label>
                <input
                  type="text"
                  value={newIssueTitle}
                  onChange={e => setNewIssueTitle(e.target.value)}
                  placeholder="مثال: العدد الخامس عشر - أسبوع العلوم واللغة"
                  required
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">مقدمة وملخص العدد:</label>
                <textarea
                  value={newIssueSummary}
                  onChange={e => setNewIssueSummary(e.target.value)}
                  placeholder="ملخص أبرز محتويات العدد..."
                  rows={3}
                  required
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                ></textarea>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">رابط صورة الغلاف:</label>
                <input
                  type="url"
                  value={newIssueCover}
                  onChange={e => setNewIssueCover(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono"
                  dir="ltr"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold"
                >
                  نشر العدد رسمياً
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
