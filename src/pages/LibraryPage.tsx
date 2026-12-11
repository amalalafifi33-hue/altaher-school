/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  BookOpen,
  Search,
  Filter,
  Download,
  FileText,
  Video,
  Presentation,
  ExternalLink,
  Lock,
  Sparkles,
} from 'lucide-react';
import { storage } from '../lib/storage';

const ministryPacks = [
  {
    "grade": 1,
    "subject": "التربية الوطنية والحياتية",
    "url": "https://moe.edu.ps/storage/app/gaza/subjects/%D8%A7%D9%84%D8%AA%D8%B1%D8%A8%D9%8A%D8%A9%20%D8%A7%D9%84%D9%88%D8%B7%D9%86%D9%8A%D8%A9%20%D9%A1%20%D8%AC%D9%85%D9%8A%D8%B9%20%D8%A7%D9%84%D9%85%D8%AA%D9%85%D8%A7%D8%B2%D8%AC%D8%A9%20%D8%BA%D8%B2%D8%A9.pdf"
  },
  {
    "grade": 1,
    "subject": "اللغة الإنجليزية",
    "url": "https://moe.edu.ps/storage/app/gaza/subjects/%D8%A7%D9%86%D8%AC%D9%84%D9%8A%D8%B2%D9%8A%20%D9%A1%20%D9%85%D8%AA%D9%85%D8%A7%D8%B2%D8%AC%D8%A9%20%D8%BA%D8%B2%D8%A9.pdf"
  },
  {
    "grade": 1,
    "subject": "الرياضيات",
    "url": "https://moe.edu.ps/storage/app/gaza/subjects/%D8%B1%D9%8A%D8%A7%D8%B6%D9%8A%D8%A7%D8%AA%D9%A1%D9%83%D9%84%20%D8%A7%D9%84%D9%85%D8%AA%D9%85%D8%A7%D8%B2%D8%AC%D8%A9%20%D8%BA%D8%B2%D8%A9.pdf"
  },
  {
    "grade": 1,
    "subject": "اللغة العربية",
    "url": "https://moe.edu.ps/storage/app/gaza/subjects/%D9%84%D8%BA%D8%AA%D9%86%D8%A7%20%D8%A7%D9%84%D8%AC%D9%85%D9%8A%D9%84%D8%A9%20%D9%A1%20%D9%85%D8%AA%D9%85%D8%A7%D8%B2%D8%AC%D8%A9%20%D8%BA%D8%B2%D8%A9.pdf"
  },
  {
    "grade": 2,
    "subject": "التربية الوطنية والحياتية",
    "url": "https://moe.edu.ps/storage/app/gaza/subjects/%D8%A7%D9%84%D8%AA%D8%B1%D8%A8%D9%8A%D8%A9%20%D8%A7%D9%84%D9%88%D8%B7%D9%86%D9%8A%D8%A9%20%D9%88%D8%A7%D9%84%D8%AD%D9%8A%D8%A7%D8%AA%D9%8A%D8%A9%20%D9%A2%20%D8%AC%D9%85%D9%8A%D8%B9%20%D8%A7%D9%84%D9%85%D8%AA%D9%85%D8%A7%D8%B2%D8%AC%D8%A9%20%D8%BA%D8%B2%D8%A9.pdf"
  },
  {
    "grade": 2,
    "subject": "اللغة الإنجليزية",
    "url": "https://moe.edu.ps/storage/app/gaza/subjects/%D8%A7%D9%86%D8%AC%D9%84%D9%8A%D8%B2%D9%8A%20%D9%A2%20%D9%85%D8%AA%D9%85%D8%A7%D8%B2%D8%AC%D8%A9%20%D8%BA%D8%B2%D8%A9.pdf"
  },
  {
    "grade": 2,
    "subject": "الرياضيات",
    "url": "https://moe.edu.ps/storage/app/gaza/subjects/%D8%A7%D9%84%D8%B1%D9%8A%D8%A7%D8%B6%D9%8A%D8%A7%D8%AA%20%D9%A2%20%D8%AC%D9%85%D9%8A%D8%B9%20%D8%A7%D9%84%D9%85%D8%AA%D9%85%D8%A7%D8%B2%D8%AC%D8%A9%20%D8%BA%D8%B2%D8%A9.pdf"
  },
  {
    "grade": 2,
    "subject": "اللغة العربية",
    "url": "https://moe.edu.ps/storage/app/gaza/subjects/%D8%A7%D9%84%D9%84%D8%BA%D8%A9%20%D8%A7%D9%84%D8%B9%D8%B1%D8%A8%D9%8A%D8%A9%20%D9%A2%20%D8%AC%D9%85%D9%8A%D8%B9%20%D8%A7%D9%84%D9%85%D8%AA%D9%85%D8%A7%D8%B2%D8%AC%D8%A9%20%D8%BA%D8%B2%D8%A9.pdf"
  },
  {
    "grade": 3,
    "subject": "العلوم والحياة",
    "url": "https://moe.edu.ps/storage/app/gaza/subjects/%D8%A7%D9%84%D8%B9%D9%84%D9%88%D9%85%20%D9%88%D8%A7%D9%84%D8%AD%D9%8A%D8%A7%D8%A9%20%D9%A3%20%D9%88%D8%AD%D8%AF%D8%A7%D8%AA%20%D9%85%D8%AA%D9%85%D8%A7%D8%B2%D8%AC%D8%A9%20%D8%BA%D8%B2%D8%A9.pdf"
  },
  {
    "grade": 3,
    "subject": "اللغة الإنجليزية",
    "url": "https://moe.edu.ps/storage/app/gaza/subjects/%D8%A7%D9%86%D8%AC%D9%84%D9%8A%D8%B2%D9%8A%20%D9%A3%20%D9%85%D8%AA%D9%85%D8%A7%D8%B2%D8%AC%D8%A9%20%D8%BA%D8%B2%D8%A9.pdf"
  },
  {
    "grade": 3,
    "subject": "الرياضيات",
    "url": "https://moe.edu.ps/storage/app/gaza/subjects/%D8%B1%D9%8A%D8%A7%D8%B6%D9%8A%D8%A7%D8%AA%20%D9%A3%20%D8%AC%D9%85%D9%8A%D8%B9%20%D8%A7%D9%84%D9%85%D8%AA%D9%85%D8%A7%D8%B2%D8%AC%D8%A9%20%D8%BA%D8%B2%D8%A9.pdf"
  },
  {
    "grade": 3,
    "subject": "اللغة العربية",
    "url": "https://moe.edu.ps/storage/app/gaza/subjects/%D8%A7%D9%84%D9%84%D8%BA%D8%A9%20%D8%A7%D9%84%D8%B9%D8%B1%D8%A8%D9%8A%D8%A9%20%D9%A3%20%D8%AC%D9%85%D9%8A%D8%B9%20%D8%A7%D9%84%D9%85%D8%AA%D9%85%D8%A7%D8%B2%D8%AC%D8%A9%20%D8%BA%D8%B2%D8%A9.pdf"
  },
  {
    "grade": 4,
    "subject": "العلوم والحياة",
    "url": "https://moe.edu.ps/storage/app/gaza/subjects/%D8%A7%D9%84%D8%B9%D9%84%D9%88%D9%85%20%D9%88%D8%A7%D9%84%D8%AD%D9%8A%D8%A7%D8%A9%20%D9%A4%20%D9%88%D8%AD%D8%AF%D8%A7%D8%AA%20%D9%85%D8%AA%D9%85%D8%A7%D8%B2%D8%AC%D8%A9%20%D8%BA%D8%B2%D8%A9.pdf"
  },
  {
    "grade": 4,
    "subject": "اللغة الإنجليزية",
    "url": "https://moe.edu.ps/storage/app/gaza/subjects/%D8%A7%D9%86%D8%AC%D9%84%D9%8A%D8%B2%D9%8A%20%D9%A4%20%D9%85%D8%AA%D9%85%D8%A7%D8%B2%D8%AC%D8%A9%20%D8%BA%D8%B2%D8%A9.pdf"
  },
  {
    "grade": 4,
    "subject": "الرياضيات",
    "url": "https://moe.edu.ps/storage/app/gaza/subjects/%D8%B1%D9%8A%D8%A7%D8%B6%D9%8A%D8%A7%D8%AA%20%D9%A4%20%D8%AC%D9%85%D9%8A%D8%B9%20%D8%A7%D9%84%D9%85%D8%AA%D9%85%D8%A7%D8%B2%D8%AC%D8%A9%20%D8%BA%D8%B2%D8%A9.pdf"
  },
  {
    "grade": 4,
    "subject": "اللغة العربية",
    "url": "https://moe.edu.ps/storage/app/gaza/subjects/%D8%B9%D8%B1%D8%A8%D9%8A%20%D8%B1%D8%A7%D8%A8%D8%B9%20%D9%85%D8%AA%D9%85%D8%A7%D8%B2%D8%AC%D8%A9%20%D8%BA%D8%B2%D8%A9.pdf"
  },
  {
    "grade": 5,
    "subject": "العلوم والحياة",
    "url": "https://moe.edu.ps/m/4070"
  },
  {
    "grade": 5,
    "subject": "اللغة الإنجليزية",
    "url": "https://moe.edu.ps/m/4071"
  },
  {
    "grade": 5,
    "subject": "الرياضيات",
    "url": "https://moe.edu.ps/m/4072"
  },
  {
    "grade": 5,
    "subject": "اللغة العربية",
    "url": "https://moe.edu.ps/m/4073"
  },
  {
    "grade": 6,
    "subject": "العلوم والحياة",
    "url": "https://moe.edu.ps/m/4074"
  },
  {
    "grade": 6,
    "subject": "اللغة الإنجليزية",
    "url": "https://moe.edu.ps/m/4075"
  },
  {
    "grade": 6,
    "subject": "الرياضيات",
    "url": "https://moe.edu.ps/m/4076"
  },
  {
    "grade": 6,
    "subject": "اللغة العربية",
    "url": "https://moe.edu.ps/m/4077"
  },
  {
    "grade": 7,
    "subject": "العلوم والحياة",
    "url": "https://moe.edu.ps/m/4078"
  },
  {
    "grade": 7,
    "subject": "اللغة الإنجليزية",
    "url": "https://moe.edu.ps/m/4079"
  },
  {
    "grade": 7,
    "subject": "الرياضيات",
    "url": "https://moe.edu.ps/m/4080"
  },
  {
    "grade": 7,
    "subject": "اللغة العربية",
    "url": "https://moe.edu.ps/m/4081"
  },
  {
    "grade": 8,
    "subject": "العلوم والحياة",
    "url": "https://moe.edu.ps/m/4083"
  },
  {
    "grade": 8,
    "subject": "اللغة الإنجليزية",
    "url": "https://moe.edu.ps/m/4085"
  },
  {
    "grade": 8,
    "subject": "الرياضيات",
    "url": "https://moe.edu.ps/m/4086"
  },
  {
    "grade": 8,
    "subject": "اللغة العربية",
    "url": "https://moe.edu.ps/m/4084"
  },
  {
    "grade": 9,
    "subject": "العلوم والحياة",
    "url": "https://moe.edu.ps/m/4089"
  },
  {
    "grade": 9,
    "subject": "اللغة الإنجليزية",
    "url": "https://moe.edu.ps/m/4090"
  },
  {
    "grade": 9,
    "subject": "الرياضيات",
    "url": "https://moe.edu.ps/m/4091"
  },
  {
    "grade": 9,
    "subject": "اللغة العربية",
    "url": "https://moe.edu.ps/m/4092"
  }
];

