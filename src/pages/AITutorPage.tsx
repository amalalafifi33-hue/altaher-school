/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Sparkles,
  Send,
  GraduationCap,
  BookOpen,
  User,
  Bot,
  Loader2,
  HelpCircle,
  Lightbulb,
} from 'lucide-react';
import { storage } from '../lib/storage';

export const AITutorPage: React.FC = () => {
  const auth = storage.getAuthState();
  const grades = storage.getGrades();
  const subjects = storage.getSubjects();

  const [selectedGrade, setSelectedGrade] = useState(grades[3]?.name_ar || 'الصف الرابع الأساسي');
  const [selectedSubject, setSelectedSubject] = useState('الرياضيات');
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [chatHistory, setChatHistory] = useState<Array<{ sender: 'user' | 'ai'; text: string }>>([
    {
      sender: 'ai',
      text: `أهلاً بك يا بطل! أنا "رفيق الطاهر" المساعد الذكي التعليمي لمدرسة الطاهر. 
أنا هنا لأساعدك في فهم الدروس، وتبسيط المسائل خطوة بخطوة، وشرح المفاهيم العلمية واللغوية بطريقة سهلة وممتعة! 
ما الذي تحب أن نتعلمه معاً اليوم؟`,
    },
  ]);

  const quickQuestions: Record<string, string[]> = {
    'الرياضيات': [
      'كيف أحفظ جدول ضرب 7 و 8 بحيل حسابية سريعة؟',
      'اشرح لي فكرة الكسور المتكافئة بمثال البيتزا',
      'ما هي خطوات القسمة المطولة على رقم واحد؟',
    ],
    'اللغة العربية': [
      'كيف أفرّق بسهولة بين التاء المربوطة والهاء في نهاية الكلمة؟',
      'ما هي علامات إعراب الفاعل والمفعول به؟',
      'اشرح لي أركان الجملة الاسمية مع أمثلة جميلة',
    ],
    'العلوم العامة': [
      'كيف تصنع النباتات غذاءها بعملية البناء الضوئي؟',
      'ما هو الفرق بين المواد الموصلة والمواد العازلة للكهرباء؟',
      'لماذا نرى البرق قبل أن نسمع صوت الرعد؟',
    ],
    'اللغة الإنجليزية': [
      'How do I use Present Simple vs Present Continuous?',
      'Can you give me 5 new vocabulary words with examples?',
      'Help me write a short paragraph about my favorite hobby',
    ],
  };

  const handleSendMessage = async (msgText: string) => {
    const textToSend = msgText || inputMessage;
    if (!textToSend.trim() || isLoading) return;

    const newHistory = [...chatHistory, { sender: 'user' as const, text: textToSend }];
    setChatHistory(newHistory);
    setInputMessage('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai-tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          gradeLevel: selectedGrade,
          subjectName: selectedSubject,
          studentName: auth.user?.full_name || 'البطل',
        }),
      });

      const data = await response.json();
      if (data.reply) {
        setChatHistory([...newHistory, { sender: 'ai', text: data.reply }]);
      } else {
        setChatHistory([
          ...newHistory,
          {
            sender: 'ai',
            text: 'أحسنت التفكير! حاول إعادة صياغة السؤال أو اختر موضوعاً تعليمياً وسأشرحه لك بالخطوات.',
          },
        ]);
      }
    } catch (err) {
      setChatHistory([
        ...newHistory,
        {
          sender: 'ai',
          text: 'عذراً يا بطل، يبدو أن هناك ضغطاً مؤقتاً في الاتصال. يمكنك إعادة المحاولة وسأكون معك دائماً!',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-teal-800 via-emerald-800 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 bg-emerald-700/60 backdrop-blur-md px-3.5 py-1 rounded-full text-xs font-bold text-emerald-200">
            <Sparkles className="w-4 h-4 text-emerald-300" />
            <span>المساعد الذكي التعليمي لمدرسة الطاهر</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black font-['Tajawal'] tracking-tight">
            رفيق الطاهر للتعلم الذكي
          </h1>
          <p className="text-xs sm:text-sm text-emerald-100 leading-relaxed">
            مساعدك المدرسي الخاص لفهم الدروس الصعبة، حل المسائل خطوة بخطوة، والتفوق في كافة المواد الدراسية.
          </p>
        </div>

        {/* Grade and Subject Pickers */}
        <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20 text-xs space-y-2.5 w-full md:w-auto">
          <div>
            <label className="block text-emerald-200 font-bold mb-1">الصف الدراسي:</label>
            <select
              value={selectedGrade}
              onChange={e => setSelectedGrade(e.target.value)}
              className="w-full bg-slate-900/80 border border-white/20 rounded-xl px-3 py-1.5 text-xs text-white"
            >
              {grades.map(g => (
                <option key={g.id} value={g.name_ar}>{g.name_ar}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-emerald-200 font-bold mb-1">المادة الدراسية:</label>
            <select
              value={selectedSubject}
              onChange={e => setSelectedSubject(e.target.value)}
              className="w-full bg-slate-900/80 border border-white/20 rounded-xl px-3 py-1.5 text-xs text-white"
            >
              <option value="الرياضيات">الرياضيات</option>
              <option value="اللغة العربية">اللغة العربية</option>
              <option value="العلوم العامة">العلوم العامة</option>
              <option value="اللغة الإنجليزية">اللغة الإنجليزية</option>
            </select>
          </div>
        </div>
      </div>

      {/* Quick Prompts Suggestions */}
      <div className="space-y-2">
        <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
          <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
          <span>أسئلة شائعة مقترحة في {selectedSubject}:</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {(quickQuestions[selectedSubject] || quickQuestions['الرياضيات']).map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(q)}
              className="px-3 py-1.5 rounded-xl bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 border border-slate-200 text-xs font-medium transition-colors cursor-pointer text-right shadow-2xs"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Messages Feed */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-4 sm:p-6 min-h-[420px] max-h-[550px] overflow-y-auto space-y-4">
        {chatHistory.map((item, idx) => (
          <div
            key={idx}
            className={`flex items-start gap-3 ${
              item.sender === 'user' ? 'flex-row-reverse' : ''
            }`}
          >
            <div
              className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 shadow-xs ${
                item.sender === 'user'
                  ? 'bg-slate-800 text-white'
                  : 'bg-emerald-600 text-white'
              }`}
            >
              {item.sender === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
            </div>

            <div
              className={`max-w-[82%] sm:max-w-xl p-4 rounded-3xl text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                item.sender === 'user'
                  ? 'bg-slate-800 text-white rounded-tl-xs'
                  : 'bg-slate-50 border border-slate-200/80 text-slate-800 rounded-tr-xs'
              }`}
            >
              {item.text}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center gap-2 text-xs text-slate-500 p-2">
            <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
            <span>رفيق الطاهر يجهز لك شرحاً مبسطاً خطوة بخطوة...</span>
          </div>
        )}
      </div>

      {/* Input Box */}
      <form
        onSubmit={e => {
          e.preventDefault();
          handleSendMessage(inputMessage);
        }}
        className="flex items-center gap-3 bg-white p-2.5 rounded-3xl border border-slate-200 shadow-md"
      >
        <input
          type="text"
          value={inputMessage}
          onChange={e => setInputMessage(e.target.value)}
          placeholder={`اكتب سؤالك أو المسألة التي تود شرحها في مادة ${selectedSubject}...`}
          className="flex-1 px-4 py-2.5 text-xs sm:text-sm text-slate-800 focus:outline-none"
        />

        <button
          type="submit"
          disabled={!inputMessage.trim() || isLoading}
          className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl text-xs sm:text-sm transition-all shadow-md shadow-emerald-600/20 disabled:opacity-40 cursor-pointer flex items-center gap-2"
        >
          <span>إرسال</span>
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
