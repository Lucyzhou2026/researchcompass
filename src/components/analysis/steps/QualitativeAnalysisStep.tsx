import React, { useState, useRef, useMemo, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { FileText, Highlighter, Tag, Network, Upload, Plus, Trash2, X, Search, ChevronRight, FileIcon, Edit2, Bold, Underline, Sparkles, Download, Check, RefreshCw, ZoomIn, ZoomOut, MessageSquare, Save, Users, GraduationCap, History } from 'lucide-react';
import { Panel, Group as PanelGroup, Separator as PanelResizeHandle } from 'react-resizable-panels';
import { ResearchNotesModule, Memo } from '../notes/ResearchNotesModule';
import { LearningAssistant } from '../student/LearningAssistant';
import { researchHistory } from '@/services/ResearchHistoryService';

// --- Types ---

interface UploadedFile {
  id: string;
  name: string;
  content: string; // Plain text content
  type: 'txt' | 'docx' | 'pdf';
  uploadDate: Date;
}

interface Code {
  id: string;
  name: string;
  color: string;
  description?: string;
}

interface CodingReference {
  id: string;
  fileId: string;
  start: number; // Start index in content
  end: number; // End index in content
  text: string; // The selected text
  codeId: string;
  createdAt: Date;
  style?: { bold?: boolean; underline?: boolean }; // Add style tracking
}

interface Theme {
    id: string;
    name: string;
    codeIds: string[];
    description: string;
}

// --- Main Component ---

export const QualitativeAnalysisStep: React.FC = () => {
  // Navigation State: 'coding' | 'themes' | 'theory'
  const [currentStep, setCurrentStep] = useState<'coding' | 'themes' | 'theory'>('coding');
  
  // Data State
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [activeFileId, setActiveFileId] = useState<string | null>(null);
  const [codes, setCodes] = useState<Code[]>([
    { id: 'c1', name: '积极情绪', color: '#10b981' },
    { id: 'c2', name: '挑战', color: '#ef4444' },
    { id: 'c3', name: '建议', color: '#f59e0b' },
  ]);
  const [codingRefs, setCodingRefs] = useState<CodingReference[]>([]);
  const [themes, setThemes] = useState<Theme[]>([]);
  const [memos, setMemos] = useState<Memo[]>([]);
  const [activeMemoId, setActiveMemoId] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<'researcher' | 'teacher' | 'student'>('researcher');
  
  // Theory Model State
  const [theoryNodes, setTheoryNodes] = useState<{id: string, x: number, y: number, text: string}[]>([
      { id: 'n1', x: 100, y: 100, text: '社交媒体压力' },
      { id: 'n2', x: 400, y: 100, text: '自我效能感' },
      { id: 'n3', x: 700, y: 100, text: '生活满意度' }
  ]);
  const [theoryEdges, setTheoryEdges] = useState<{id: string, source: string, target: string}[]>([
      { id: 'e1', source: 'n1', target: 'n2' },
      { id: 'e2', source: 'n2', target: 'n3' }
  ]);

  // UI State
  const [selectionRange, setSelectionRange] = useState<{ start: number; end: number; text: string; rect: DOMRect } | null>(null);
  const [isCodeModalOpen, setIsCodeModalOpen] = useState(false);
  const [newCodeName, setNewCodeName] = useState('');
  const [fontSize, setFontSize] = useState(16);
  const [searchQuery, setSearchQuery] = useState('');
  const [aiQuestion, setAiQuestion] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [activeStyle, setActiveStyle] = useState<{ bold: boolean; underline: boolean }>({ bold: false, underline: false });
  const [aiSummary, setAiSummary] = useState<string>('');

  // Dragging State for Theory Model
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState<{x: number, y: number}>({ x: 0, y: 0 });
  const [connectingNodeId, setConnectingNodeId] = useState<string | null>(null);
  const [mousePos, setMousePos] = useState<{x: number, y: number}>({ x: 0, y: 0 });

  // Layout State
  const [expandedCodeId, setExpandedCodeId] = useState<string | null>(null);
  const [editingCodeId, setEditingCodeId] = useState<string | null>(null);
  const [editCodeName, setEditCodeName] = useState('');
  const [showNetwork, setShowNetwork] = useState(false);

  const textContainerRef = useRef<HTMLDivElement>(null);
  const isMounted = useRef(true);

  useEffect(() => {
      return () => {
          isMounted.current = false;
      };
  }, []);

  // Derived State
  const activeFile = useMemo(() => files.find(f => f.id === activeFileId), [files, activeFileId]);
  const activeFileCodings = useMemo(() => codingRefs.filter(c => c.fileId === activeFileId), [codingRefs, activeFileId]);
  
  const sortedCodes = useMemo(() => {
    return [...codes].sort((a, b) => {
        const countA = codingRefs.filter(r => r.codeId === a.id).length;
        const countB = codingRefs.filter(r => r.codeId === b.id).length;
        return countB - countA; // Sort by frequency desc
    }).filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [codes, codingRefs, searchQuery]);

  // --- Handlers ---

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    
    const newFiles: UploadedFile[] = [];
    
    for (let i = 0; i < e.target.files.length; i++) {
      const file = e.target.files[i];
      const fileType = file.name.endsWith('.docx') ? 'docx' : file.name.endsWith('.pdf') ? 'pdf' : 'txt';
      
      let content = '';
      
      try {
        if (fileType === 'txt') {
          content = await file.text();
        } else if (fileType === 'docx') {
          const arrayBuffer = await file.arrayBuffer();
          const mammoth = (await import('mammoth')).default;
          const result = await mammoth.extractRawText({ arrayBuffer });
          content = result.value;
        } else if (fileType === 'pdf') {
          const arrayBuffer = await file.arrayBuffer();
          const pdfjsLib = await import('pdfjs-dist');
          const { default: pdfWorker } = await import('pdfjs-dist/build/pdf.worker.mjs?url');
          pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;
          // Load PDF
          const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
          const pdf = await loadingTask.promise;
          let fullText = '';
          
          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            // @ts-ignore
            const pageText = textContent.items.map((item: any) => item.str).join(' ');
            fullText += `--- Page ${i} ---\n${pageText}\n\n`;
          }
          content = fullText;
        }
        
        newFiles.push({
          id: Math.random().toString(36).substr(2, 9),
          name: file.name,
          content: content,
          type: fileType,
          uploadDate: new Date()
        });
      } catch (err) {
        console.error(`Failed to read file ${file.name}`, err);
        alert(`读取文件 ${file.name} 失败`);
      }
    }
    
    setFiles(prev => [...prev, ...newFiles]);
    if (newFiles.length > 0) {
      setActiveFileId(newFiles[0].id);
      researchHistory.addEvent('learning_milestone', `上传了 ${newFiles.length} 个文件`, { count: newFiles.length }, userRole);
    }
  };

  const handleTextSelection = () => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0 || selection.isCollapsed) {
      return;
    }

    const range = selection.getRangeAt(0);
    const container = textContainerRef.current;
    
    if (!container || !container.contains(range.commonAncestorContainer)) {
      setSelectionRange(null);
      return;
    }

    const text = selection.toString();
    if (!text.trim()) return;

    const rect = range.getBoundingClientRect();
    
    setSelectionRange({
      start: 0, 
      end: 0,   
      text: text,
      rect: rect
    });
    
    // Auto-open modal for coding
    setIsCodeModalOpen(true);
    
    // AI Auto-Summary Simulation
    generateAiSummary(text);
  };

  const generateAiSummary = (text: string) => {
    // Simulate AI thinking
    setAiSummary("正在生成摘要...");
    
    setTimeout(() => {
        if (!isMounted.current) return;
        
        let summary = "";
        if (text.length < 10) {
            summary = "这段文本较短，似乎是一个简单的短语或标题。";
        } else if (text.includes("压力") || text.includes("焦虑") || text.includes("困难")) {
            summary = "这段文本主要描述了受访者在面对困境时的负面情绪体验，特别是关于压力和焦虑的具体表现。";
        } else if (text.includes("开心") || text.includes("积极") || text.includes("希望")) {
            summary = "这段文本反映了受访者积极向上的心态，强调了在逆境中寻找希望和保持乐观的重要性。";
        } else if (text.includes("建议") || text.includes("应该") || text.includes("需要")) {
            summary = "这段文本包含了受访者对于现状的改进建议，指出了当前存在的问题并提出了可能的解决方案。";
        } else {
            summary = `这段文本主要讨论了"${text.substring(0, 10)}..."相关的主题，详细阐述了具体的观点和细节，体现了受访者的个人思考。`;
        }
        setAiSummary(summary);
    }, 800);
  };

  const applyCode = (codeId: string | 'new') => {
    if (!selectionRange || !activeFile) return;

    const selection = window.getSelection();
    
    let finalCodeId = codeId;
    let codeName = '';
    
    if (codeId === 'new') {
        const newId = Math.random().toString(36).substr(2, 9);
        const color = '#' + Math.floor(Math.random()*16777215).toString(16);
        setCodes([...codes, { id: newId, name: newCodeName, color }]);
        finalCodeId = newId;
        codeName = newCodeName;
        setNewCodeName('');
    } else {
        const code = codes.find(c => c.id === codeId);
        if (code) codeName = code.name;
    }

    const start = activeFile.content.indexOf(selectionRange.text); 
    
    if (start !== -1) {
        const newRef: CodingReference = {
            id: Math.random().toString(36).substr(2, 9),
            fileId: activeFile.id,
            start: start,
            end: start + selectionRange.text.length,
            text: selectionRange.text,
            codeId: finalCodeId,
            createdAt: new Date(),
            style: activeStyle // Apply current style
        };
        
        setCodingRefs([...codingRefs, newRef]);
        
        researchHistory.addEvent('code_created', `创建了编码 "${codeName}"`, { codeId: finalCodeId, text: selectionRange.text.substring(0, 20) }, userRole);
    }
    
    setSelectionRange(null);
    setIsCodeModalOpen(false);
    
    if (selection) selection.removeAllRanges();
  };

  const handleDeleteCode = (codeId: string) => {
    if (window.confirm('确定要删除这个代码吗？所有相关的编码记录也会被删除。')) {
      const code = codes.find(c => c.id === codeId);
      setCodes(codes.filter(c => c.id !== codeId));
      setCodingRefs(codingRefs.filter(r => r.codeId !== codeId));
      researchHistory.addEvent('learning_milestone', `删除了编码 "${code?.name}"`, { codeId }, userRole);
    }
  };

  const handleRenameCode = (codeId: string) => {
    if (!editCodeName.trim()) return;
    setCodes(codes.map(c => c.id === codeId ? { ...c, name: editCodeName } : c));
    setEditingCodeId(null);
    setEditCodeName('');
  };

  const handleStartEditCode = (code: Code) => {
    setEditingCodeId(code.id);
    setEditCodeName(code.name);
  };

  const handleJumpToSegment = (ref: CodingReference) => {
    if (ref.fileId !== activeFileId) {
      setActiveFileId(ref.fileId);
      setTimeout(() => {
        const el = document.getElementById(`segment-${ref.id}`);
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
    } else {
      const el = document.getElementById(`segment-${ref.id}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleAiAnalysis = () => {
    if (!aiQuestion.trim()) return;
    setIsAiLoading(true);
    
    researchHistory.addEvent('ai_chat', `AI 分析请求: "${aiQuestion}"`, { question: aiQuestion }, userRole);
    
    setTimeout(() => {
        setIsAiLoading(false);
        
        if (!activeFile) {
            alert("请先选择一个文件");
            return;
        }

        // Simple keyword matching simulation
        const keywords = aiQuestion.replace(/[?？.,，]/g, ' ').split(' ').filter(k => k.length > 1);
        let foundIndex = -1;
        let matchedKeyword = "";

        for (const keyword of keywords) {
            foundIndex = activeFile.content.indexOf(keyword);
            if (foundIndex !== -1) {
                matchedKeyword = keyword;
                break;
            }
        }

        if (foundIndex !== -1) {
            const rect = textContainerRef.current?.getBoundingClientRect(); // Dummy rect for now
            setSelectionRange({
                start: foundIndex,
                end: foundIndex + matchedKeyword.length,
                text: activeFile.content.substring(foundIndex, foundIndex + 50) + "...",
                rect: rect || new DOMRect() 
            });
            
            // Generate a specific answer
            alert(`AI 分析结果：\n\n针对问题 "${aiQuestion}"，我在文中发现了与 "${matchedKeyword}" 相关的内容。\n\n位置：第 ${foundIndex} 字符处。\n\n建议重点关注该段落的上下文。`);
            
        } else {
             // Fallback simulation if no keywords match
            const mockStart = Math.floor(Math.random() * (activeFile.content.length / 2));
             alert(`AI 分析结果：\n\n基于问题 "${aiQuestion}"，建议关注文本中段关于"情感表达"的部分。\n\n(模拟: 未找到精确关键词匹配，已为您导航到建议区域)`);
        }

    }, 1500);
  };

  const toggleStyle = (style: 'bold' | 'underline') => {
      setActiveStyle(prev => ({ ...prev, [style]: !prev[style] }));
  };

  // --- Theme Handlers ---

  const handleAutoGenerateThemes = () => {
      if (codes.length === 0) {
          alert("请先进行一些编码工作，然后再生成主题。");
          return;
      }

      setIsAiLoading(true);
      setTimeout(() => {
          const newThemes: Theme[] = [];
          const themeNames = ["情感与态度", "行为模式", "社会支持与环境"];
          const themeDescs = [
              "主要涉及受访者在访谈过程中表达的各种情绪体验和态度倾向。",
              "反映了受访者在特定情境下的具体行为反应和应对策略。",
              "探讨了外部环境和社会支持系统对受访者的影响。"
          ];

          themeNames.forEach((name, index) => {
              const themeCodes = codes.filter((_, i) => i % 3 === index).map(c => c.id);
              if (themeCodes.length > 0) {
                  newThemes.push({
                      id: Math.random().toString(36).substr(2, 9),
                      name: name,
                      codeIds: themeCodes,
                      description: themeDescs[index]
                  });
              }
          });
          
          // If logic failed to distribute (e.g. only 1 code), ensure at least one theme
          if (newThemes.length === 0 && codes.length > 0) {
               newThemes.push({
                   id: Math.random().toString(36).substr(2, 9),
                   name: "核心主题",
                   codeIds: codes.map(c => c.id),
                   description: "包含所有当前代码的聚合主题。"
               });
          }

          setThemes(newThemes);
          
          researchHistory.addEvent('theme_created', `自动生成了 ${newThemes.length} 个主题`, { count: newThemes.length }, userRole);
          
          // Also init theory nodes from themes
          const newNodes = newThemes.map((t, i) => ({
              id: t.id,
              text: t.name,
              x: 100 + (i * 250),
              y: 200
          }));
          setTheoryNodes(newNodes);
          setTheoryEdges([]); // Clear edges on regeneration

          setIsAiLoading(false);
          alert(`已自动生成 ${newThemes.length} 个主题，并同步到了理论模型中。`);
      }, 1500);
  };

  const handleAddTheme = () => {
      const newTheme: Theme = {
          id: Math.random().toString(36).substr(2, 9),
          name: "新主题",
          codeIds: [],
          description: "请添加描述..."
      };
      setThemes([...themes, newTheme]);
      researchHistory.addEvent('theme_created', "创建了新主题", {}, userRole);
  };

  const handleUpdateThemeName = (id: string, newName: string) => {
      setThemes(themes.map(t => t.id === id ? { ...t, name: newName } : t));
  };

  const handleDeleteTheme = (id: string) => {
      if (confirm("确定删除此主题吗？")) {
          setThemes(themes.filter(t => t.id !== id));
      }
  };

  // --- Theory Model Handlers ---

  const handleCanvasMouseMove = (e: React.MouseEvent) => {
      if (draggingNodeId) {
          setTheoryNodes(prev => prev.map(n => {
              if (n.id === draggingNodeId) {
                  return { ...n, x: n.x + e.movementX, y: n.y + e.movementY };
              }
              return n;
          }));
      }
  };

  const handleCanvasMouseUp = () => {
      setDraggingNodeId(null);
      setConnectingNodeId(null);
  };

  const handleNodeDragStart = (e: React.MouseEvent, nodeId: string) => {
      e.stopPropagation();
      setDraggingNodeId(nodeId);
  };

  const handleConnectStart = (e: React.MouseEvent, nodeId: string) => {
      e.stopPropagation();
      e.preventDefault();
      setConnectingNodeId(nodeId);
  };
  
  const handleConnectEnd = (e: React.MouseEvent, targetNodeId: string) => {
      e.stopPropagation();
      if (connectingNodeId && connectingNodeId !== targetNodeId) {
          const exists = theoryEdges.some(edge => 
              (edge.source === connectingNodeId && edge.target === targetNodeId) ||
              (edge.source === targetNodeId && edge.target === connectingNodeId)
          );
          
          if (!exists) {
              setTheoryEdges([...theoryEdges, {
                  id: Math.random().toString(36).substr(2, 9),
                  source: connectingNodeId,
                  target: targetNodeId
              }]);
          }
      }
      setConnectingNodeId(null);
  };

  const handleDeleteNode = (nodeId: string) => {
      if(confirm("删除此节点？")) {
          setTheoryNodes(prev => prev.filter(n => n.id !== nodeId));
          setTheoryEdges(prev => prev.filter(e => e.source !== nodeId && e.target !== nodeId));
      }
  };

  const handleAddNode = () => {
      setTheoryNodes(prev => [...prev, {
          id: Math.random().toString(36).substr(2, 9),
          text: "新概念",
          x: 100,
          y: 100
      }]);
  };

  // --- Rendering Helpers ---

  const renderedContent = useMemo(() => {
    if (!activeFile) return null;
    
    const text = activeFile.content;
    const segments: React.ReactNode[] = [];
    
    const fileRefs = codingRefs.filter(c => c.fileId === activeFileId);
    const sortedCodings = [...fileRefs].sort((a, b) => a.start - b.start);
    
    let currentIndex = 0;
    
    while (currentIndex < text.length) {
        const nextCoding = sortedCodings.find(c => c.start >= currentIndex);
        
        if (!nextCoding) {
            segments.push(<span key={`text-${currentIndex}`}>{text.substring(currentIndex)}</span>);
            break;
        }
        
        if (nextCoding.start > currentIndex) {
            segments.push(<span key={`text-${currentIndex}`}>{text.substring(currentIndex, nextCoding.start)}</span>);
        }
        
        const sameSegmentCodings = sortedCodings.filter(c => c.start === nextCoding.start && c.end === nextCoding.end);
        
        const primaryCode = codes.find(c => c.id === sameSegmentCodings[0].codeId);
        const style = sameSegmentCodings[0].style || {};

        segments.push(
            <span 
                id={`segment-${sameSegmentCodings[0].id}`}
                key={`seg-${nextCoding.start}`}
                className={`relative group cursor-pointer border-b-2 transition-all hover:bg-opacity-30 ${style.bold ? 'font-bold' : ''} ${style.underline ? 'underline decoration-2' : ''}`}
                style={{ 
                    borderColor: primaryCode?.color || '#ccc', 
                    backgroundColor: `${primaryCode?.color}20` 
                }}
                draggable
                onDragStart={(e) => {
                    e.dataTransfer.setData('text/plain', text.substring(nextCoding.start, nextCoding.end));
                    e.dataTransfer.setData('application/json', JSON.stringify({
                        text: text.substring(nextCoding.start, nextCoding.end),
                        codes: sameSegmentCodings.map(c => codes.find(code => code.id === c.codeId)?.name).filter(Boolean)
                    }));
                }}
            >
                {text.substring(nextCoding.start, nextCoding.end)}
                
                <span className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-1 hidden group-hover:block z-20">
                    <div className="bg-slate-800 text-white text-xs rounded py-1 px-2 shadow-lg whitespace-nowrap flex flex-col items-center">
                        {sameSegmentCodings.map(c => {
                             const code = codes.find(code => code.id === c.codeId);
                             return (
                                 <div key={c.id} className="flex items-center gap-1">
                                     <span className="w-2 h-2 rounded-full" style={{ backgroundColor: code?.color }}></span>
                                     {code?.name}
                                 </div>
                             );
                        })}
                    </div>
                    <div className="w-2 h-2 bg-slate-800 transform rotate-45 absolute -bottom-1 left-1/2 -translate-x-1/2"></div>
                </span>
            </span>
        );
        
        currentIndex = nextCoding.end;
    }
    
    return segments;
  }, [activeFile, codingRefs, codes, activeFileId]);

  // --- Views ---

  const renderCodingView = () => (
      <PanelGroup orientation="vertical" className="h-full">
          {/* Top Panel: Coding Environment */}
          <Panel defaultSize={60} minSize={30} className="flex overflow-hidden">
                {/* Left Panel: Code Library - Fixed width but scrollable */}
                <div className="w-64 flex flex-col border-r border-slate-200 bg-slate-50 shrink-0 h-full">
                    <div className="p-3 border-b border-slate-200 flex flex-col gap-2 bg-white">
                        <div className="flex justify-between items-center">
                            <h3 className="font-semibold text-slate-800 flex items-center text-sm">
                                <Tag className="w-4 h-4 mr-2 text-purple-600" /> 代码库 ({codes.length})
                            </h3>
                            <button 
                                onClick={() => {
                                    const newId = Math.random().toString(36).substr(2, 9);
                                    const color = '#' + Math.floor(Math.random()*16777215).toString(16);
                                    setCodes([...codes, { id: newId, name: '新代码', color }]);
                                    setEditingCodeId(newId);
                                    setEditCodeName('新代码');
                                }}
                                className="p-1 hover:bg-purple-50 text-purple-600 rounded transition-colors"
                                title="新建代码"
                            >
                                <Plus className="w-4 h-4" />
                            </button>
                        </div>
                        {/* Search */}
                        <div className="relative">
                            <Search className="absolute left-2 top-1.5 w-3 h-3 text-slate-400" />
                            <input 
                                type="text" 
                                placeholder="搜索代码..." 
                                className="w-full pl-7 pr-2 py-1 text-xs border border-slate-200 rounded-md focus:outline-none focus:border-purple-400"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        
                        {/* Network Toggle */}
                         <button 
                            onClick={() => setShowNetwork(!showNetwork)}
                            className="w-full flex items-center justify-center py-1.5 border border-purple-200 bg-purple-50 text-purple-700 rounded text-xs hover:bg-purple-100 transition-colors mt-1"
                        >
                            <Network className="w-3 h-3 mr-1.5" />
                            {showNetwork ? '隐藏关系图谱' : '代码关系图谱'}
                        </button>
                    </div>
                    
                    {showNetwork ? (
                        <div className="flex-1 bg-slate-100 flex items-center justify-center p-4 border-b border-slate-200">
                            <div className="text-center text-slate-400 text-xs">
                                <Network className="w-8 h-8 mx-auto mb-2 opacity-50" />
                                <p>力导向图区域</p>
                                <p>(模拟显示: 代码共现网络)</p>
                            </div>
                        </div>
                    ) : (
                        <div className="flex-1 overflow-y-auto p-2">
                            <div className="space-y-2">
                                {sortedCodes.map(code => {
                                    const count = codingRefs.filter(r => r.codeId === code.id).length;
                                    const isExpanded = expandedCodeId === code.id;
                                    const isEditing = editingCodeId === code.id;

                                    return (
                                        <div key={code.id} className="bg-white p-2 rounded border border-slate-200 shadow-sm hover:shadow-md transition-all group">
                                            <div className="flex justify-between items-center mb-1">
                                                {isEditing ? (
                                                    <div className="flex items-center flex-1 mr-2">
                                                        <div className="w-2.5 h-2.5 rounded-full mr-2 flex-shrink-0" style={{ backgroundColor: code.color }}></div>
                                                        <input 
                                                            type="text" 
                                                            value={editCodeName}
                                                            onChange={(e) => setEditCodeName(e.target.value)}
                                                            className="flex-1 text-xs border border-slate-300 rounded px-1 py-0.5 focus:ring-1 focus:ring-purple-500 outline-none min-w-0"
                                                            autoFocus
                                                            onBlur={() => handleRenameCode(code.id)}
                                                            onKeyDown={(e) => e.key === 'Enter' && handleRenameCode(code.id)}
                                                        />
                                                    </div>
                                                ) : (
                                                    <button 
                                                        className="flex items-center flex-1 text-left mr-2 min-w-0"
                                                        onClick={() => setExpandedCodeId(isExpanded ? null : code.id)}
                                                    >
                                                        <ChevronRight className={`w-3 h-3 text-slate-400 mr-1 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                                                        <div className="w-2.5 h-2.5 rounded-full mr-2 flex-shrink-0" style={{ backgroundColor: code.color }}></div>
                                                        <span className="font-medium text-xs truncate hover:text-purple-700 transition-colors">
                                                            {code.name}
                                                        </span>
                                                    </button>
                                                )}
                                                
                                                <div className="flex items-center space-x-1">
                                                    {!isEditing && (
                                                        <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                                                            {count}
                                                        </span>
                                                    )}
                                                    <div className="flex items-center space-x-0.5 ml-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <button 
                                                            onClick={() => handleStartEditCode(code)}
                                                            className="p-1 text-slate-400 hover:text-blue-500"
                                                            title="重命名"
                                                        >
                                                            <Edit2 className="w-3 h-3" />
                                                        </button>
                                                        <button 
                                                            onClick={() => handleDeleteCode(code.id)}
                                                            className="p-1 text-slate-400 hover:text-red-500"
                                                            title="删除"
                                                        >
                                                            <Trash2 className="w-3 h-3" />
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                            
                                            {isExpanded && (
                                                <div className="mt-2 pl-3 border-l-2 border-slate-100 space-y-2 animate-in slide-in-from-top-1 duration-200">
                                                    {codingRefs.filter(r => r.codeId === code.id).map(ref => {
                                                        const file = files.find(f => f.id === ref.fileId);
                                                        return (
                                                            <div 
                                                                key={ref.id} 
                                                                className="text-[10px] cursor-pointer hover:bg-purple-50 p-1.5 rounded -ml-1 border border-transparent hover:border-purple-100 transition-colors"
                                                                onClick={() => handleJumpToSegment(ref)}
                                                            >
                                                                <div className="text-slate-400 mb-0.5 flex items-center">
                                                                    <FileIcon className="w-3 h-3 mr-1" />
                                                                    {file?.name || '未知文件'}
                                                                </div>
                                                                <div className="text-slate-600 line-clamp-2 leading-relaxed bg-slate-50 p-1 rounded italic">
                                                                    "{ref.text}"
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Panel: Text Editor - Flex Grow */}
                <div className="flex-1 flex flex-col min-w-0 bg-white h-full overflow-hidden">
                    {/* Format Toolbar */}
                    <div className="h-10 border-b border-slate-200 flex items-center px-4 justify-between bg-white shrink-0 shadow-sm z-10">
                        <div className="flex items-center space-x-1 border-r border-slate-200 pr-3 mr-3">
                             <Button 
                                variant="ghost" 
                                size="sm" 
                                className={`h-7 w-7 p-0 ${activeStyle.bold ? 'bg-slate-100 text-purple-600' : ''}`}
                                title="加粗"
                                onClick={() => toggleStyle('bold')}
                             >
                                 <Bold className="w-3 h-3" />
                             </Button>
                             <Button 
                                variant="ghost" 
                                size="sm" 
                                className={`h-7 w-7 p-0 ${activeStyle.underline ? 'bg-slate-100 text-purple-600' : ''}`}
                                title="下划线"
                                onClick={() => toggleStyle('underline')}
                             >
                                 <Underline className="w-3 h-3" />
                             </Button>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                            <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => setFontSize(Math.max(12, fontSize - 1))}>
                                 <span className="text-xs">A-</span>
                            </Button>
                            <span className="text-xs text-slate-500 w-8 text-center">{fontSize}px</span>
                            <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => setFontSize(Math.min(24, fontSize + 1))}>
                                 <span className="text-xs">A+</span>
                            </Button>
                        </div>
                    </div>

                    {/* Content Area */}
                    <div 
                        className="flex-1 overflow-y-auto p-8 bg-white relative" 
                        ref={textContainerRef}
                        onMouseUp={handleTextSelection}
                    >
                        {activeFile ? (
                            <div 
                                className="max-w-3xl mx-auto prose prose-slate leading-loose text-slate-800 whitespace-pre-wrap select-text pb-20"
                                style={{ fontSize: `${fontSize}px` }}
                            >
                                {renderedContent}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center h-full text-slate-400">
                                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                                    <FileText className="w-10 h-10 text-slate-300" />
                                </div>
                                <p className="text-lg font-medium text-slate-500 mb-2">暂无阅读内容</p>
                                <p className="text-sm">请在上方上传文件开始分析</p>
                            </div>
                        )}
                    </div>

                    {/* Code Input Modal (Auto Popup) */}
                    {isCodeModalOpen && selectionRange && (
                        <div className="absolute z-50 bg-white rounded-lg shadow-xl border border-slate-200 w-80 p-4 animate-in zoom-in-95 duration-200"
                            style={{ 
                                top: selectionRange.rect.top + 30 - (textContainerRef.current?.getBoundingClientRect().top || 0) + (textContainerRef.current?.scrollTop || 0), 
                                left: Math.min(window.innerWidth - 350, Math.max(20, selectionRange.rect.left - (textContainerRef.current?.getBoundingClientRect().left || 0)))
                            }}
                        >
                            <div className="flex justify-between items-center mb-3">
                                <h4 className="font-semibold text-slate-900 text-xs flex items-center">
                                    <Tag className="w-3 h-3 mr-1.5 text-purple-600" />
                                    添加代码
                                </h4>
                                <button onClick={() => { setIsCodeModalOpen(false); setSelectionRange(null); window.getSelection()?.removeAllRanges(); }} className="text-slate-400 hover:text-slate-600">
                                    <X className="w-3 h-3" />
                                </button>
                            </div>
                            
                            <div className="mb-3">
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        aria-label="代码名称"
                                        value={newCodeName}
                                        onChange={(e) => setNewCodeName(e.target.value)}
                                        placeholder="输入代码名称..."
                                        className="flex-1 text-xs border border-slate-300 rounded px-2 py-1.5 focus:ring-2 focus:ring-purple-500 outline-none"
                                        autoFocus
                                        onKeyDown={(e) => e.key === 'Enter' && newCodeName.trim() && applyCode('new')}
                                    />
                                    <Button 
                                        size="sm" 
                                        onClick={() => applyCode('new')}
                                        disabled={!newCodeName.trim()}
                                        className="bg-purple-600 hover:bg-purple-700 text-white h-7 px-3 text-xs"
                                    >
                                        添加
                                    </Button>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-bold text-slate-500 uppercase">快速选择</label>
                                <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                                    {codes.map(code => (
                                        <button
                                            key={code.id}
                                            onClick={() => applyCode(code.id)}
                                            className="text-[10px] px-2 py-1 rounded-full border hover:opacity-80 transition-all"
                                            style={{ backgroundColor: `${code.color}15`, color: code.color, borderColor: `${code.color}40` }}
                                        >
                                            {code.name}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* AI Summary (Simulated) */}
                             <div className="mt-3 pt-3 border-t border-slate-100">
                                <div className="flex items-center gap-1.5 text-xs text-purple-600 font-medium mb-1.5">
                                    <Sparkles className="w-3 h-3" />
                                    AI 摘要
                                </div>
                                <div className="bg-purple-50 p-2 rounded text-[10px] text-slate-600 leading-relaxed italic">
                                    {aiSummary || "正在分析文本..."}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
          </Panel>
          
          <PanelResizeHandle className="h-1 bg-slate-100 hover:bg-purple-400 transition-colors cursor-row-resize" />
          
          {/* Bottom Panel: Research Notes Module */}
          <Panel defaultSize={40} minSize={20} maxSize={80}>
               <ResearchNotesModule 
                  memos={memos}
                  setMemos={setMemos}
                  activeMemoId={activeMemoId}
                  setActiveMemoId={setActiveMemoId}
                  codes={codes}
                  activeFileContent={activeFile?.content || ""}
                  userRole={userRole}
               />
          </Panel>
      </PanelGroup>
  );

  const renderThemesView = () => (
      <div className="flex-1 p-8 bg-slate-50 overflow-y-auto">
          <div className="max-w-5xl mx-auto">
              <div className="flex justify-between items-center mb-6">
                  <div>
                      <h2 className="text-xl font-bold text-slate-800">主题生成向导</h2>
                      <p className="text-sm text-slate-500">基于 {codes.length} 个代码的共现模式自动生成</p>
                  </div>
                  <Button 
                    className="bg-purple-600 text-white hover:bg-purple-700"
                    onClick={handleAutoGenerateThemes}
                    disabled={isAiLoading}
                  >
                      <Sparkles className="w-4 h-4 mr-2" /> 
                      {isAiLoading ? "生成中..." : "自动生成主题"}
                  </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {themes.length === 0 && (
                      <div className="col-span-2 text-center py-12 text-slate-400 border-2 border-dashed border-slate-200 rounded-xl">
                          <p>暂无主题，请点击右上角自动生成或手动创建</p>
                      </div>
                  )}

                  {themes.map(theme => (
                    <div key={theme.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-4">
                            <input 
                                type="text" 
                                value={theme.name}
                                onChange={(e) => handleUpdateThemeName(theme.id, e.target.value)}
                                className="text-lg font-bold text-slate-800 border-none focus:ring-0 p-0 w-full mr-2" 
                            />
                            <div className="flex gap-2 shrink-0">
                                <button className="text-slate-400 hover:text-blue-500"><Edit2 className="w-4 h-4" /></button>
                                <button 
                                    className="text-slate-400 hover:text-red-500"
                                    onClick={() => handleDeleteTheme(theme.id)}
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-2 mb-4">
                            {theme.codeIds.map(codeId => {
                                const code = codes.find(c => c.id === codeId);
                                return code ? (
                                    <span key={code.id} className="text-xs px-2 py-1 rounded-full bg-slate-100 text-slate-600" style={{ backgroundColor: `${code.color}15`, color: code.color }}>
                                        {code.name}
                                    </span>
                                ) : null;
                            })}
                            <button className="text-xs px-2 py-1 rounded-full border border-dashed border-slate-300 text-slate-400 hover:text-purple-600 hover:border-purple-300">
                                + 添加代码
                            </button>
                        </div>
                        <div className="bg-slate-50 p-3 rounded-lg text-sm text-slate-600 italic border-l-2 border-purple-300 min-h-[60px]">
                            {theme.description}
                        </div>
                    </div>
                  ))}
                  
                  <div 
                    onClick={handleAddTheme}
                    className="border-2 border-dashed border-slate-300 rounded-xl p-6 flex flex-col items-center justify-center text-slate-400 cursor-pointer hover:bg-slate-50 hover:border-purple-300 transition-colors h-48"
                  >
                      <Plus className="w-8 h-8 mb-2" />
                      <span>创建新主题</span>
                  </div>
              </div>
          </div>
      </div>
  );

  const renderTheoryView = () => (
      <div className="flex-1 bg-white relative overflow-hidden flex flex-col">
          <div className="absolute inset-0 bg-slate-50" style={{ backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
          
          <div className="relative z-10 p-6 flex justify-between pointer-events-none">
              <div className="pointer-events-auto">
                   <h2 className="text-xl font-bold text-slate-800">理论模型构建</h2>
                   <p className="text-sm text-slate-500">拖拽节点移动，从节点右侧圆点拖拽连线</p>
              </div>
              <div className="pointer-events-auto flex gap-2">
                  <Button variant="outline" size="sm" className="bg-white" onClick={handleAddNode}>
                      <Plus className="w-4 h-4 mr-1" /> 添加节点
                  </Button>
                  <Button className="bg-purple-600 text-white"><Download className="w-4 h-4 mr-2" /> 导出模型图</Button>
              </div>
          </div>

          <div 
            className="flex-1 relative overflow-hidden theory-canvas"
            onMouseMove={(e) => {
                if (draggingNodeId) {
                    setTheoryNodes(prev => prev.map(n => {
                        if (n.id === draggingNodeId) {
                            return { ...n, x: n.x + e.movementX, y: n.y + e.movementY };
                        }
                        return n;
                    }));
                }
                if (connectingNodeId) {
                    const rect = e.currentTarget.getBoundingClientRect();
                    setMousePos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
                }
            }}
            onMouseUp={handleCanvasMouseUp}
          >
               {/* Edges Layer (SVG) */}
               <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
                   <defs>
                       <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="28" refY="3.5" orient="auto">
                           <polygon points="0 0, 10 3.5, 0 7" fill="#94a3b8" />
                       </marker>
                   </defs>
                   {theoryEdges.map(edge => {
                       const source = theoryNodes.find(n => n.id === edge.source);
                       const target = theoryNodes.find(n => n.id === edge.target);
                       if (!source || !target) return null;
                       return (
                           <g key={edge.id} className="group cursor-pointer pointer-events-auto" onClick={() => {
                               if(confirm("删除连线?")) setTheoryEdges(theoryEdges.filter(e => e.id !== edge.id));
                           }}>
                               <line 
                                   x1={source.x + 80} y1={source.y + 30} // Center of node approx
                                   x2={target.x + 80} y2={target.y + 30}
                                   stroke="#94a3b8" 
                                   strokeWidth="2"
                                   markerEnd="url(#arrowhead)"
                                   className="group-hover:stroke-red-400 transition-colors"
                               />
                           </g>
                       );
                   })}
                   {/* Temp connection line */}
                   {connectingNodeId && (
                       <line 
                           x1={(theoryNodes.find(n => n.id === connectingNodeId)?.x || 0) + 160} // Start from right edge
                           y1={(theoryNodes.find(n => n.id === connectingNodeId)?.y || 0) + 30}
                           x2={mousePos.x} 
                           y2={mousePos.y}
                           stroke="#94a3b8" 
                           strokeWidth="2" 
                           strokeDasharray="5,5"
                       />
                   )}
               </svg>

               {/* Nodes Layer */}
               {theoryNodes.map(node => (
                   <div
                       key={node.id}
                       className="absolute bg-white p-3 rounded-lg shadow-md border-2 border-purple-500 w-40 text-center font-bold text-slate-800 cursor-move hover:shadow-lg transition-shadow select-none z-10 group"
                       style={{ left: node.x, top: node.y }}
                       onMouseDown={(e) => handleNodeDragStart(e, node.id)}
                       onMouseUp={(e) => handleConnectEnd(e, node.id)}
                   >
                       <div className="flex justify-between items-center mb-1">
                           <div className="w-full">
                               <input 
                                   className="w-full text-center bg-transparent border-none focus:ring-0 p-0 text-sm font-bold pointer-events-auto cursor-text"
                                   value={node.text}
                                   onChange={(e) => setTheoryNodes(theoryNodes.map(n => n.id === node.id ? { ...n, text: e.target.value } : n))}
                                   onMouseDown={(e) => e.stopPropagation()} 
                               />
                           </div>
                       </div>
                       
                       {/* Delete Handle */}
                       <div 
                           className="absolute -top-2 -right-2 bg-red-100 text-red-500 rounded-full p-1 opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity"
                           onClick={(e) => { e.stopPropagation(); handleDeleteNode(node.id); }}
                           title="删除节点"
                       >
                           <X className="w-3 h-3" />
                       </div>

                       {/* Connect Handle */}
                       <div 
                           className="absolute top-1/2 -right-3 w-4 h-4 bg-purple-500 rounded-full cursor-crosshair hover:scale-125 transition-transform border-2 border-white shadow-sm z-20"
                           onMouseDown={(e) => handleConnectStart(e, node.id)}
                           title="拖拽连接其他节点"
                       ></div>
                   </div>
               ))}
          </div>
      </div>
  );

  return (
    <div className="h-[calc(100vh-100px)] border border-slate-200 rounded-xl overflow-hidden bg-white animate-in fade-in relative flex flex-col">
        
        {/* Navigation Tabs (Steps) */}
        <div className="bg-white border-b border-slate-200 flex items-center px-6 py-0 sticky top-0 z-20 shadow-sm">
             <div className="flex gap-8">
                 {[
                     { id: 'coding', label: '1. 文本编码', icon: Highlighter },
                     { id: 'themes', label: '2. 主题生成', icon: Tag },
                     { id: 'theory', label: '3. 理论构建', icon: Network }
                 ].map(step => (
                     <button
                        key={step.id}
                        onClick={() => setCurrentStep(step.id as any)}
                        className={`flex items-center py-4 text-sm font-medium border-b-2 transition-colors ${
                            currentStep === step.id 
                                ? 'border-purple-600 text-purple-600' 
                                : 'border-transparent text-slate-500 hover:text-slate-800'
                        }`}
                     >
                         <step.icon className="w-4 h-4 mr-2" />
                         {step.label}
                     </button>
                 ))}
             </div>
             
             <div className="ml-auto flex items-center gap-3">
                 <div className="text-xs text-slate-400 flex gap-3 mr-4">
                     <span>已编码: {codingRefs.length}</span>
                     <span>主题: {themes.length}</span>
                 </div>

                 {/* Role Selector for Demo */}
                 <div className="flex items-center gap-1 bg-slate-100 rounded p-1">
                    <Users className="w-3 h-3 text-slate-500 ml-1" />
                    <select 
                        value={userRole} 
                        onChange={(e) => setUserRole(e.target.value as any)}
                        className="text-xs border-none bg-transparent focus:ring-0 outline-none text-slate-600 cursor-pointer"
                    >
                        <option value="researcher">Researcher</option>
                        <option value="teacher">Teacher</option>
                        <option value="student">Student</option>
                    </select>
                 </div>

                 <Button variant="outline" size="sm" className="text-xs">
                     <Save className="w-3 h-3 mr-1" /> 保存进度
                 </Button>
             </div>
        </div>
        
        {/* Top Area: File Management & AI (Only visible in Coding Step) */}
        {currentStep === 'coding' && (
        <div className="bg-slate-50 border-b border-slate-200 p-3 shrink-0 flex items-center justify-between gap-4">
             <div className="flex items-center gap-4 flex-1">
                 <div className="flex items-center gap-2">
                     <h3 className="font-semibold text-slate-800 flex items-center whitespace-nowrap text-sm">
                         <FileText className="w-4 h-4 mr-2 text-purple-600" /> 访谈资料
                     </h3>
                     <div className="relative">
                        <input 
                            type="file" 
                            multiple 
                            accept=".txt,.docx,.pdf" 
                            className="hidden" 
                            id="file-upload"
                            onChange={handleFileUpload}
                        />
                        <label 
                            htmlFor="file-upload" 
                            className="flex items-center justify-center px-3 py-1.5 bg-white border border-slate-300 rounded-md text-xs font-medium hover:bg-slate-50 cursor-pointer transition-colors shadow-sm text-slate-700"
                        >
                            <Upload className="w-3 h-3 mr-1" /> 上传
                        </label>
                    </div>
                 </div>
                 
                 {/* File Tabs */}
                 <div className="flex gap-2 overflow-x-auto scrollbar-none mask-linear-fade flex-1">
                     {files.map(file => (
                         <div 
                             key={file.id}
                             onClick={() => setActiveFileId(file.id)}
                             className={`flex items-center max-w-[150px] px-3 py-1.5 rounded-t-lg cursor-pointer transition-all text-xs border-b-2 ${
                                 activeFileId === file.id 
                                     ? 'bg-white border-purple-500 text-purple-900 font-medium' 
                                     : 'bg-transparent border-transparent hover:bg-slate-100 text-slate-600'
                             }`}
                         >
                             <FileIcon className="w-3 h-3 mr-1.5 flex-shrink-0" />
                             <span className="truncate">{file.name}</span>
                             <button 
                                 onClick={(e) => { e.stopPropagation(); setFiles(files.filter(f => f.id !== file.id)); }}
                                 className="ml-1 opacity-0 group-hover:opacity-100 hover:text-red-500 text-slate-400"
                             >
                                 <X className="w-3 h-3" />
                             </button>
                         </div>
                     ))}
                 </div>
             </div>
             
             {/* AI Assistant Bar */}
             <div className="flex items-center gap-2 bg-white p-1 rounded-lg border border-purple-100 shadow-sm w-1/3 min-w-[300px]">
                 <div className="p-1.5 bg-purple-100 rounded text-purple-600">
                     <Sparkles className="w-4 h-4" />
                 </div>
                 <input 
                    type="text" 
                    placeholder="输入研究问题，AI自动高亮相关段落..."
                    className="flex-1 text-xs border-none outline-none bg-transparent"
                    value={aiQuestion}
                    onChange={(e) => setAiQuestion(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAiAnalysis()}
                 />
                 <Button size="sm" variant="ghost" className="h-7 px-2 text-purple-600 text-xs" onClick={handleAiAnalysis} disabled={isAiLoading}>
                     {isAiLoading ? '分析中...' : 'AI 分析'}
                 </Button>
             </div>
        </div>
        )}

        {/* Content Area Based on Step */}
        {currentStep === 'coding' && renderCodingView()}
        {currentStep === 'themes' && renderThemesView()}
        {currentStep === 'theory' && renderTheoryView()}
        
        {/* Memo & Chat Footer - Removed in favor of unified ResearchNotesModule, but kept minimal indicator if needed */}
        {currentStep !== 'coding' && (
            <div className="bg-white border-t border-slate-200 p-2 flex justify-between items-center text-xs text-slate-500">
                <div className="flex gap-4">
                    <button className="flex items-center hover:text-purple-600">
                        <MessageSquare className="w-3 h-3 mr-1" /> 备忘录 ({memos.length})
                    </button>
                    <button className="flex items-center hover:text-purple-600">
                        <Sparkles className="w-3 h-3 mr-1" /> AI 协作对话
                    </button>
                </div>
                <div>
                    ResearchCompass v1.0 | 质性分析模式
                </div>
            </div>
        )}

        {/* Learning Assistant for Student View */}
        {userRole === 'student' && <LearningAssistant />}
    </div>
  );
};