function MinistryPacks() {
  const [grade,setGrade]=useState('all');
  const [subject,setSubject]=useState('all');
  const [busy,setBusy]=useState('');
  const [message,setMessage]=useState('');
  const [saved,setSaved]=useState<string[]>([]);
  const cacheName='altaher-official-packs-v1';
  React.useEffect(()=>{if('caches' in window)caches.open(cacheName).then(c=>c.keys()).then(keys=>setSaved(keys.map(k=>k.url))).catch(()=>{});},[]);
  async function getPdf(url:string) {
    const cached='caches' in window?await caches.match(url):undefined;
    if(cached)return cached;
    const response=await fetch(url,{credentials:'omit'});
    if(!response.ok)throw new Error('PDF unavailable');
    const blob=await response.clone().blob();
    const signature=await blob.slice(0,5).text();
    if(signature!=='%PDF-')throw new Error('Not a PDF');
    if('caches' in window){try{const c=await caches.open(cacheName);await c.put(url,response.clone());setSaved(s=>Array.from(new Set([...s,url])));}catch{}}
    return response;
  }
  async function download(p:typeof ministryPacks[number]) {
    setBusy(p.url);setMessage('');
    try {
      const response=await getPdf(p.url);
      const blob=await response.blob();const u=URL.createObjectURL(blob);
      const a=document.createElement('a');a.href=u;a.download='رزمة '+p.subject+' - الصف '+p.grade+'.pdf';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);
      setMessage('تم تجهيز ملف الرزمة للتنزيل.');
    }catch{setMessage(navigator.onLine?'قد يمنع موقع الوزارة التنزيل المباشر من تطبيق آخر. افتح الرزمة من المصدر ثم استخدم زر التنزيل أو المشاركة في المتصفح.':'هذه الرزمة غير محفوظة على الجهاز. اتصل بالإنترنت لتنزيلها أولاً.');}finally{setBusy('');}
  }
  async function openPack(p:typeof ministryPacks[number]){
    if(!saved.includes(p.url)){window.open(p.url,'_blank','noopener,noreferrer');return;}
    const tab=window.open('','_blank');try{const response=await getPdf(p.url);const url=URL.createObjectURL(await response.blob());if(tab){tab.opener=null;tab.location.href=url;}else location.href=url;setTimeout(()=>URL.revokeObjectURL(url),600000);}catch{tab?.close();setMessage('تعذر فتح النسخة المحفوظة.');}
  }
  const filtered=ministryPacks.filter(p=>(grade==='all'||String(p.grade)===grade)&&(subject==='all'||p.subject===subject));
  return <section className="bg-white border border-blue-200 rounded-3xl p-5 space-y-4" aria-label="الرزم التعليمية الرسمية">
    <div><h2 className="text-xl font-black text-blue-800">الرزم التعليمية الرسمية – قطاع غزة</h2><p className="text-sm text-slate-600 mt-2">وزارة التربية والتعليم الفلسطينية • الصفوف ١–٩ • ملفات PDF</p><a className="text-sm text-blue-700 underline" href="https://moe.edu.ps/gaza/subjects" target="_blank" rel="noreferrer">المصدر الرسمي للوزارة</a></div>
    <div className="flex flex-wrap gap-3"><select aria-label="صف الرزمة" className="border rounded-xl p-2" value={grade} onChange={e=>setGrade(e.target.value)}><option value="all">كل الصفوف</option>{Array.from({length:9},(_,i)=><option key={i} value={i+1}>الصف {i+1}</option>)}</select><select aria-label="مادة الرزمة" className="border rounded-xl p-2" value={subject} onChange={e=>setSubject(e.target.value)}><option value="all">كل المواد</option>{Array.from(new Set(ministryPacks.map(p=>p.subject))).map(s=><option key={s}>{s}</option>)}</select></div>
    {message&&<p role="status" className="text-sm text-slate-700 bg-slate-100 rounded-xl p-3">{message}</p>}
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">{filtered.map(p=><article key={p.url} className="border border-slate-200 rounded-2xl p-4 space-y-3">
      <button type="button" onClick={()=>openPack(p)} className="text-right w-full font-bold text-blue-800 hover:underline flex gap-2 items-center"><FileText className="w-5 h-5 shrink-0"/>رزمة {p.subject} – الصف {p.grade}</button>
      <p className="text-xs text-slate-600">{saved.includes(p.url)?'محفوظة على الجهاز':'PDF • مصدر الوزارة'}</p>
      <div className="flex flex-wrap gap-2"><button type="button" onClick={()=>openPack(p)} className="bg-blue-50 text-blue-800 rounded-xl px-3 py-2 text-xs font-bold">فتح الرزمة</button><button type="button" disabled={busy===p.url} onClick={()=>download(p)} className="bg-blue-700 text-white rounded-xl px-3 py-2 text-xs font-bold disabled:opacity-50">{busy===p.url?'جارٍ التجهيز…':'تنزيل PDF'}</button></div>
    </article>)}</div>
    <p className="text-xs text-slate-500">يمكن قراءة الملفات التي نُزّلت بنجاح من الجهاز دون إنترنت. قد يتطلب بعض روابط الوزارة فتح الملف ثم حفظه من المتصفح.</p>
  </section>;
}

