import html2canvas from "html2canvas";
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  ReferenceLine, AreaChart, Area, ComposedChart, Bar
} from 'recharts';
import { 
  Activity, Ruler, Users, FileText, ChevronRight, ChevronLeft, 
  Upload, Camera, CheckCircle2, AlertCircle, TrendingUp, 
  Dna, Calendar, Info, Calculator, Stethoscope, Search, Loader2, RefreshCcw,
  Download, Image as ImageIcon, FileCheck
} from 'lucide-react';

// --- Constants & Mock Data ---

const APP_TITLE = "Bio-Banding 성장 정밀 분석";
const SUB_TITLE = "Science for Sport 기반 선수 성장 관리 시스템";

// Mock Data: 2017 Korean Growth Chart (Simplified for Demo) - Boys Height (cm)
const GROWTH_STANDARD_BOYS = [
  { age: 7, height: 122 }, { age: 8, height: 128 }, { age: 9, height: 133 },
  { age: 10, height: 139 }, { age: 11, height: 145 }, { age: 12, height: 152 },
  { age: 13, height: 160 }, { age: 14, height: 166 }, { age: 15, height: 170 },
  { age: 16, height: 172 }, { age: 17, height: 173 }, { age: 18, height: 174 }
];

const PHASES = {
  PRE_PHV: { label: "급성장 전 (Pre-PHV)", color: "#3B82F6", desc: "아직 급속 성장기가 오지 않았습니다. 기술 습득에 최적의 시기입니다." },
  CIRCA_PHV: { label: "급성장기 (Circa-PHV)", color: "#EF4444", desc: "키가 가장 많이 자라는 시기입니다. 부상 위험이 높으니 훈련 양 조절이 필요합니다." },
  POST_PHV: { label: "급성장 후 (Post-PHV)", color: "#10B981", desc: "성장판이 닫혀가며 근육량이 늘어나는 시기입니다. 파워 훈련이 효과적입니다." }
};

const STAGE_DESCRIPTIONS = {
  radius: [
    "데이터 없음",
    "1단계: 골단핵이 작고 둥긂 (초기)",
    "2단계: 골단핵이 척골 쪽으로 확장됨",
    "3단계: 'Capping' 현상 (골단이 뼈몸통을 덮음)",
    "4단계: 성장판이 좁아지며 융합 시작",
    "5단계: 완전 융합 (선이 거의 안 보임)"
  ],
  ulna: [
    "데이터 없음",
    "1단계: 척골 골단이 보이지 않거나 매우 작음",
    "2단계: 골단이 명확히 보이며 평평함",
    "3단계: 골단이 반달 모양으로 커짐 (PHV 인접)",
    "4단계: 융합 진행 중 (Fusion Line)",
    "5단계: 완전 융합 완료"
  ]
};

// --- Helper Functions ---

const calculateDecimalAge = (birthDateString) => {
  if (!birthDateString) return 0;
  const birthDate = new Date(birthDateString);
  const today = new Date();
  const diffTime = Math.abs(today - birthDate);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
  return (diffDays / 365.25).toFixed(1);
};

// --- Components ---

const Card = ({ children, className = "" }) => (
  <div className={`bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden ${className}`}>
    {children}
  </div>
);

