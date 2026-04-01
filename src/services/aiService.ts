import { Direction } from '@/components/planning/DirectionList';
import { VariableConfig } from '@/components/analysis/types';

const LLM_ENDPOINT = '/api/llm';
const LLM_PROVIDER = import.meta.env.VITE_LLM_PROVIDER;
const LLM_MODEL = import.meta.env.VITE_LLM_MODEL;

export const generateDirections = async (idea: string, paradigm: string | null): Promise<Direction[]> => {
  // Mock data for fallback or development
  const mockDirections: Direction[] = [
    {
      id: '1',
      title: '量化研究方向：相关性分析',
      description: '采用问卷调查法，探究核心变量之间的相关关系，适合大样本数据收集。',
      coreVariables: '自变量A，因变量B，调节变量C',
      methods: ['问卷调查', '相关分析'],
      questions: [
        `基于${idea.slice(0, 10)}...，变量A与变量B之间是否存在显著相关？`,
        '不同人口学特征的群体在核心指标上是否存在差异？'
      ]
    },
    {
      id: '2',
      title: '质性研究方向：深度访谈',
      description: '通过深度访谈法，深入理解现象背后的原因和机制，适合探索性研究。',
      coreVariables: '主观体验，心理机制',
      methods: ['深度访谈', '主题分析'],
      questions: [
        `受访者如何通过${idea.slice(0, 5)}...构建其主观体验？`,
        '在特定情境下，该现象的发生机制是什么？'
      ]
    }
  ];

  try {
    const response = await fetch(LLM_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        provider: LLM_PROVIDER,
        model: LLM_MODEL || 'deepseek-chat',
        messages: [
          { 
            role: 'system', 
            content: `You are a professional academic research assistant. 
            Based on the user's research idea and selected paradigm (${paradigm || 'any'}), generate 3 specific research directions.
            
            Return a STRICT JSON object with a "directions" array. 
            Each direction object must have: 
            - "id" (string)
            - "title" (string, clear and specific)
            - "description" (string, brief explanation)
            - "coreVariables" (string, e.g., "Independent Variable: X, Dependent Variable: Y")
            - "methods" (array of strings, e.g., ["Survey", "Regression"])
            - "questions" (array of strings, specific research questions).
            
            The output must be in CHINESE.` 
          },
          { role: 'user', content: `Idea: ${idea}\nParadigm: ${paradigm}` }
        ],
        temperature: 0.7,
        response_format: { type: 'json_object' }
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('API Error Details:', errorData);
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    const content = data.choices[0].message.content;
    const parsedContent = JSON.parse(content);
    return parsedContent.directions;
  } catch (error) {
    console.error('AI Generation Error:', error);
    // Fallback to mock data on error
    return mockDirections;
  }
};

export interface MethodRecommendation {
  id: string;
  name: string;
  description: string;
  reason: string;
  steps: string[];
}

export interface ResearchQuestion {
  id: string;
  question: string;
  method: string;
  sampleSize: string;
  methodDetails: {
    description: string;
    calculation: string;
    interpretation: string;
    conditions: string[];
    example: string;
    limitations: string;
  };
}

export const generateResearchQuestions = async (direction: Direction): Promise<ResearchQuestion[]> => {
  // Mock data
  const mockQuestions: ResearchQuestion[] = [
    {
      id: 'rq1',
      question: '大学生社交媒体使用时长与学习注意力持续性是否存在显著负相关？',
      method: '皮尔逊相关分析',
      sampleSize: '≥100',
      methodDetails: {
        description: '测量两个连续变量之间线性相关程度的统计方法',
        calculation: '相关系数r（-1到1之间），表示相关方向和强度',
        interpretation: 'r > 0：正相关；r < 0：负相关；|r| < 0.3：弱相关',
        conditions: ['变量为连续数据', '变量间呈线性关系', '无显著异常值'],
        example: '研究社交媒体使用时长与焦虑量表得分的关系',
        limitations: '只能检测线性关系，不能推断因果'
      }
    }
  ];

  try {
    const response = await fetch(LLM_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        provider: LLM_PROVIDER,
        model: LLM_MODEL || 'deepseek-chat',
        messages: [
          { 
            role: 'system', 
            content: `You are an expert academic research consultant.
            Based on the selected research direction, generate 3-5 specific research questions (RQs).
            For EACH RQ, recommend the best statistical/qualitative method and sample size.
            Provide detailed explanation for the method.
            
            Return a STRICT JSON object with a "questions" array.
            Each question object must have:
            - "id" (string)
            - "question" (string, the RQ itself)
            - "method" (string, name of the method)
            - "sampleSize" (string, e.g., ">= 100")
            - "methodDetails": {
                "description" (string),
                "calculation" (string),
                "interpretation" (string),
                "conditions" (array of strings),
                "example" (string),
                "limitations" (string)
              }
            
            The output must be in CHINESE.` 
          },
          { role: 'user', content: `Direction Title: ${direction.title}\nDescription: ${direction.description}\nCore Variables: ${direction.coreVariables}` }
        ],
        temperature: 0.7,
        response_format: { type: 'json_object' }
      })
    });

    if (!response.ok) throw new Error(response.statusText);
    const data = await response.json();
    return JSON.parse(data.choices[0].message.content).questions;
  } catch (error) {
    console.error('AI Question Generation Error:', error);
    return mockQuestions;
  }
};

