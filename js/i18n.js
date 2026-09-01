const translations = {
  en: {
    nav_about: 'About', nav_skills: 'Skills', nav_projects: 'Projects', nav_contact: 'Contact',
    hero_tag: '<ai-ml-engineer/>', hero_name: 'Ari Vítor Lazzarotto',
    hero_role: 'Helping to make <span class="cyan">sci-fi</span> <span class="magenta">real</span>',
    hero_status: 'System online — Open to work', hero_projects: 'View Projects',
    hero_resume: 'Resume', hero_contact: 'Contact',
    about_title: '// ABOUT', about_p1: 'AI/ML Engineer with hands-on experience building <span class="cyan">production-grade LLM applications</span> and CI/CD-integrated ML pipelines. Skilled in prompt engineering, security hardening for AI agents, and MLOps.',
    about_p2: 'M.Sc. in Computer Science at UFPel. Currently building local-first AI agents and researching multimodal vision-language models.',
    skills_title: '// SKILLS', projects_title: '// PROJECTS',
    filter_all: 'All', education_title: '// EDUCATION',
    contact_title: '// CONTACT', contact_text: 'Want to collaborate, discuss AI, or just say hello?',
    contact_send: 'Send Transmission',
    project_openjarvis: 'Local-first personal AI agent framework. On-device agents with security guardrails, capability-based RBAC, and PII redaction. Stanford-affiliated open source.',
    project_multimodal: 'M.Sc. thesis: detects 7 programming behaviors from screen recordings using Vision-Language Models (Qwen2.5-VL). Evaluation with Cohen\'s kappa and F1.',
    project_cuda: 'Pathfinder benchmark in CUDA via Gpotion DSL (Elixir syntax). GPU-accelerated parallel computation.',
    project_hypsim: '16-bit CPU simulator with 3-pass assembler, macro processor, multi-file linker, and loader. Rust rewrite of SSCH. 68 tests.',
  },
  pt: {
    nav_about: 'Sobre', nav_skills: 'Skills', nav_projects: 'Projetos', nav_contact: 'Contato',
    hero_tag: '<engenheiro-ai-ml/>', hero_name: 'Ari Vítor Lazzarotto',
    hero_role: 'Ajudando a tornar a <span class="cyan">ficção científica</span> <span class="magenta">realidade</span>',
    hero_status: 'Sistema online — Aberto a oportunidades', hero_projects: 'Ver Projetos',
    hero_resume: 'Currículo', hero_contact: 'Contato',
    about_title: '// SOBRE', about_p1: 'Engenheiro de AI/ML com experiência em <span class="cyan">aplicações LLM em produção</span> e pipelines ML com CI/CD. Especialista em prompt engineering, segurança de agentes AI e MLOps.',
    about_p2: 'M.Sc. em Ciência da Computação na UFPel. Atualmente construindo agentes AI locais e pesquisando modelos vision-language multimodais.',
    skills_title: '// SKILLS', projects_title: '// PROJETOS',
    filter_all: 'Todos', education_title: '// FORMAÇÃO',
    contact_title: '// CONTATO', contact_text: 'Quer colaborar, discutir AI, ou apenas dizer olá?',
    contact_send: 'Enviar Transmissão',
    project_openjarvis: 'Framework de agentes AI pessoal local-first. Agentes on-device com guardrails de segurança, RBAC baseado em capacidades e redação de PII. Open source afiliado ao Stanford.',
    project_multimodal: 'Dissertação de M.Sc.: detecta 7 comportamentos de programação em gravações de tela usando Vision-Language Models (Qwen2.5-VL). Avaliação com Cohen\'s kappa e F1.',
    project_cuda: 'Benchmark Pathfinder em CUDA via Gpotion DSL (sintaxe Elixir). Computação paralela acelerada por GPU.',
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
  document.getElementById('lang-toggle').textContent = lang === 'en' ? 'PT' : 'EN';
}

export function initI18n() {
  document.getElementById('lang-toggle').addEventListener('click', () => {
    setLang(currentLang === 'en' ? 'pt' : 'en');
  });
  setLang(currentLang);
}
