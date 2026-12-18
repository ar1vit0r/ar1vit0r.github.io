const translations = {
  en: {
    nav_about: 'About', nav_skills: 'Skills', nav_projects: 'Projects', nav_contact: 'Contact',
    hero_tag: '<ai-ml-engineer/>', hero_name: 'Ari Vítor Lazzarotto',
    hero_role: 'Building local-first LLM agents and multimodal vision systems',
    hero_status: 'System online — Open to work', hero_projects: 'View Projects',
    hero_resume: 'Resume', hero_contact: 'Contact',
    about_title: 'About', about_p1: 'AI/ML Engineer with hands-on experience building <span class="cyan">production-grade LLM applications</span> and CI/CD-integrated ML pipelines. Skilled in prompt engineering, security hardening for AI agents, and MLOps.',
    about_p2: 'M.Sc. in Computer Science at UFPel. Currently building local-first AI agents and researching multimodal vision-language models.',
    stat_years: 'Years Coding', stat_projects: 'Projects',
    skills_title: 'Skills', projects_title: 'Projects',
    filter_all: 'All', education_title: 'Education', experience_title: 'Experience',
    contact_title: 'Contact', contact_text: 'Want to collaborate, discuss AI, or just say hello?',
    contact_send: 'Send Transmission',
    form_name: 'Name', form_email: 'Email', form_message: 'Message',
    form_success: 'Transmission sent successfully!', form_error: 'Transmission failed. Try again.',
    footer_text: 'Designed & built by <span class="cyan">ar1vit0r</span> — 2026',
    exp_paipe: 'Built and deployed AI solutions for commercial clients in production. LLM agents with LangGraph (tool calling, structured output), FastAPI backends, multi-agent automation workflows in n8n, and evaluation frameworks with golden datasets and regression tests.',
    exp_ufpel: 'ML pipelines for behavior classification with deep learning (PyTorch). Evaluation frameworks with statistical validation (Cohen\'s kappa, macro F1) and a versioned prompt library across model configurations.',
    project_openjarvis: 'Local-first personal AI agent framework. On-device agents with security guardrails, capability-based RBAC, and PII redaction. Stanford-affiliated open source.',
    project_multimodal: 'M.Sc. thesis: detects 7 programming behaviors from screen recordings using Vision-Language Models (Qwen2.5-VL). Evaluation with Cohen\'s kappa and F1.',
    project_hypsim: '16-bit CPU simulator with 3-pass assembler, macro processor, multi-file linker, and loader. Rust rewrite of SSCH. 68 tests.',
  },
  pt: {
    nav_about: 'Sobre', nav_skills: 'Skills', nav_projects: 'Projetos', nav_contact: 'Contato',
    hero_tag: '<engenheiro-ai-ml/>', hero_name: 'Ari Vítor Lazzarotto',
    hero_role: 'Construindo agentes LLM locais e sistemas de visão multimodal',
    hero_status: 'Sistema online — Aberto a oportunidades', hero_projects: 'Ver Projetos',
    hero_resume: 'Currículo', hero_contact: 'Contato',
    about_title: 'Sobre', about_p1: 'Engenheiro de AI/ML com experiência em <span class="cyan">aplicações LLM em produção</span> e pipelines ML com CI/CD. Especialista em prompt engineering, segurança de agentes AI e MLOps.',
    about_p2: 'M.Sc. em Ciência da Computação na UFPel. Atualmente construindo agentes AI locais e pesquisando modelos vision-language multimodais.',
    stat_years: 'Anos Programando', stat_projects: 'Projetos',
    skills_title: 'Skills', projects_title: 'Projetos',
    filter_all: 'Todos', education_title: 'Formação', experience_title: 'Experiência',
    contact_title: 'Contato', contact_text: 'Quer colaborar, discutir AI, ou apenas dizer olá?',
    contact_send: 'Enviar Transmissão',
    form_name: 'Nome', form_email: 'E-mail', form_message: 'Mensagem',
    form_success: 'Transmissão enviada com sucesso!', form_error: 'Falha na transmissão. Tente novamente.',
    footer_text: 'Projetado e construído por <span class="cyan">ar1vit0r</span> — 2026',
    exp_paipe: 'Construí e coloquei em produção soluções de AI para clientes comerciais. Agentes LLM com LangGraph (tool calling, saída estruturada), backends FastAPI, workflows de automação multi-agente no n8n e frameworks de avaliação com golden datasets e testes de regressão.',
    exp_ufpel: 'Pipelines de ML para classificação de comportamento com deep learning (PyTorch). Frameworks de avaliação com validação estatística (Cohen\'s kappa, macro F1) e uma biblioteca de prompts versionada entre configurações de modelo.',
    project_openjarvis: 'Framework de agentes AI pessoal local-first. Agentes on-device com guardrails de segurança, RBAC baseado em capacidades e redação de PII. Open source afiliado ao Stanford.',
    project_multimodal: 'Dissertação de M.Sc.: detecta 7 comportamentos de programação em gravações de tela usando Vision-Language Models (Qwen2.5-VL). Avaliação com Cohen\'s kappa e F1.',
    project_hypsim: 'Simulador de CPU 16-bit com montador de 3 passagens, processador de macros, linker multi-arquivo e loader. Reescrita em Rust do SSCH. 68 testes.',
  }
};

let currentLang = localStorage.getItem('lang') || 'en';

function setLang(lang) {
  currentLang = lang;
  localStorage.setItem('lang', lang);
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (translations[lang][key]) {
      el.innerHTML = translations[lang][key];
    }
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    el.placeholder = translations[lang][el.dataset.i18nPlaceholder];
    el.setAttribute('aria-label', el.placeholder);
  });
  document.documentElement.lang = lang;
  document.getElementById('lang-toggle').textContent = lang === 'en' ? 'PT' : 'EN';
}

export function initI18n() {
  document.getElementById('lang-toggle').addEventListener('click', () => {
    setLang(currentLang === 'en' ? 'pt' : 'en');
  });
  setLang(currentLang);
}