export const recommendMethods = async (paradigm: string, question: string): Promise<MethodRecommendation[]> => {
  const mockMethods: MethodRecommendation[] = [
    {
      id: 'm1',
      name: '问卷调查法',
      description: '通过标准化问卷收集大量样本数据，进行统计推断。',
      reason: '适合回答"变量间关系"类问题，且能够通过大样本提高结论的普适性。',
      steps: ['设计问卷结构', '进行预测试', '发放正式问卷', '数据回收与清洗']
    },
    {
      id: 'm2',
      name: '实验法',
      description: '在控制条件下操纵自变量，观察因变量的变化。',
      reason: '是建立因果关系的最有力方法，能够排除干扰变量的影响。',
      steps: ['确定实验变量', '选择实验设计', '招募被试', '实施干预', '测量结果']
    }
  ];

  try {
    const response = await fetch(LLM_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        provider: LLM_PROVIDER,
        model: LLM_MODEL || 'deepseek-chat',
        messages: [
          { 
            role: 'system', 
            content: `You are a research method expert. 
            Based on the research paradigm and question, recommend 2-3 suitable research methods.
            Return a STRICT JSON object with a "methods" array.
            Each method object must have: "id", "name", "description", "reason", "steps" (array of strings).
            The output must be in CHINESE.` 
          },
          { role: 'user', content: `Paradigm: ${paradigm}, Question: ${question}` }
        ],
        temperature: 0.7,
        response_format: { type: 'json_object' }
      })
    });

    if (!response.ok) throw new Error(response.statusText);
    const data = await response.json();
    return JSON.parse(data.choices[0].message.content).methods;
  } catch (error) {
    console.error('AI Recommendation Error:', error);
    return mockMethods;
  }
};

export interface AIAnalysisRecommendation {
    methodName: string;
    reason: string;
    methodDetails: {
        description: string;
        conditions: string[];
        limitations: string;
    };
}

export const generateMethodRecommendations = async (question: string, variables: VariableConfig[]): Promise<AIAnalysisRecommendation[]> => {
    // Mock Data
    const mockRecs: AIAnalysisRecommendation[] = [
        {
            methodName: '皮尔逊相关分析',
            reason: '您的研究问题探讨变量间的相关关系，且变量均为连续变量，符合相关分析条件。',
            methodDetails: {
                description: '衡量两个连续变量间线性关系的统计方法。',
                conditions: ['连续变量', '线性关系', '正态分布'],
                limitations: '无法推断因果关系。'
            }
        },
        {
            methodName: '简单线性回归',
            reason: '如果您希望基于一个变量预测另一个变量，回归分析更为深入。',
            methodDetails: {
                description: '利用自变量预测因变量的模型。',
                conditions: ['线性关系', '残差正态性'],
                limitations: '对异常值敏感。'
            }
        }
    ];

    try {
        const varList = variables.map(v => `${v.name} (${v.type})`).join(', ');
        
        const response = await fetch(LLM_ENDPOINT, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                provider: LLM_PROVIDER,
                model: LLM_MODEL || 'deepseek-chat',
                messages: [
                    { 
                        role: 'system', 
                        content: `You are a friendly statistics teacher for graduate students with limited methodology background. 
                        Your goal is to explain statistical methods in plain, everyday language that a beginner can understand.
                        
                        Analyze the user's research question and available variables.
                        Recommend 2-3 most suitable statistical analysis methods.
                        
                        Return a STRICT JSON object with a "recommendations" array.
                        Each recommendation object must have:
                        - "methodName" (string, standard statistical method name)
                        - "reason" (string, explain in simple, conversational language why this method fits their research question. Use phrases like "这个方法最适合你是因为..." or "你想知道X，这个方法能告诉你Y")
                        - "methodDetails": {
                            "description" (string, explain what the method does in simple terms, like explaining to a friend),
                            "conditions" (array of strings, list practical requirements in plain language, avoid technical jargon),
                            "limitations" (string, explain what the method CAN'T tell them, in beginner-friendly terms)
                          }
                        
                        IMPORTANT: Use everyday Chinese language, avoid statistical jargon. Imagine you're explaining to a smart friend who knows nothing about statistics. Focus on what they can LEARN from each method, not just technical details.
                        
                        The output must be in CHINESE, written for beginners.` 
                    },
                    { role: 'user', content: `Research Question: ${question}\nAvailable Variables: ${varList}` }
                ],
                temperature: 0.5,
                response_format: { type: 'json_object' }
            })
        });

        if (!response.ok) throw new Error(response.statusText);
        const data = await response.json();
        return JSON.parse(data.choices[0].message.content).recommendations;
    } catch (error) {
        console.error('AI Method Recommendation Error:', error);
        return mockRecs;
    }
};