interface LibraryPageProps {
  setCurrentTab: (tab: string) => void;
}

export const LibraryPage: React.FC<LibraryPageProps> = ({ setCurrentTab }) => {
  const auth = storage.getAuthState();
  const grades = storage.getGrades();
  const subjects = storage.getSubjects();
  const allResources = storage.getLibraryResources();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGrade, setSelectedGrade] = useState('all');
  const [selectedSubject, setSelectedSubject] = useState('all');
  const [selectedType, setSelectedType] = useState('all');

  const filteredResources = allResources.filter(res => {
    // Visitor cannot view private resources
    if (!auth.isLoggedIn && !res.is_public) return false;

    const matchesSearch = res.title.includes(searchTerm) || res.description.includes(searchTerm);
    const matchesGrade = selectedGrade === 'all' || res.grade_id === selectedGrade;
    const matchesSubject = selectedSubject === 'all' || res.subject_id === selectedSubject;
    const matchesType = selectedType === 'all' || res.resource_type === selectedType;

    return matchesSearch && matchesGrade && matchesSubject && matchesType;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-slate-900 text-white rounded-3xl p-6 sm:p-10 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 bg-blue-900/60 backdrop-blur-md px-3.5 py-1 rounded-full text-xs font-bold text-blue-200">
            <BookOpen className="w-4 h-4 text-blue-300" />
            <span>المكتبة الرقمية والمقررات التعليمية المعتمدة</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black font-['Tajawal'] tracking-tight">
            مكتبة الطاهر الإلكترونية
          </h1>
          <p className="text-xs sm:text-sm text-blue-100 leading-relaxed">
            مستودع معرفي رقمي يضم أوراق عمل، مذكرات مراجعة، عروض تقديمية، وشروحات تفاعلية لجميع الصفوف من الأول حتى التاسع الأساسي.
          </p>
        </div>

        {!auth.isLoggedIn && (
          <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20 text-xs space-y-2 max-w-xs">
            <span className="font-bold flex items-center gap-1.5 text-blue-200">
              <Lock className="w-3.5 h-3.5" />
              <span>أنت تتصفح كمستخدم زائر:</span>
            </span>
            <p className="text-[11px] text-slate-200">
              تظهر لك المواد المصرح بها للعامة فقط. سجل دخولك كطالب للاطلاع على كافة النماذج والاختبارات التدريبية الخاصة بفصلك.
            </p>
            <button
              onClick={() => setCurrentTab('login')}
              className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-center"
            >
              تسجيل الدخول
            </button>
          </div>
        )}
      </div>

      <MinistryPacks />

      {/* Filter and Search Controls */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="ابحث بالعنوان، الكلمات المفتاحية، أو اسم الدرس..."
              className="w-full text-xs px-3.5 py-3 pr-10 rounded-2xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <select
              value={selectedGrade}
              onChange={e => setSelectedGrade(e.target.value)}
              className="text-xs px-3 py-2.5 rounded-2xl border border-slate-200 bg-white font-semibold text-slate-700"
            >
              <option value="all">جميع الصفوف (1-9)</option>
              {grades.map(g => (
                <option key={g.id} value={g.id}>{g.name_ar}</option>
              ))}
            </select>

            <select
              value={selectedSubject}
              onChange={e => setSelectedSubject(e.target.value)}
              className="text-xs px-3 py-2.5 rounded-2xl border border-slate-200 bg-white font-semibold text-slate-700"
            >
              <option value="all">جميع المواد</option>
              {subjects.map(s => (
                <option key={s.id} value={s.id}>{s.name_ar}</option>
              ))}
            </select>

            <select
              value={selectedType}
              onChange={e => setSelectedType(e.target.value)}
              className="text-xs px-3 py-2.5 rounded-2xl border border-slate-200 bg-white font-semibold text-slate-700"
            >
              <option value="all">كل الأنواع</option>
              <option value="pdf">ملفات PDF</option>
              <option value="worksheet">أوراق عمل</option>
              <option value="video">فيديوهات شرح</option>
              <option value="presentation">عروض تقديمية</option>
            </select>
          </div>
        </div>
      </div>

      {/* Resources Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredResources.length === 0 ? (
          <div className="col-span-full text-center py-16 text-slate-400">
            <BookOpen className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p className="text-sm font-bold">لا توجد مصادر مطابقة لبحثك</p>
            <p className="text-xs text-slate-500 mt-1">جرب تغيير شروط التصفية أو مسح كلمات البحث.</p>
          </div>
        ) : (
          filteredResources.map(res => {
            const sub = subjects.find(s => s.id === res.subject_id);
            const grd = grades.find(g => g.id === res.grade_id);

            return (
              <div
                key={res.id}
                className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">
                      {sub?.name_ar} • {grd?.name_ar}
                    </span>

                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                      res.is_public ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {res.is_public ? 'متاح للعامة' : 'للطلاب فقط'}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 leading-snug">
                    {res.title}
                  </h3>

                  <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                    {res.description}
                  </p>

                  {(res.unit || res.lesson) && (
                    <div className="text-[11px] text-slate-400 font-medium">
                      {res.unit} {res.lesson ? `• ${res.lesson}` : ''}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400 font-mono">
                    {res.file_size || '2.5 MB'}
                  </span>

                  <button
                    onClick={() => {
                      res.download_count += 1;
                      alert(`جارٍ تنزيل: ${res.title}`);
                    }}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>تحميل المادة</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
