import { Direction } from '@/components/planning/DirectionList';
import { generateDirections, chatWithAssistant } from './aiService';

// Define the structure of a chat message
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  data?: any;
}

// Context accumulated during the conversation
export interface ResearchContext {
  paradigm: string;
  topic: string;
  subjects: string;
  variables: string[];
  context: string;
  methodologyPreference?: string;
  purpose?: string;
}

// Helper to check completeness of research elements
export const getContextCompleteness = (context: ResearchContext) => {
    let score = 0;
    const missing: string[] = [];
    
    if (context.subjects) score += 20; else missing.push('研究对象');
    if (context.variables.length > 0) score += 30; else missing.push('核心变量');
    if (context.context) score += 20; else missing.push('研究情境');
    if (context.purpose) score += 20; else missing.push('研究目的');
    if (context.paradigm) score += 10;
    
    return { score, missing };
};

export class ResearchAssistantService {
  private context: ResearchContext;
  private step: 'exploration' | 'direction' | 'question';
  private subStep: 'initial' | 'probing_subjects' | 'probing_variables' | 'probing_context' | 'probing_purpose' | 'ready';

  constructor(initialContext?: Partial<ResearchContext>) {
    this.context = {
      paradigm: initialContext?.paradigm || '',
      topic: initialContext?.topic || '',
      subjects: initialContext?.subjects || '',
      variables: initialContext?.variables || [],
      context: initialContext?.context || '',
      purpose: initialContext?.purpose || '',
      ...initialContext
    };
    this.step = 'exploration';
    this.subStep = 'initial';
  }

  async processMessage(userMessage: string, history: ChatMessage[], language: string = 'zh-CN'): Promise<ChatMessage> {
    // Simulate thinking delay
    await new Promise(resolve => setTimeout(resolve, 600));

    // Analyze input to update context
    if (this.step === 'exploration' && history.length > 0) {
        this.analyzeInput(userMessage);
    }

    let responseContent = '';
    let data: any = null;

    if (this.step === 'exploration') {
      // Try real AI first
      const fullHistory = [...history, { role: 'user', content: userMessage } as any];
      const aiResponse = await chatWithAssistant(fullHistory, this.context, language);
      
      if (aiResponse) {
          responseContent = aiResponse;
      } else {
          responseContent = this.handleExploration(userMessage, history, language);
      }
    } else if (this.step === 'direction') {
      const result = await this.handleDirection(userMessage);
      responseContent = result.text;
      data = result.data;
    } else if (this.step === 'question') {
      responseContent = this.handleQuestion(userMessage);
    }

    return {
      id: Date.now().toString(),
      role: 'assistant',
      content: responseContent,
      timestamp: Date.now(),
      data
    };
  }

  setStep(step: 'exploration' | 'direction' | 'question') {
    this.step = step;
    if (step === 'exploration') this.subStep = 'initial';
  }

  getContext() {
    return this.context;
  }
  
  updateContext(updates: Partial<ResearchContext>) {
      this.context = { ...this.context, ...updates };
  }

  // Enhanced heuristic rule-based NLP to extract entities
  private analyzeInput(text: string) {
    const lower = text.toLowerCase();
    
    // Extract subjects if we are probing for them or if typical keywords appear
    if (this.subStep === 'probing_subjects' || lower.includes('学生') || lower.includes('群体') || lower.includes('老师') || lower.includes('员工') || lower.includes('用户')) {
        if (text.length > 1 && text.length < 50) {
             this.context.subjects = text; 
        }
    }
    
    // Extract variables
    if (this.subStep === 'probing_variables' || lower.includes('变量') || lower.includes('影响') || lower.includes('关系')) {
         // If input is short list, assume variables
         if (text.length < 60) {
             const vars = text.split(/[,，、]/).map(s => s.trim()).filter(s => s.length > 1);
             if (vars.length > 0) {
                 this.context.variables = vars;
             }
         }
    }

    // Extract context
    if (this.subStep === 'probing_context' || lower.includes('环境') || lower.includes('背景') || lower.includes('平台') || lower.includes('使用')) {
        if (!this.context.context && text.length < 50) this.context.context = text;
    }
    
    // Extract purpose
    if (this.subStep === 'probing_purpose' || lower.includes('目的') || lower.includes('为了') || lower.includes('探究')) {
        if (!this.context.purpose && text.length < 100) this.context.purpose = text;
    }
  }