const FileUploadBox = ({ id, label, subLabel, icon: Icon, file, onUpload, isRequired = false }) => {
  const fileInputRef = useRef(null);

  const handleClick = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      onUpload(e.target.files[0]);
    }
  };

  return (
    <div 
      onClick={handleClick}
      className={`relative border-2 border-dashed rounded-xl p-4 flex flex-col items-center justify-center text-center cursor-pointer transition-all h-36
        ${file ? "border-green-500 bg-green-50" : isRequired ? "border-blue-300 hover:border-blue-500 hover:bg-blue-50" : "border-slate-300 hover:border-slate-400 hover:bg-slate-50"}
      `}
    >
      {file ? (
        <>
          <div className="w-8 h-8 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-2">
            <CheckCircle2 size={16} />
          </div>
          <span className="text-xs font-bold text-green-700 truncate w-full px-2">{file.name}</span>
          <span className="text-[10px] text-green-600 mt-1">변경하려면 클릭</span>
        </>
      ) : (
        <>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center mb-2 ${isRequired ? "bg-blue-100 text-blue-500" : "bg-slate-100 text-slate-400"}`}>
            {Icon ? <Icon size={16} /> : <Upload size={16} />}
          </div>
          <span className={`text-sm font-bold ${isRequired ? "text-blue-700" : "text-slate-600"}`}>{label}</span>
          {subLabel && <span className={`text-[10px] mt-1 ${isRequired ? "text-blue-500" : "text-slate-400"}`}>{subLabel}</span>}
          {isRequired && <span className="absolute top-2 right-2 text-[10px] font-bold text-red-500">*필수</span>}
        </>
      )}
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        onChange={handleFileChange} 
        accept="image/*,.pdf"
      />
    </div>
  );
};

export default function BioBandingApp() {
  const [step, setStep] = useState(0);
  
  // -- State for Inputs --
  const [basicInfo, setBasicInfo] = useState({ name: '', birthdate: '', height: '', weight: '' });
  const [parents, setParents] = useState({ father: '', mother: '' });
  // --- Measurement State (MVP: Radius only) ---
  const [radiusUrl, setRadiusUrl] = useState(null);
  const [radiusPoints, setRadiusPoints] = useState([]); // [{x,y}... total 4]

  // -- State for Files --
  const [files, setFiles] = useState({
    radius: null, ulna: null, femur: null, 
    inbody: null, history: null
  });
  
  // -- State for Assessment --
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisComplete, setAnalysisComplete] = useState(false);
  const [ultrasound, setUltrasound] = useState({
    radiusStage: null, 
    ulnaStage: null
  });

  // --- HTML2Canvas Loader & Image Saver ---
  
  const handleDownloadImage = async () => {
    const element = document.getElementById("result-report");
    if (element && html2canvas) {
      try {
        // Create a canvas from the element
        const canvas = await html2canvas(element, {
          scale: 2, // High resolution
          backgroundColor: "#f8fafc", // slate-50 color
          logging: false,
          useCORS: true
        });
        
        // Trigger download
        const data = canvas.toDataURL("image/png");
        const link = document.createElement("a");
        link.href = data;
        link.download = `${basicInfo.name || '선수'}_성장분석리포트.png`;
        link.click();
      } catch (err) {
        console.error("Image save failed", err);
        alert("이미지 저장 중 오류가 발생했습니다. 'PDF 인쇄' 기능을 이용해주세요.");
      }
    } else {
      alert("이미지 변환 도구를 로딩 중입니다. 3초 뒤에 다시 시도해주세요.");
    }
  };

  // -- Derived Calculations --
  const calculations = useMemo(() => {
    // 1. Age Calc
    const currentAge = Number(calculateDecimalAge(basicInfo.birthdate)) || 12;

    // 2. Genetic Potential (MPH)
    const father = Number(parents.father) || 175;
    const mother = Number(parents.mother) || 160;
    const mph = (father + mother + 13) / 2; 

    // 3. Bone Age Estimation
    let boneAgeOffset = 0;
    if (ultrasound.radiusStage) {
      if (ultrasound.radiusStage <= 2) boneAgeOffset = -0.8;
      else if (ultrasound.radiusStage === 3) boneAgeOffset = 0.2;
      else if (ultrasound.radiusStage >= 4) boneAgeOffset = 1.2;
    }
    
    const boneAge = currentAge + boneAgeOffset;
    const boneAgeFormatted = boneAge.toFixed(1); 

    // 4. Determine Phase
    let phase = PHASES.CIRCA_PHV;
    if (boneAge < 12.5) phase = PHASES.PRE_PHV;
    else if (boneAge >= 12.5 && boneAge <= 14.5) phase = PHASES.CIRCA_PHV;
    else phase = PHASES.POST_PHV;

    // 5. Predicted Adult Height (PAH)
    let predicted = mph; 
    const stdHeight = GROWTH_STANDARD_BOYS.find(g => g.age === Math.round(currentAge))?.height || 150;
    const currentH = Number(basicInfo.height) || 150;
    const diff = currentH - stdHeight;
    predicted += diff * 0.8; 

    let rangeLabel = "";
    if (predicted < 170) rangeLabel = "170cm 미만";
    else if (predicted < 175) rangeLabel = "170cm - 175cm";
    else if (predicted < 180) rangeLabel = "175cm - 180cm";
    else rangeLabel = "180cm 이상";

    return {
      currentAge,
      mph,
      boneAge: boneAgeFormatted,
      phase,
      predictedHeight: Math.round(predicted),
      rangeLabel
    };
  }, [basicInfo, parents, ultrasound]);


  // --- Logic Handlers ---

  const handleNext = () => setStep(prev => prev + 1);
  const handlePrev = () => setStep(prev => prev - 1);

  const handleFileUpload = (key, file) => {
  setFiles(prev => ({ ...prev, [key]: file }));

  // MVP: radius 이미지 미리보기 URL 만들기
  if (key === 'radius') {
    const url = URL.createObjectURL(file);
    setRadiusUrl(url);
    setRadiusPoints([]); // 새 파일 올리면 클릭 초기화
  }
};


  const startAIAnalysis = async () => {
  // 필수 파일 체크
  if (!files.radius || !files.ulna || !files.femur) {
    alert("AI 판독을 위해 필수 초음파 사진 3종(요골, 척골, 대퇴골)을 모두 업로드해주세요.");
    return;
  }

  setIsAnalyzing(true);
  setAnalysisComplete(false);

  // ✅ 무한 로딩 방지: 10초 지나면 강제 종료
  const watchdogId = setTimeout(() => {
    setIsAnalyzing(false);
    alert("AI 판독이 지연되고 있어요. (서버가 꺼져있거나 응답이 없습니다) 다시 시도해주세요.");
  }, 10000);

  try {
    const formData = new FormData();
    formData.append("radius", files.radius);
    formData.append("ulna", files.ulna);
    formData.append("femur", files.femur);

    // ✅ fetch 자체도 8초 타임아웃
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    const res = await fetch("http://127.0.0.1:8000/analyze", {
      method: "POST",
      body: formData,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!res.ok) throw new Error("API 응답 오류");

    const data = await res.json();
    setUltrasound({
      radiusStage: data.radiusStage,
      ulnaStage: data.ulnaStage,
    });

    setAnalysisComplete(true);
  } catch (e) {
    console.error(e);
    alert("AI 판독 서버 연결 실패(현재 서버가 없으면 정상).");
  } finally {
    clearTimeout(watchdogId); // ✅ 로딩 강제종료 타이머 해제
    setIsAnalyzing(false);
  }
};


  // --- Render Steps ---

  const renderIntro = () => (
    <div className="flex flex-col items-center justify-center py-10 px-4 text-center space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="w-24 h-24 bg-slate-900 rounded-3xl flex items-center justify-center rotate-6 shadow-xl text-white mb-4">
        <Activity size={48} />
      </div>
      <div>
        <h1 className="text-3xl font-black text-slate-900 mb-2">{APP_TITLE}</h1>
        <p className="text-slate-500 font-medium">{SUB_TITLE}</p>
      </div>
      <div className="max-w-md bg-white p-6 rounded-2xl text-left space-y-4 text-sm text-slate-600 border border-slate-200 shadow-sm">
        <p className="flex gap-3 items-start">
          <span className="bg-blue-100 text-blue-600 p-1 rounded-md shrink-0"><Upload size={14}/></span>
          <span><b>검사자 전용:</b> 초음파 원본(DICOM/JPG)을 업로드하면 AI가 골단핵 형상을 자동 판독합니다.</span>
        </p>
        <p className="flex gap-3 items-start">
          <span className="bg-red-100 text-red-600 p-1 rounded-md shrink-0"><Calendar size={14}/></span>
          <span><b>정밀 나이 계산:</b> 생년월일 기준 소수점 단위 나이(Decimal Age)를 적용합니다.</span>
        </p>
        <p className="flex gap-3 items-start">
          <span className="bg-green-100 text-green-600 p-1 rounded-md shrink-0"><Stethoscope size={14}/></span>
          <span><b>결과 리포트:</b> 판독 결과를 바탕으로 성장 단계와 예상 키를 즉시 산출합니다.</span>
        </p>
      </div>
      <button 
        onClick={handleNext}
        className="w-full max-w-xs bg-slate-900 hover:bg-slate-800 text-white font-bold py-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
      >
        새로운 검사 시작 <ChevronRight size={20} />
      </button>
    </div>
  );

  const renderInputData = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-8 duration-500">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-800">1. 선수 정보 및 자료 업로드</h2>
        <span className="text-xs font-bold bg-slate-100 text-slate-500 px-2 py-1 rounded">Step 1/3</span>
      </div>

      {/* Basic Info */}
      <Card className="p-5 space-y-4">
        <h3 className="font-bold text-slate-700 flex items-center gap-2 text-sm uppercase tracking-wider">
          <Users size={16} /> 선수 기본 정보
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-1">
            <label className="block text-xs font-bold text-slate-500 mb-1">이름</label>
            <input 
              type="text" value={basicInfo.name} 
              onChange={e => setBasicInfo({...basicInfo, name: e.target.value})}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 font-bold outline-none focus:border-blue-500 focus:bg-blue-50 transition-all" 
              placeholder="선수명 입력"
            />
          </div>
          <div className="col-span-1">
            <label className="block text-xs font-bold text-slate-500 mb-1">생년월일</label>
            <input 
              type="date" value={basicInfo.birthdate} 
              onChange={e => setBasicInfo({...basicInfo, birthdate: e.target.value})}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 font-bold outline-none focus:border-blue-500 focus:bg-blue-50 transition-all" 
            />
            {basicInfo.birthdate && (
              <p className="text-[10px] text-blue-600 font-bold mt-1 text-right">
                만 {Number(calculateDecimalAge(basicInfo.birthdate)).toFixed(1)}세
              </p>
            )}
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">현재 키 (cm)</label>
            <input 
              type="number" value={basicInfo.height} 
              onChange={e => setBasicInfo({...basicInfo, height: e.target.value})}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 font-bold outline-none focus:border-blue-500 focus:bg-blue-50 transition-all" 
              placeholder="152.5"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">현재 체중 (kg)</label>
            <input 
              type="number" value={basicInfo.weight} 
              onChange={e => setBasicInfo({...basicInfo, weight: e.target.value})}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 font-bold outline-none focus:border-blue-500 focus:bg-blue-50 transition-all" 
              placeholder="42.0"
            />
          </div>
        </div>
      </Card>

      {/* Parents */}
      <Card className="p-5 space-y-4">
        <h3 className="font-bold text-slate-700 flex items-center gap-2 text-sm uppercase tracking-wider">
          <Dna size={16} /> 유전 정보 (부모님 키)
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">아버지 키 (cm)</label>
            <input 
              type="number" value={parents.father} 
              onChange={e => setParents({...parents, father: e.target.value})}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 font-bold outline-none focus:border-blue-500 focus:bg-blue-50 transition-all" 
              placeholder="175"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">어머니 키 (cm)</label>
            <input 
              type="number" value={parents.mother} 
              onChange={e => setParents({...parents, mother: e.target.value})}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 font-bold outline-none focus:border-blue-500 focus:bg-blue-50 transition-all" 
              placeholder="162"
            />
          </div>
        </div>
      </Card>

      {/* Mandatory Ultrasound Files */}
      <Card className="p-5 space-y-4 border-2 border-blue-100">
         <div className="flex justify-between items-center">
            <h3 className="font-bold text-blue-800 flex items-center gap-2 text-sm uppercase tracking-wider">
              <Activity size={16} /> 초음파 근거 자료 (필수 3종)
            </h3>
            <span className="text-[10px] bg-blue-100 text-blue-600 px-2 py-1 rounded font-bold">AI 판독용 원본</span>
         </div>
        <div className="grid grid-cols-3 gap-3">
          <FileUploadBox 
            id="radius"
            label="요골 원위부" 
            subLabel="Distal Radius"
            icon={Activity}
            file={files.radius} 
            onUpload={(f) => handleFileUpload('radius', f)}
            isRequired={true}
          />
          <FileUploadBox 
            id="ulna"
            label="척골 원위부" 
            subLabel="Distal Ulna"
            icon={Activity}
            file={files.ulna} 
            onUpload={(f) => handleFileUpload('ulna', f)}
            isRequired={true}
          />
           <FileUploadBox 
            id="femur"
            label="대퇴골 원위부" 
            subLabel="Distal Femur"
            icon={Activity}
            file={files.femur} 
            onUpload={(f) => handleFileUpload('femur', f)}
            isRequired={true}
          />
        </div>
      </Card>

      {/* Additional Data Files */}
      <Card className="p-5 space-y-4">
        <h3 className="font-bold text-slate-700 flex items-center gap-2 text-sm uppercase tracking-wider">
          <FileCheck size={16} /> 추가 성장 데이터
        </h3>
        <div className="grid grid-cols-2 gap-3">
          <FileUploadBox 
            id="inbody"
            label="인바디 결과" 
            subLabel="체성분 분석표"
            icon={Calculator}
            file={files.inbody} 
            onUpload={(f) => handleFileUpload('inbody', f)} 
          />
          <FileUploadBox 
            id="history"
            label="건강검진 기록" 
            subLabel="학교/병원 기록지"
            icon={FileText}
            file={files.history} 
            onUpload={(f) => handleFileUpload('history', f)} 
          />
        </div>
      </Card>

      <div className="flex gap-3 pt-4">
        <button onClick={handlePrev} className="flex-1 py-4 font-bold text-slate-500 bg-slate-100 rounded-xl hover:bg-slate-200 transition-all">이전</button>
        <button 
          onClick={handleNext} 
          disabled={!basicInfo.name || !basicInfo.birthdate || !files.radius || !files.ulna || !files.femur}
          className={`flex-1 py-4 font-bold text-white rounded-xl transition-all shadow-lg flex justify-center items-center gap-2
            ${(!basicInfo.name || !basicInfo.birthdate || !files.radius || !files.ulna || !files.femur) ? 'bg-slate-300 shadow-none cursor-not-allowed' : 'bg-slate-900 hover:bg-black'}
          `}
        >
          다음: AI 판독 시작 <ChevronRight size={16}/>
        </button>
      </div>
    </div>
  );

  const renderAssessment = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-8 duration-500">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-800">2. AI 자동 판독 (성장 단계)</h2>
        <span className="text-xs font-bold bg-slate-100 text-slate-500 px-2 py-1 rounded">Step 2/3</span>
      </div>

      {!analysisComplete ? (
        <Card className="min-h-[400px] flex flex-col items-center justify-center p-8 text-center space-y-6">
          {!isAnalyzing ? (
            <>
               <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-2">
                <Search size={40} />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-800 mb-2">업로드된 이미지 분석 대기</h3>
                <p className="text-slate-500 text-sm max-w-xs mx-auto mb-4">
                  업로드하신 요골/척골/대퇴골 초음파 이미지를 바탕으로<br/>AI가 골단핵의 형상을 정밀 분석합니다.
                </p>
                <div className="flex flex-col gap-2 text-xs text-slate-400 bg-slate-50 p-4 rounded-xl max-w-sm mx-auto text-left">
                  <span className="flex items-center gap-2">
                    <CheckCircle2 size={12} className={files.radius ? "text-green-500" : "text-slate-300"}/> 
                    요골(Radius): {files.radius ? files.radius.name : "미첨부"}
                  </span>
                  <span className="flex items-center gap-2">
                    <CheckCircle2 size={12} className={files.ulna ? "text-green-500" : "text-slate-300"}/> 
                    척골(Ulna): {files.ulna ? files.ulna.name : "미첨부"}
                  </span>
                  <span className="flex items-center gap-2">
                    <CheckCircle2 size={12} className={files.femur ? "text-green-500" : "text-slate-300"}/> 
                    대퇴골(Femur): {files.femur ? files.femur.name : "미첨부"}
                  </span>
                </div>
              </div>
              <button 
                onClick={startAIAnalysis}
                className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-200 transition-all flex items-center gap-2"
              >
                <Activity size={18} /> AI 판독 실행
              </button>
            </>
          ) : (
            <div className="flex flex-col items-center">
              <Loader2 size={48} className="text-blue-600 animate-spin mb-4" />
              <h3 className="text-lg font-bold text-slate-800 mb-1">이미지 정밀 분석 중...</h3>
              <p className="text-sm text-slate-500">골단핵 형상 추출 및 성장판 개폐 여부 확인 중</p>
              
              <div className="w-64 h-2 bg-slate-100 rounded-full mt-6 overflow-hidden">
                <div className="h-full bg-blue-500 animate-[loading_2s_ease-in-out_infinite]" style={{width: '70%'}}></div>
              </div>
              <style>{`
                @keyframes loading {
                  0% { transform: translateX(-100%); }
                  100% { transform: translateX(100%); }
                }
              `}</style>
            </div>
          )}
        </Card>
      ) : (
        <>
          <div className="bg-green-50 border border-green-100 p-4 rounded-xl text-sm text-green-800 flex items-center gap-3">
            <CheckCircle2 size={24} className="text-green-600" />
            <div>
              <p className="font-bold">분석 완료</p>
              <p className="text-xs opacity-80">업로드된 3종의 이미지를 바탕으로 판독된 결과입니다.</p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <Card className="p-6 relative overflow-hidden border-2 border-blue-500">
               <div className="absolute top-0 right-0 bg-blue-500 text-white text-[10px] font-bold px-2 py-1 rounded-bl-xl">
                 AI DETECTED
               </div>
               <h4 className="font-bold text-slate-500 text-xs uppercase tracking-wider mb-2">요골(Radius) 판독 결과</h4>
               <div className="text-2xl font-black text-slate-800 mb-2">
                 {ultrasound.radiusStage}단계 (Stage {ultrasound.radiusStage})
               </div>
               <p className="text-sm text-blue-700 font-medium bg-blue-50 p-3 rounded-lg">
                 {STAGE_DESCRIPTIONS.radius[ultrasound.radiusStage]}
               </p>
            </Card>

            <Card className="p-6 relative overflow-hidden border-2 border-blue-500">
               <div className="absolute top-0 right-0 bg-blue-500 text-white text-[10px] font-bold px-2 py-1 rounded-bl-xl">
                 AI DETECTED
               </div>
               <h4 className="font-bold text-slate-500 text-xs uppercase tracking-wider mb-2">척골(Ulna) 판독 결과</h4>
               <div className="text-2xl font-black text-slate-800 mb-2">
                 {ultrasound.ulnaStage}단계 (Stage {ultrasound.ulnaStage})
               </div>
               <p className="text-sm text-blue-700 font-medium bg-blue-50 p-3 rounded-lg">
                 {STAGE_DESCRIPTIONS.ulna[ultrasound.ulnaStage]}
               </p>
            </Card>
          </div>

          <div className="flex gap-3 pt-4">
             <button 
                onClick={() => setAnalysisComplete(false)} 
                className="px-6 py-4 font-bold text-slate-500 bg-slate-100 rounded-xl hover:bg-slate-200 transition-all flex items-center gap-2"
              >
                <RefreshCcw size={16}/> 재분석
              </button>
            <button 
              onClick={handleNext} 
              className="flex-1 py-4 font-bold text-white bg-slate-900 rounded-xl shadow-lg hover:bg-black transition-all"
            >
              결과 리포트 생성
            </button>
          </div>
        </>
      )}
    </div>
  );

  const renderResults = () => {
    const { phase, boneAge, predictedHeight, rangeLabel, currentAge } = calculations;
    
    // Calc Month Diff
    const ageDiff = Number(boneAge) - currentAge;
    const diffMonths = Math.round(Math.abs(ageDiff) * 12);
    const sign = ageDiff >= 0 ? "+" : "-";
    
    // Chart Data Construction
    const chartData = GROWTH_STANDARD_BOYS.map(pt => ({
      name: `${pt.age}세`,
      Standard: pt.height,
      Player: pt.age === Math.round(currentAge) ? Number(basicInfo.height) : null,
      Predicted: pt.age === 18 ? predictedHeight : null
    }));

    return (
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-700">
        <div className="flex items-center justify-between no-print">
          <h2 className="text-xl font-bold text-slate-800">3. 최종 분석 리포트</h2>
          <div className="flex gap-2">
            <button 
              onClick={handleDownloadImage}
              className="text-xs font-bold bg-blue-600 text-white px-3 py-2 rounded-lg flex items-center gap-1.5 hover:bg-blue-700 transition-colors shadow-sm"
            >
              <ImageIcon size={14}/> 이미지로 저장
            </button>
            <button 
              onClick={() => window.print()} 
              className="text-xs font-bold bg-slate-900 text-white px-3 py-2 rounded-lg flex items-center gap-1.5 hover:bg-slate-700 transition-colors shadow-sm"
            >
              <Download size={14}/> PDF/인쇄
            </button>
          </div>
        </div>

        {/* Capture Area Start */}
        <div id="result-report" className="space-y-6 p-4 bg-slate-50 rounded-xl">
          
          {/* 1. Main Header Card */}
          <div className="bg-slate-900 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden">
            <div className="absolute right-0 top-0 w-64 h-64 bg-blue-600/20 rounded-full -mr-20 -mt-20 blur-3xl"></div>
            <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <div className="flex items-center gap-2 mb-2 opacity-80">
                  <span className="bg-white/20 px-2 py-0.5 rounded text-xs font-bold">{basicInfo.name}</span>
                  <span className="text-xs">만 {currentAge.toFixed(1)}세 (생년월일 기준)</span>
                </div>
                {/* Fixed Header Text Color & Added Specific Number */}
                <h1 className="text-4xl font-black mb-1 text-white">{rangeLabel}</h1>
                <div className="text-lg font-bold text-blue-200">
                  예측치: {predictedHeight}cm ± 2.5cm
                </div>
                <p className="text-xs opacity-70 mt-1">예상 성인 신장 (Predicted Adult Height)</p>
              </div>
              <div className="text-right">
                <div className="text-[10px] opacity-60 font-bold uppercase tracking-widest mb-1">Biological Age</div>
                <div className="flex items-baseline justify-end gap-2">
                  <span className="text-4xl font-black text-green-400">{boneAge}</span>
                  <span className="text-sm font-bold opacity-80">세</span>
                </div>
                <div className="text-xs opacity-80 mt-1">
                  역연령 대비 <span className={`font-bold ${Number(boneAge) > currentAge ? 'text-red-300' : 'text-blue-300'}`}>
                    {(Number(boneAge) - currentAge).toFixed(1)}세 {Number(boneAge) > currentAge ? '빠름' : '느림'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 2. PHV Phase Gauge */}
          <Card className="p-6">
            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
              <TrendingUp size={20} className="text-blue-600"/> PHV 성장 단계 (Bio-banding)
            </h3>
            
            <div className="relative h-6 bg-slate-100 rounded-full mb-8 overflow-hidden">
              {/* Zones */}
              <div className="absolute top-0 left-0 h-full w-[33%] bg-blue-100 border-r border-white/50 flex items-center justify-center text-[10px] font-bold text-blue-300">PRE</div>
              <div className="absolute top-0 left-[33%] h-full w-[33%] bg-red-100 border-r border-white/50 flex items-center justify-center text-[10px] font-bold text-red-300">CIRCA (Peak)</div>
              <div className="absolute top-0 right-0 h-full w-[34%] bg-green-100 flex items-center justify-center text-[10px] font-bold text-green-300">POST</div>
              
              {/* Indicator */}
              <div 
                className="absolute top-0 bottom-0 w-1 bg-slate-800 shadow-[0_0_15px_rgba(0,0,0,0.5)] transition-all duration-1000 ease-out z-10"
                style={{ 
                  left: phase === PHASES.PRE_PHV ? '16%' : phase === PHASES.CIRCA_PHV ? '50%' : '83%',
                }}
              >
                <div className="absolute -top-1 -left-[5px] w-3 h-3 bg-slate-800 rounded-full"></div>
                <div className="absolute -bottom-1 -left-[5px] w-3 h-3 bg-slate-800 rounded-full"></div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center mb-6">
              <div className={`p-4 rounded-2xl border transition-all ${phase === PHASES.PRE_PHV ? 'bg-blue-600 text-white border-blue-600 shadow-lg scale-105' : 'bg-white border-slate-100 text-slate-400'}`}>
                <div className="text-xs font-black uppercase mb-1">Pre-PHV</div>
                <div className="text-sm font-bold">급성장 전</div>
              </div>
              <div className={`p-4 rounded-2xl border transition-all ${phase === PHASES.CIRCA_PHV ? 'bg-red-500 text-white border-red-500 shadow-lg scale-105' : 'bg-white border-slate-100 text-slate-400'}`}>
                <div className="text-xs font-black uppercase mb-1">Circa-PHV</div>
                <div className="text-sm font-bold">급성장기</div>
              </div>
              <div className={`p-4 rounded-2xl border transition-all ${phase === PHASES.POST_PHV ? 'bg-green-600 text-white border-green-600 shadow-lg scale-105' : 'bg-white border-slate-100 text-slate-400'}`}>
                <div className="text-xs font-black uppercase mb-1">Post-PHV</div>
                <div className="text-sm font-bold">급성장 후</div>
              </div>
            </div>

            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200">
              <h4 className="font-bold text-slate-800 mb-2 text-sm flex items-center gap-2">
                <Info size={16} className="text-slate-400"/> 코칭 가이드
              </h4>
              <p className="text-sm text-slate-600 leading-relaxed font-medium">{phase.desc}</p>
            </div>
          </Card>

          {/* 3. Growth Curve Chart */}
          <Card className="p-6">
            <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
              <Activity size={20} className="text-blue-600"/> 성장 곡선 비교 (2017 소아청소년 표준)
            </h3>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData} margin={{top: 10, right: 10, left: -20, bottom: 0}}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#94a3b8'}} />
                  <YAxis domain={[120, 190]} axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#94a3b8'}} />
                  <Tooltip 
                    contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                  />
                  <Legend iconType="circle" />
                  <Line type="monotone" dataKey="Standard" name="표준 평균키" stroke="#cbd5e1" strokeWidth={2} dot={false} strokeDasharray="5 5" />
                  <Bar dataKey="Player" name="현재 키" barSize={20} fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  <Line type="monotone" dataKey="Predicted" name="예상 키" stroke="#10b981" strokeWidth={3} dot={{r: 6, strokeWidth: 0}} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* 4. Detail Table */}
          <Card className="overflow-hidden border border-slate-200">
            <div className="bg-slate-50 p-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-slate-700 text-sm">상세 데이터 테이블</h3>
              <span className="text-xs text-slate-400">{new Date().toLocaleDateString()} 기준</span>
            </div>
            <div className="divide-y divide-slate-100">
              <div className="p-4 flex justify-between items-center bg-white hover:bg-slate-50 transition-colors">
                <span className="text-sm font-medium text-slate-500">예상 성인신장 (PAH)</span>
                <span className="font-bold text-slate-800 text-lg">{predictedHeight} cm</span>
              </div>
              <div className="p-4 flex justify-between items-center bg-white hover:bg-slate-50 transition-colors">
                <span className="text-sm font-medium text-slate-500">유전적 예상키 (MPH)</span>
                <span className="font-bold text-slate-800">{calculations.mph.toFixed(1)} cm</span>
              </div>
              <div className="p-4 flex justify-between items-center bg-white hover:bg-slate-50 transition-colors">
                <span className="text-sm font-medium text-slate-500">골연령 (Bone Age)</span>
                <span className="font-bold text-blue-600">
                  {boneAge} 세 <span className="text-xs text-slate-400 font-normal">(실제나이 {sign} {diffMonths}개월)</span>
                </span>
              </div>
              <div className="p-4 flex justify-between items-center bg-white hover:bg-slate-50 transition-colors">
                <span className="text-sm font-medium text-slate-500">BMI (체질량지수)</span>
                <span className="font-bold text-slate-800">
                  {(basicInfo.weight / ((basicInfo.height/100)**2)).toFixed(1)} kg/m²
                </span>
              </div>
              <div className="p-4 flex justify-between items-center bg-white hover:bg-slate-50 transition-colors">
                <span className="text-sm font-medium text-slate-500">골단핵 단계 (Radius / Ulna)</span>
                <span className="font-bold text-slate-600 text-xs bg-slate-100 px-2 py-1 rounded">
                  R: {ultrasound.radiusStage} / U: {ultrasound.ulnaStage}
                </span>
              </div>
            </div>
          </Card>

          <div className="text-center pb-8 pt-6 border-t border-slate-200 mt-4">
            <p className="text-[10px] text-slate-400 leading-relaxed mb-2">
              본 테스트 자료는 AI 기반의 해온 축구성장체질연구소의 데이터를 기반으로 생성되었으며, <br className="hidden md:block"/>
              상세한 상담과 MPS 통합 전략은 의료진의 직접 소통이 필요합니다.
            </p>
            <div className="mt-4 bg-white border border-slate-200 p-4 rounded-xl">
  <p className="text-[11px] text-slate-500 leading-relaxed">
    <b>면책 조항:</b> 본 서비스(PlayMetrics)는 의료법상 의료 행위를 직접 수행하지 않으며, 
    제휴 의료기관의 검사 결과를 기반으로 데이터 분석 및 시각화 서비스를 제공하는 SaaS 플랫폼입니다. 
    의학적 소견 및 진단은 반드시 제휴 의료기관의 전문 의료진을 통해 확인해야 합니다.
  </p>
</div>

            <p className="text-[10px] text-slate-500 font-bold">
              All right reserved (주)주니어골든에이지
            </p>
          </div>
        </div>
        {/* Capture Area End */}

        <button 
          onClick={() => setStep(0)} 
          className="w-full py-5 bg-white border-2 border-slate-100 text-slate-400 font-bold rounded-2xl hover:bg-slate-50 hover:text-slate-600 transition-all flex items-center justify-center gap-2"
        >
          <ChevronLeft size={16}/> 처음으로 돌아가기
        </button>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans text-slate-800">
      <div className="max-w-xl w-full bg-white md:rounded-[2.5rem] min-h-[600px] shadow-2xl overflow-hidden border border-slate-200 relative">
        {/* Header Bar */}
        <div className="h-1.5 bg-slate-900"></div>
        
        <div className="p-6 md:p-8">
          {step === 0 && renderIntro()}
          {step === 1 && renderInputData()}
          {step === 2 && renderAssessment()}
          {step === 3 && renderResults()}
        {/* Footer Disclaimer */}
      <div className="mt-6 text-[11px] leading-relaxed text-slate-500 bg-slate-50 border border-slate-200 rounded-xl p-4">
        <span className="font-bold text-slate-600">면책 조항:</span>{" "}
        본 서비스(PlayMetrics)는 의료법상 의료 행위를 직접 수행하지 않으며, 제휴 의료기관의 검사 결과를 기반으로
        데이터 분석 및 시각화 서비스를 제공하는 SaaS 플랫폼입니다. 의학적 소견 및 진단은 반드시 제휴 의료기관의
        전문 의료진을 통해 확인해야 합니다.
      </div>
        </div>
      </div>
    </div>
  );
}