export interface AIVariableRecommendation {
    variables: {
        ivs: string[];  // 自变量
        dv: string;     // 因变量
    };
    explanation: string;
    method: string;
    confidence: number;
}

export const getAIAnalysisRecommendation = async (
    query: string, 
    availableVariables: string[], 
    currentMethod?: string
): Promise<AIVariableRecommendation> => {
    // Mock implementation - 返回模拟数据
    const mockRecommendation: AIVariableRecommendation = {
        variables: {
            ivs: ['社交媒体使用时长', '学习投入'],
            dv: '焦虑得分'
        },
        explanation: '根据您的描述，我推荐探究社交媒体使用时长和学习投入对焦虑得分的影响。这种组合适合使用回归分析来检验预测关系。',
        method: '多元线性回归',
        confidence: 0.85
    };

    try {
        const response = await fetch(LLM_ENDPOINT, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                provider: LLM_PROVIDER,
                model: LLM_MODEL || 'deepseek-chat',
                messages: [
                    { 
                        role: 'system', 
                        content: `You are an intelligent academic research assistant specializing in statistical analysis.
                        
                        Your task is to analyze the user's natural language research query and available variables, then recommend the optimal variable assignment for statistical analysis.
                        
                        Return a STRICT JSON object with:
                        - "variables": { "ivs": [array of independent variables], "dv": "dependent variable" }
                        - "explanation": "why these variables fit the research question (in Chinese)"
                        - "method": "recommended statistical method"
                        - "confidence": number between 0-1
                        
                        Analyze the research intent from natural language and match with available variables.
                        Consider statistical method requirements and variable types.
                        Provide clear, beginner-friendly explanations in Chinese.` 
                    },
                    { role: 'user', content: `Research Query: ${query}\nAvailable Variables: ${availableVariables.join(', ')}\nCurrent Method: ${currentMethod || 'auto-detect'}` }
                ],
                temperature: 0.3,
                response_format: { type: 'json_object' }
            })
        });

        if (!response.ok) throw new Error(response.statusText);
        const data = await response.json();
        return JSON.parse(data.choices[0].message.content);
    } catch (error) {
        console.error('AI Analysis Recommendation Error:', error);
        return mockRecommendation;
    }
};

export const chatWithAssistant = async (
  history: { role: 'user' | 'assistant' | 'system'; content: string }[], 
  context: any,
  language: string = 'zh-CN' // Add language parameter
): Promise<string> => {
  try {
    const defaultSystemPrompt = `You are a Socratic research assistant. Your goal is to help the user clarify their research idea.
    
    Current Research Context:
    - Topic: ${context.topic || 'Unknown'}
    - Subjects: ${context.subjects || 'Unknown'}
    - Variables: ${context.variables?.join(', ') || 'Unknown'}
    - Context: ${context.context || 'Unknown'}
    - Purpose: ${context.purpose || 'Unknown'}
    
    Guidelines:
    1. Ask ONE clear, open-ended question at a time to clarify missing elements.
    2. Do NOT give answers; guide the user to find them.
    3. Be encouraging and professional.
    4. If the user provides an answer, acknowledge it and update your understanding (implicitly).
    5. Keep responses concise (under 100 words).
    6. Response Language: ${language === 'zh-CN' ? 'Chinese' : 'English'}.
    7. Detect user input language. If user speaks English, reply in English. If user speaks Chinese, reply in Chinese.
    8. ALWAYS reply in the user's current interface language (${language === 'zh-CN' ? 'Chinese' : 'English'}) regardless of mixed input. Do NOT mix languages.
    `;

    // Use override if provided in context, otherwise use default
    const systemPrompt = context.systemPromptOverride || defaultSystemPrompt;

    const messages = [
      { role: 'system', content: systemPrompt },
      ...history.map(h => ({ role: h.role, content: h.content }))
    ];

    const response = await fetch(LLM_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept-Language': language
      },
      body: JSON.stringify({
        provider: LLM_PROVIDER,
        model: LLM_MODEL || 'deepseek-chat',
        messages: messages,
        temperature: 0.7
      })
    });

    if (!response.ok) throw new Error(response.statusText);
    const data = await response.json();
    return data.choices[0].message.content;
  } catch (error) {
    console.error('AI Chat Error:', error);
    return '';
  }
};
