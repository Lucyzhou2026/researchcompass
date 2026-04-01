import React, { useState } from 'react';

interface TermTooltipProps {
  term: string;
  children: React.ReactNode;
}

const TERM_DEFINITIONS: Record<string, string> = {
  '结构方程模型': 'Structural Equation Modeling (SEM) 是一种统计方法，用于同时检验变量之间的测量关系（测量模型）和因果关系（结构模型）。适合处理潜变量和复杂的多变量关系。',
  'SEM': 'Structural Equation Modeling (SEM) 是一种统计方法，用于同时检验变量之间的测量关系（测量模型）和因果关系（结构模型）。',
  '问卷调查': '一种通过标准化问题收集大量样本数据的量化研究方法，旨在描述现状或检验变量间的关系。',
  '相关分析': '用于衡量两个变量之间线性关系强度和方向的统计方法。',
  '回归分析': '用于探究一个或多个自变量对因变量影响程度的统计方法，可用于预测。',
  '深度访谈': '一种质性研究方法，通过与受访者进行深入的一对一交流，挖掘其主观体验、观点和深层动机。',
  '扎根理论': '一种自下而上的质性研究方法，通过系统收集和分析数据来构建理论，而非验证预设假设。',
  '中介效应': '探讨自变量是如何通过中间变量（中介变量）来影响因变量的机制。',
  '调节效应': '探讨自变量对因变量的影响是否受到第三个变量（调节变量）的干扰或改变。',
  '主题分析': '一种质性数据分析方法，通过识别、分析和报告数据中的模式（主题）来解释现象。',
  '量化范式': '强调客观测量、数据分析和假设检验的研究范式，通常追求普遍规律。',
  '质性范式': '强调理解、解释和意义建构的研究范式，关注个体的独特体验和情境。',
  '混合范式': '结合量化和质性方法的优势，以获得更全面、深入的研究视角。'
};

export const TermTooltip: React.FC<TermTooltipProps> = ({ term, children }) => {
  const [isVisible, setIsVisible] = useState(false);
  const definition = TERM_DEFINITIONS[term] || TERM_DEFINITIONS[Object.keys(TERM_DEFINITIONS).find(k => term.includes(k)) || ''];

  if (!definition) return <>{children}</>;

  return (
    <div 
      className="relative inline-block cursor-help border-b border-dotted border-slate-400"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      {children}
      {isVisible && (
        <div className="absolute z-50 w-64 p-3 mt-2 text-xs leading-relaxed text-white bg-slate-800 rounded-lg shadow-xl -left-1/2 transform translate-x-1/4 animate-in fade-in zoom-in-95 duration-200">
          <div className="font-semibold mb-1 text-blue-200">{term}</div>
          {definition}
          {/* Triangle pointer */}
          <div className="absolute -top-1 left-4 w-2 h-2 bg-slate-800 transform rotate-45"></div>
        </div>
      )}
    </div>
  );
};