  private handleExploration(text: string, history: ChatMessage[], language: string = 'zh-CN'): string {
    const isEn = language === 'en-US';
    // 1. Initial State
    if (history.length === 0 || (history.length === 1 && history[0].role === 'assistant')) {
        this.subStep = 'probing_subjects';
        if (this.context.topic) {
             return isEn 
             ? `Hello! I see you are interested in "${this.context.topic}". That's a great start.\n\nTo turn this idea into actionable research, we need to clarify a few key elements. First, **who are your specific research subjects?** (e.g., undergraduate students, employees, or children?)`
             : `您好！我看到您对“${this.context.topic}”感兴趣。这是一个很好的起点。\n\n为了帮您把这个想法转化为可执行的研究，我们需要明确几个关键要素。首先，**您想研究的具体对象是谁？**（例如：是某所大学的本科生、企业员工，还是特定年龄段的儿童？）`;
        }
        return isEn 
        ? "Hello! I am your research planning assistant. Please tell me your initial research idea."
        : "您好！我是您的研究规划助手。请告诉我您目前初步的研究想法是什么？（例如：“我想研究社交媒体对大学生焦虑的影响”）";
    }

    // Dynamic Questioning Strategy
    const { missing } = getContextCompleteness(this.context);
    
    if (missing.includes('研究对象')) {
        this.subStep = 'probing_subjects';
        return `明白了。那么，您的**研究对象**具体是谁？请描述一下他们的特征。（例如：是大四学生，还是初入职场的年轻人？）`;
    }
    
    if (missing.includes('核心变量')) {
        this.subStep = 'probing_variables';
        return `了解，研究对象是“${this.context.subjects}”。\n\n接下来我们看看**核心变量**。在这个研究中，您主要关注哪些具体因素？（例如：如果是社交媒体，具体指使用时长、还是被动浏览？）`;
    }

    if (missing.includes('研究情境')) {
        this.subStep = 'probing_context';
        return `好的，核心变量包括“${this.context.variables.join('、')}”。\n\n这些变量通常发生在特定的**情境**中。您的研究通过什么具体的环境或平台来展开？（例如：课堂教学环境、微信朋友圈、居家办公环境？）`;
    }

    if (missing.includes('研究目的')) {
        this.subStep = 'probing_purpose';
        return `情境限定在“${this.context.context}”。\n\n最后，我想了解一下您的**研究目的**。您希望通过这项研究解决什么问题？（例如：是描述现状、解释因果关系、还是探索深层体验？）`;
    }

    // All set
    this.subStep = 'ready';
    return `非常清晰！我们已经梳理了所有关键要素：\n\n- **对象**：${this.context.subjects}\n- **变量**：${this.context.variables.join('、')}\n- **情境**：${this.context.context}\n- **目的**：${this.context.purpose}\n\n我觉得我们已经准备好生成具体的研究方向了。如果您觉得可以了，请点击下方的“进入方向选择”按钮；如果还有补充，请继续告诉我。`;
  }

  private async handleDirection(text: string): Promise<{ text: string, data?: any }> {
    // Structured Feedback Handling
    if (text.includes('变量不合适')) {
        return { text: "收到。请问您希望如何调整变量？是增加、减少还是替换？您可以直接告诉我新的变量组合。" };
    }
    if (text.includes('方法太难')) {
        return { text: "明白。我们可以调整为更基础的方法，例如从简单的问卷调查开始，或者尝试访谈。您倾向于哪种？" };
    }
    if (text.includes('不感兴趣')) {
        return { text: "好的。那么我们换个角度。您更希望探索哪个方面的问题？" };
    }
    
    // Generate Directions
    const directions = await generateDirections(
        `研究对象：${this.context.subjects}，核心变量：${this.context.variables.join('、')}，情境：${this.context.context}，目的：${this.context.purpose}`, 
        this.context.paradigm
    );

    return {
        text: `基于我们刚才梳理的要素，我为您构思了以下三个方向。请看看哪个最符合您的预期？\n\n如果不满意，您可以告诉我具体的反馈（如“方法太难”或“变量不合适”），我会为您调整。`,
        data: { type: 'directions', payload: directions }
    };
  }

  private handleQuestion(text: string): string {
      // AI Quality Check
      const qualityIssues = [];
      
      // 1. Length Check
      if (text.length < 15) qualityIssues.push("问题表述过短，可能缺乏细节");
      
      // 2. Elements Check
      if (this.context.subjects && !text.includes(this.context.subjects)) {
          // Fuzzy check? For now strict.
          // qualityIssues.push(`未明确提及研究对象“${this.context.subjects}”`);
      }
      
      // 3. Question Word Check
      if (!text.includes('是否') && !text.includes('如何') && !text.includes('什么') && !text.includes('？')) {
          qualityIssues.push("似乎不是一个问句，请使用“是否”、“如何”等疑问词，并以问号结尾");
      }
      
      if (qualityIssues.length > 0) {
          return `我在您的研究问题中发现了一些可以改进的地方：\n${qualityIssues.map(i => `- ${i}`).join('\n')}\n\n建议您在右侧进行修改，修改后我可以再次为您检查。`;
      }
      
      return `这个研究问题表述非常清晰！\n\n它包含了核心要素，逻辑通顺。具有较好的可研究性。\n\n您可以继续完善，或者直接保存创建项目。`;
  }
}
