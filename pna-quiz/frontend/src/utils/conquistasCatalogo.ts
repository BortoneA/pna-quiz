export interface ConquistaDefinicao {
  codigo: string;
  titulo: string;
  descricao: string;
  categoria:
    | 'PRATICA'
    | 'DOMINIO'
    | 'ESPECIALIDADES'
    | 'CONSISTENCIA'
    | 'MODOS'
    | 'DESEMPENHO'
    | 'ELITE_PNA';
  icone: string;
  metaValor: number;
  xpRecompensa: number;
  metricKey:
    | 'totalRespostas'
    | 'totalAcertos'
    | 'sequenciaDias'
    | 'maiorSequencia'
    | 'questoesDominadas'
    | 'questoesConsolidadas'
    | 'errosSuperados'
    | 'revisoesEspacadas'
    | 'simuladosConcluidos'
    | 'quizRapidoRespostas'
    | 'streakAcertos'
    | 'nivelAtual'
    | 'xpTotal'
    | 'melhorTaxaQuiz'
    | `area:${string}`;
}

const PRATICA_MARCOS: Array<[number, string, string, string, number]> = [
  [1, 'FIRST_STEP', 'Primeiro Passo', 'Responder à primeira questão no PNA Quiz', 50],
  [5, 'PRATICA_5', 'Primeira Ronda', 'Responder 5 questões no banco PNA', 60],
  [10, 'TEN_QUESTIONS', 'Aquecimento Clínico', 'Responder 10 questões no total', 100],
  [15, 'PRATICA_15', 'Pulso Firme', 'Responder 15 questões no banco PNA', 120],
  [25, 'PRATICA_25', 'Turno da Manhã', 'Responder 25 questões no banco PNA', 150],
  [40, 'PRATICA_40', 'Plantão Ativo', 'Responder 40 questões no banco PNA', 180],
  [50, 'PRATICA_50', 'Meio Centurião', 'Responder 50 questões no banco PNA', 200],
  [75, 'PRATICA_75', 'Ritmo de Enfermaria', 'Responder 75 questões no banco PNA', 250],
  [100, 'CENTURION', 'Centurião PNA', 'Responder 100 questões no banco', 300],
  [150, 'PRATICA_150', 'Estudante Dedicado', 'Responder 150 questões no banco PNA', 350],
  [200, 'PRATICA_200', 'Duplo Centurião', 'Responder 200 questões no banco PNA', 450],
  [250, 'PRATICA_250', 'Quarto de Milhar', 'Responder 250 questões no banco PNA', 500],
  [300, 'PRATICA_300', 'Trezentos da PNA', 'Responder 300 questões no banco PNA', 600],
  [400, 'PRATICA_400', 'Maratonista Clínico', 'Responder 400 questões no banco PNA', 800],
  [500, 'MASTER_500', 'Master 500', 'Concluir 500 questões no aplicativo', 1000],
  [600, 'PRATICA_600', 'Veterano de Urgência', 'Responder 600 questões no banco PNA', 1100],
  [750, 'PRATICA_750', 'Três Quartos de Mil', 'Responder 750 questões no banco PNA', 1300],
  [900, 'PRATICA_900', 'Quase Milhar', 'Responder 900 questões no banco PNA', 1500],
  [1000, 'PRATICA_1000', 'Milhar Médico', 'Responder 1.000 questões no banco PNA', 2000],
  [1250, 'PRATICA_1250', 'Residente Sénior', 'Responder 1.250 questões no banco PNA', 2250],
  [1500, 'PRATICA_1500', 'Biblioteca Viva', 'Responder 1.500 questões no banco PNA', 2500],
  [1750, 'PRATICA_1750', 'Enciclopédia Clínica', 'Responder 1.750 questões no banco PNA', 2750],
  [2000, 'PRATICA_2000', 'Dois Milhares', 'Responder 2.000 questões no banco PNA', 3000],
  [2250, 'PRATICA_2250', 'Incansável da Medicina', 'Responder 2.250 questões no banco PNA', 3250],
  [2500, 'PRATICA_2500', 'Meio Caminho do Banco', 'Responder 2.500 questões no banco PNA', 3500],
  [2750, 'PRATICA_2750', 'Guardião das Diretrizes', 'Responder 2.750 questões no banco PNA', 3750],
  [3000, 'PRATICA_3000', 'Três Milhares', 'Responder 3.000 questões no banco PNA', 4000],
  [3250, 'PRATICA_3250', 'Alta Complexidade', 'Responder 3.250 questões no banco PNA', 4250],
  [3500, 'PRATICA_3500', 'Mestre da Semiologia', 'Responder 3.500 questões no banco PNA', 4500],
  [3750, 'PRATICA_3750', 'Excelência Hospitalar', 'Responder 3.750 questões no banco PNA', 4750],
  [4000, 'PRATICA_4000', 'Quatro Milhares', 'Responder 4.000 questões no banco PNA', 5000],
  [4500, 'PRATICA_4500', 'Reta Final do Banco', 'Responder 4.500 questões no banco PNA', 6000],
  [5000, 'PRATICA_5000', 'Cinco Milhares PNA', 'Responder 5.000 questões no banco PNA', 7500],
  [5073, 'PRATICA_5073', 'Conquistador Total', 'Completar todas as 5.073 questões do banco', 10000],
];

const DOMINIO_MARCOS: Array<[number, string, string, string, ConquistaDefinicao['metricKey'], number]> = [
  [1, 'DOM_1', 'Primeira Semente Dominada', 'Alcançar o nível Dominada em 1 questão', 'questoesDominadas', 80],
  [5, 'DOM_5', 'Memória de Longo Prazo', 'Dominar 5 questões no motor inteligente', 'questoesDominadas', 150],
  [10, 'DOM_10', 'Dez Pilares Sólidos', 'Dominar 10 questões no motor inteligente', 'questoesDominadas', 220],
  [20, 'DOM_20', 'Base Fixada', 'Dominar 20 questões no motor inteligente', 'questoesDominadas', 320],
  [30, 'DOM_30', 'Retenção Estável', 'Dominar 30 questões no motor inteligente', 'questoesDominadas', 400],
  [50, 'DOM_50', 'Cinquenta Blindadas', 'Dominar 50 questões no motor inteligente', 'questoesDominadas', 550],
  [75, 'DOM_75', 'Escudo Anti-Esquecimento', 'Dominar 75 questões no motor inteligente', 'questoesDominadas', 700],
  [100, 'DOM_100', 'Centena Dominada', 'Dominar 100 questões no motor inteligente', 'questoesDominadas', 900],
  [150, 'DOM_150', 'Memória Cirúrgica', 'Dominar 150 questões no motor inteligente', 'questoesDominadas', 1100],
  [200, 'DOM_200', 'Duzentas Inesquecíveis', 'Dominar 200 questões no motor inteligente', 'questoesDominadas', 1350],
  [300, 'DOM_300', 'Acervo Consolidado', 'Dominar 300 questões no motor inteligente', 'questoesDominadas', 1700],
  [400, 'DOM_400', 'Retenção de Ferro', 'Dominar 400 questões no motor inteligente', 'questoesDominadas', 2000],
  [500, 'DOM_500', 'Meio Milhar Dominado', 'Dominar 500 questões no motor inteligente', 'questoesDominadas', 2500],
  [750, 'DOM_750', 'Córtex Clínico', 'Dominar 750 questões no motor inteligente', 'questoesDominadas', 3200],
  [1000, 'DOM_1000', 'Milhar Dominado', 'Dominar 1.000 questões no motor inteligente', 'questoesDominadas', 4000],
  [1500, 'DOM_1500', 'Sabedoria Médica', 'Dominar 1.500 questões no motor inteligente', 'questoesDominadas', 5000],
  [2000, 'DOM_2000', 'Mente Inabalável', 'Dominar 2.000 questões no motor inteligente', 'questoesDominadas', 6500],
  [2500, 'DOM_2500', 'Metade do Banco Dominada', 'Dominar 2.500 questões no motor inteligente', 'questoesDominadas', 8000],
  [3000, 'DOM_3000', 'Três Mil Dominadas', 'Dominar 3.000 questões no motor inteligente', 'questoesDominadas', 9500],
  [4000, 'DOM_4000', 'Quase Perfeição', 'Dominar 4.000 questões no motor inteligente', 'questoesDominadas', 12000],
  [5073, 'DOM_5073', 'Domínio Absoluto da PNA', 'Dominar todas as 5.073 questões do banco', 'questoesDominadas', 20000],
  [10, 'CONS_Q_10', 'Consolidação Inicial', 'Consolidar 10 questões (65%+ de domínio)', 'questoesConsolidadas', 140],
  [25, 'CONS_Q_25', 'Sinapses Reforçadas', 'Consolidar 25 questões (65%+ de domínio)', 'questoesConsolidadas', 240],
  [50, 'CONS_Q_50', 'Terreno Seguro', 'Consolidar 50 questões (65%+ de domínio)', 'questoesConsolidadas', 380],
  [100, 'CONS_Q_100', 'Cem Consolidadas', 'Consolidar 100 questões (65%+ de domínio)', 'questoesConsolidadas', 600],
  [250, 'CONS_Q_250', 'Estrutura Sólida', 'Consolidar 250 questões (65%+ de domínio)', 'questoesConsolidadas', 1100],
  [500, 'CONS_Q_500', 'Base Imbatível', 'Consolidar 500 questões (65%+ de domínio)', 'questoesConsolidadas', 1800],
  [1000, 'CONS_Q_1000', 'Mil Consolidadas', 'Consolidar 1.000 questões (65%+ de domínio)', 'questoesConsolidadas', 3000],
  [1, 'ERR_SUP_1', 'Primeiro Erro Superado', 'Resgatar e acertar 1 questão do Caderno de Erros', 'errosSuperados', 100],
  [5, 'ERR_SUP_5', 'Fénix Clínica', 'Superar 5 questões anteriormente erradas', 'errosSuperados', 200],
  [10, 'ERR_SUP_10', 'Correção de Rota', 'Superar 10 questões anteriormente erradas', 'errosSuperados', 350],
  [25, 'ERR_SUP_25', 'Aprendizado Ativo', 'Superar 25 questões anteriormente erradas', 'errosSuperados', 600],
  [50, 'ERR_SUP_50', 'Sem Pontos Fracos', 'Superar 50 questões anteriormente erradas', 'errosSuperados', 1000],
  [100, 'ERR_SUP_100', 'Mestre da Superação', 'Superar 100 questões anteriormente erradas', 'errosSuperados', 1800],
  [200, 'ERR_SUP_200', 'Zero Lacunas', 'Superar 200 questões anteriormente erradas', 'errosSuperados', 3000],
];

const ESPECIALIDADES_LISTA: Array<[string, string, string]> = [
  ['Cardiologia', 'CARDIO', 'favorite'],
  ['Pneumologia', 'PNEUMO', 'pulmonology'],
  ['Gastrenterologia', 'GASTRO', 'gastroenterology'],
  ['Nefrologia', 'NEFRO', 'nephrology'],
  ['Endocrinologia', 'ENDOCRINO', 'endocrine'],
  ['Hematologia', 'HEMATO', 'hematology'],
  ['Reumatologia', 'REUMATO', 'rheumatology'],
  ['Doenças Infecciosas', 'INFEC', 'coronavirus'],
  ['Neurologia', 'NEURO', 'neurology'],
  ['Dermatologia', 'DERMATO', 'dermatology'],
  ['Psiquiatria', 'PSIQ', 'psychology'],
  ['Pediatria', 'PED', 'pediatrics'],
  ['Ginecologia e Obstetrícia', 'GO', 'pregnant_woman'],
  ['Cirurgia Geral', 'CIRURGIA', 'surgical'],
  ['Ortopedia e Traumatologia', 'ORTO', 'orthopedics'],
  ['Otorrinolaringologia e Oftalmologia', 'ORL_OFT', 'visibility'],
  ['Medicina Geral e Familiar / Saúde Pública', 'MGF_SP', 'family_restroom'],
];

const CONSISTENCIA_MARCOS: Array<[number, string, string, string, ConquistaDefinicao['metricKey'], number]> = [
  [2, 'CONS_2', 'Segundo Dia Firme', 'Manter sequência de 2 dias seguidos', 'sequenciaDias', 80],
  [3, 'CONSISTENCY_3', 'Foco Inicial', 'Estudar por 3 dias seguidos', 'sequenciaDias', 150],
  [5, 'CONS_5', 'Semana Útil Completa', 'Estudar por 5 dias consecutivos', 'sequenciaDias', 250],
  [7, 'CONSISTENCY_7', 'Hábito Clínico', 'Estudar por 7 dias consecutivos', 'sequenciaDias', 400],
  [10, 'CONS_10', 'Década de Foco', 'Estudar por 10 dias consecutivos', 'sequenciaDias', 500],
  [14, 'CONS_14', 'Quinzena Impecável', 'Estudar por 14 dias consecutivos', 'sequenciaDias', 750],
  [21, 'CONS_21', 'Hábito Consolidado', 'Estudar por 21 dias consecutivos', 'sequenciaDias', 1000],
  [30, 'CONS_30', 'Mês de Ouro', 'Estudar por 30 dias consecutivos', 'sequenciaDias', 1500],
  [45, 'CONS_45', 'Disciplina Espartana', 'Estudar por 45 dias consecutivos', 'sequenciaDias', 2000],
  [60, 'CONS_60', 'Dois Meses Invictos', 'Estudar por 60 dias consecutivos', 'sequenciaDias', 2800],
  [90, 'CONS_90', 'Trimestre de Elite', 'Estudar por 90 dias consecutivos', 'sequenciaDias', 4000],
  [120, 'CONS_120', 'Quadrimestre Clínico', 'Estudar por 120 dias consecutivos', 'sequenciaDias', 5500],
  [180, 'CONS_180', 'Semestre Ininterrupto', 'Estudar por 180 dias consecutivos', 'sequenciaDias', 8000],
  [365, 'CONS_365', 'Ano Completo na PNA', 'Manter sequência histórica de 365 dias', 'maiorSequencia', 15000],
  [4, 'MAX_SEQ_4', 'Retorno Constante', 'Alcançar recorde de 4 dias seguidos', 'maiorSequencia', 120],
  [15, 'MAX_SEQ_15', 'Meio Mês de Recorde', 'Alcançar recorde de 15 dias seguidos', 'maiorSequencia', 650],
  [25, 'MAX_SEQ_25', 'Rumo ao Mês', 'Alcançar recorde de 25 dias seguidos', 'maiorSequencia', 1200],
  [50, 'MAX_SEQ_50', 'Cinquenta Dias de Glória', 'Alcançar recorde de 50 dias seguidos', 'maiorSequencia', 2400],
  [75, 'MAX_SEQ_75', 'Setenta e Cinco Dias', 'Alcançar recorde de 75 dias seguidos', 'maiorSequencia', 3500],
  [100, 'MAX_SEQ_100', 'Centenário de Constância', 'Alcançar recorde de 100 dias seguidos', 'maiorSequencia', 5000],
  [150, 'MAX_SEQ_150', 'Lenda da Regularidade', 'Alcançar recorde de 150 dias seguidos', 'maiorSequencia', 7000],
  [200, 'MAX_SEQ_200', 'Duzentos Dias Seguidos', 'Alcançar recorde de 200 dias seguidos', 'maiorSequencia', 9000],
  [250, 'MAX_SEQ_250', 'Inquebrável', 'Alcançar recorde de 250 dias seguidos', 'maiorSequencia', 11000],
  [300, 'MAX_SEQ_300', 'Trezentos Dias de Foco', 'Alcançar recorde de 300 dias seguidos', 'maiorSequencia', 13000],
];

const MODOS_MARCOS: Array<[number, string, string, string, ConquistaDefinicao['metricKey'], string, number]> = [
  [10, 'MODO_RAP_10', 'Arranque Rápido', 'Responder 10 questões no Quiz Rápido', 'quizRapidoRespostas', 'bolt', 100],
  [20, 'SUPER_RAPIDO_PRO', 'Relâmpago Super Rápido', 'Responder 20 questões no Modo Super Rápido', 'quizRapidoRespostas', 'flash_on', 250],
  [50, 'MODO_RAP_50', 'Velocidade Clínica', 'Responder 50 questões no Quiz Rápido', 'quizRapidoRespostas', 'speed', 350],
  [100, 'MODO_RAP_100', 'Centena Relâmpago', 'Responder 100 questões no Quiz Rápido', 'quizRapidoRespostas', 'electric_bolt', 550],
  [250, 'MODO_RAP_250', 'Motor de Reflexos', 'Responder 250 questões no Quiz Rápido', 'quizRapidoRespostas', 'rocket_launch', 900],
  [500, 'MODO_RAP_500', 'Trovão da PNA', 'Responder 500 questões no Quiz Rápido', 'quizRapidoRespostas', 'offline_bolt', 1500],
  [1000, 'MODO_RAP_1000', 'Milhar em Modo Rápido', 'Responder 1.000 questões no Quiz Rápido', 'quizRapidoRespostas', 'flash_auto', 2500],
  [2000, 'MODO_RAP_2000', 'Velocista Supremo', 'Responder 2.000 questões no Quiz Rápido', 'quizRapidoRespostas', 'shutter_speed', 4000],
  [1, 'SIMULADO_PRO', 'Pronto para a Prova', 'Finalizar um simulado completo', 'simuladosConcluidos', 'assignment_turned_in', 500],
  [2, 'MODO_SIM_2', 'Dupla Simulação', 'Concluir 2 simulados oficiais', 'simuladosConcluidos', 'fact_check', 700],
  [3, 'MODO_SIM_3', 'Tríplice Coroa Simulada', 'Concluir 3 simulados oficiais', 'simuladosConcluidos', 'quiz', 900],
  [5, 'MODO_SIM_5', 'Veterano de Exames', 'Concluir 5 simulados oficiais', 'simuladosConcluidos', 'history_edu', 1300],
  [10, 'MODO_SIM_10', 'Dez Simulados Concluídos', 'Concluir 10 simulados oficiais', 'simuladosConcluidos', 'grading', 2200],
  [15, 'MODO_SIM_15', 'Resistência de Prova', 'Concluir 15 simulados oficiais', 'simuladosConcluidos', 'timer', 3000],
  [25, 'MODO_SIM_25', 'Mestre dos Simulados', 'Concluir 25 simulados oficiais', 'simuladosConcluidos', 'military_tech', 4500],
  [50, 'MODO_SIM_50', 'Cinquenta Provas Simuladas', 'Concluir 50 simulados oficiais', 'simuladosConcluidos', 'workspace_premium', 8000],
  [5, 'MODO_REV_5', 'Primeiras Revisões', 'Realizar 5 revisões no sistema espaçado', 'revisoesEspacadas', 'autorenew', 120],
  [25, 'MODO_REV_25', 'Ciclo de Repetição', 'Realizar 25 revisões espaçadas', 'revisoesEspacadas', 'sync', 300],
  [50, 'MODO_REV_50', 'Curva Sob Controlo', 'Realizar 50 revisões espaçadas', 'revisoesEspacadas', 'published_with_changes', 500],
  [100, 'MODO_REV_100', 'Cem Revisões Inteligentes', 'Realizar 100 revisões espaçadas', 'revisoesEspacadas', 'update', 850],
  [250, 'MODO_REV_250', 'Algoritmo Afinado', 'Realizar 250 revisões espaçadas', 'revisoesEspacadas', 'memory', 1500],
  [500, 'MODO_REV_500', 'Guardião da Retenção', 'Realizar 500 revisões espaçadas', 'revisoesEspacadas', 'neurology', 2500],
];

const DESEMPENHO_MARCOS: Array<[number, string, string, string, ConquistaDefinicao['metricKey'], string, number]> = [
  [80, 'ACCURACY_80', 'Olho Clínico', 'Alcançar 80% ou mais de acerto em um quiz de 10+ questões', 'melhorTaxaQuiz', 'center_focus_strong', 350],
  [100, 'PERFECT_SCORE', 'Gabaritador Implacável', 'Concluir um quiz com 100% de acerto', 'melhorTaxaQuiz', 'verified', 600],
  [10, 'ACERTO_10', 'Dez Diagnósticos Certos', 'Somar 10 acertos no banco', 'totalAcertos', 'check_circle', 100],
  [25, 'ACERTO_25', 'Vinte e Cinco Acertos', 'Somar 25 acertos no banco', 'totalAcertos', 'task_alt', 180],
  [50, 'ACERTO_50', 'Cinquenta Acertos', 'Somar 50 acertos no banco', 'totalAcertos', 'thumb_up', 260],
  [100, 'ACERTO_100', 'Cem Diagnósticos Certos', 'Somar 100 acertos no banco', 'totalAcertos', 'verified_user', 420],
  [250, 'ACERTO_250', 'Precisão Crescente', 'Somar 250 acertos no banco', 'totalAcertos', 'analytics', 750],
  [500, 'ACERTO_500', 'Quinhentos Acertos', 'Somar 500 acertos no banco', 'totalAcertos', 'insights', 1200],
  [750, 'ACERTO_750', 'Setecentos e Cinquenta Acertos', 'Somar 750 acertos no banco', 'totalAcertos', 'trending_up', 1600],
  [1000, 'ACERTO_1000', 'Mil Diagnósticos Precisos', 'Somar 1.000 acertos no banco', 'totalAcertos', 'stars', 2200],
  [1500, 'ACERTO_1500', 'Clínico de Referência', 'Somar 1.500 acertos no banco', 'totalAcertos', 'award_star', 3000],
  [2000, 'ACERTO_2000', 'Dois Mil Acertos', 'Somar 2.000 acertos no banco', 'totalAcertos', 'diamond', 3800],
  [3000, 'ACERTO_3000', 'Três Mil Acertos', 'Somar 3.000 acertos no banco', 'totalAcertos', 'crown', 5200],
  [4000, 'ACERTO_4000', 'Quatro Mil Acertos', 'Somar 4.000 acertos no banco', 'totalAcertos', 'emoji_events', 7000],
  [3, 'STREAK_3', 'Trinca Clínica', 'Acertar 3 questões seguidas sem errar', 'streakAcertos', 'looks_3', 80],
  [5, 'STREAK_5', 'Mão Cheia', 'Acertar 5 questões seguidas sem errar', 'streakAcertos', 'looks_5', 140],
  [7, 'STREAK_7', 'Sete Seguidas', 'Acertar 7 questões seguidas sem errar', 'streakAcertos', 'filter_7', 200],
  [10, 'STREAK_10', 'Dez em Série', 'Acertar 10 questões seguidas sem errar', 'streakAcertos', 'bolt', 320],
  [15, 'STREAK_15', 'Série Cirúrgica', 'Acertar 15 questões seguidas sem errar', 'streakAcertos', 'local_fire_department', 480],
  [20, 'STREAK_20', 'Vinte Impecáveis', 'Acertar 20 questões seguidas sem errar', 'streakAcertos', 'whatshot', 700],
  [25, 'STREAK_25', 'Quarto de Século em Série', 'Acertar 25 questões seguidas sem errar', 'streakAcertos', 'auto_awesome', 950],
  [30, 'STREAK_30', 'Trinta Sem Falhar', 'Acertar 30 questões seguidas sem errar', 'streakAcertos', 'grade', 1250],
  [50, 'STREAK_50', 'Cinquenta em Série', 'Acertar 50 questões seguidas sem errar', 'streakAcertos', 'military_tech', 2000],
  [75, 'STREAK_75', 'Setenta e Cinco Invictas', 'Acertar 75 questões seguidas sem errar', 'streakAcertos', 'workspace_premium', 3200],
  [100, 'STREAK_100', 'Série Lendária 100', 'Acertar 100 questões seguidas sem errar', 'streakAcertos', 'trophy', 5000],
  [90, 'PRECISAO_90', 'Rigor de 90%', 'Atingir 90% de precisão em um simulado/quiz', 'melhorTaxaQuiz', 'target', 480],
];

const ELITE_MARCOS: Array<[number, string, string, string, ConquistaDefinicao['metricKey'], string, number]> = [
  [2, 'LVL_2', 'Nível 2 Alcançado', 'Evoluir para o Nível Clínico 2', 'nivelAtual', 'stairs', 60],
  [5, 'LVL_5', 'Nível 5 Alcançado', 'Evoluir para o Nível Clínico 5', 'nivelAtual', 'trending_up', 150],
  [10, 'LVL_10', 'Decano Nível 10', 'Evoluir para o Nível Clínico 10', 'nivelAtual', 'school', 350],
  [15, 'LVL_15', 'Nível 15 Alcançado', 'Evoluir para o Nível Clínico 15', 'nivelAtual', 'clinical_notes', 600],
  [20, 'LVL_20', 'Especialista Nível 20', 'Evoluir para o Nível Clínico 20', 'nivelAtual', 'stethoscope', 900],
  [25, 'LVL_25', 'Nível 25 Alcançado', 'Evoluir para o Nível Clínico 25', 'nivelAtual', 'medical_information', 1200],
  [30, 'LVL_30', 'Consultor Nível 30', 'Evoluir para o Nível Clínico 30', 'nivelAtual', 'health_and_safety', 1600],
  [40, 'LVL_40', 'Diretor Clínico 40', 'Evoluir para o Nível Clínico 40', 'nivelAtual', 'shield_with_heart', 2400],
  [50, 'LVL_50', 'Meio Século de Nível', 'Evoluir para o Nível Clínico 50', 'nivelAtual', 'workspace_premium', 3500],
  [75, 'LVL_75', 'Autoridade PNA 75', 'Evoluir para o Nível Clínico 75', 'nivelAtual', 'military_tech', 6000],
  [100, 'LVL_100', 'Nível Máximo 100', 'Atingir o auge no Nível Clínico 100', 'nivelAtual', 'emoji_events', 12000],
  [1000, 'XP_1000', 'Primeiro Milhar de XP', 'Acumular 1.000 XP de estudo', 'xpTotal', 'stars', 150],
  [5000, 'XP_5000', 'Cinco Mil XP', 'Acumular 5.000 XP de estudo', 'xpTotal', 'bolt', 400],
  [10000, 'XP_10000', 'Dez Mil XP', 'Acumular 10.000 XP de estudo', 'xpTotal', 'auto_awesome', 800],
  [25000, 'XP_25000', 'Vinte e Cinco Mil XP', 'Acumular 25.000 XP de estudo', 'xpTotal', 'diamond', 1500],
  [50000, 'XP_50000', 'Cinquenta Mil XP', 'Acumular 50.000 XP de estudo', 'xpTotal', 'crown', 2800],
  [100000, 'XP_100000', 'Cem Mil XP', 'Acumular 100.000 XP de estudo', 'xpTotal', 'trophy', 5000],
  [250000, 'XP_250000', 'Lenda Suprema PNA', 'Acumular 250.000 XP de estudo', 'xpTotal', 'verified', 10000],
];

function buildCatalog(): ConquistaDefinicao[] {
  const list: ConquistaDefinicao[] = [];

  for (const [meta, codigo, titulo, descricao, xp] of PRATICA_MARCOS) {
    list.push({
      codigo,
      titulo,
      descricao,
      categoria: 'PRATICA',
      icone: meta >= 1000 ? 'workspace_premium' : meta >= 100 ? 'military_tech' : meta >= 10 ? 'bolt' : 'school',
      metaValor: meta,
      xpRecompensa: xp,
      metricKey: 'totalRespostas',
    });
  }

  for (const [meta, codigo, titulo, descricao, metricKey, xp] of DOMINIO_MARCOS) {
    list.push({
      codigo,
      titulo,
      descricao,
      categoria: 'DOMINIO',
      icone:
        metricKey === 'errosSuperados'
          ? 'healing'
          : metricKey === 'questoesConsolidadas'
          ? 'shield'
          : 'psychology',
      metaValor: meta,
      xpRecompensa: xp,
      metricKey,
    });
  }

  for (const [nome, slug, icone] of ESPECIALIDADES_LISTA) {
    list.push(
      {
        codigo: `ESP_${slug}_10`,
        titulo: `Interno em ${nome}`,
        descricao: `Responder 10 questões de ${nome}`,
        categoria: 'ESPECIALIDADES',
        icone,
        metaValor: 10,
        xpRecompensa: 120,
        metricKey: `area:${nome}`,
      },
      {
        codigo: `ESP_${slug}_50`,
        titulo: `Residente em ${nome}`,
        descricao: `Responder 50 questões de ${nome}`,
        categoria: 'ESPECIALIDADES',
        icone,
        metaValor: 50,
        xpRecompensa: 380,
        metricKey: `area:${nome}`,
      },
      {
        codigo: `ESP_${slug}_150`,
        titulo: `Chefe de Serviço: ${nome}`,
        descricao: `Responder 150 questões de ${nome}`,
        categoria: 'ESPECIALIDADES',
        icone,
        metaValor: 150,
        xpRecompensa: 950,
        metricKey: `area:${nome}`,
      }
    );
  }

  for (const [meta, codigo, titulo, descricao, metricKey, xp] of CONSISTENCIA_MARCOS) {
    list.push({
      codigo,
      titulo,
      descricao,
      categoria: 'CONSISTENCIA',
      icone: meta >= 30 ? 'calendar_month' : 'local_fire_department',
      metaValor: meta,
      xpRecompensa: xp,
      metricKey,
    });
  }

  for (const [meta, codigo, titulo, descricao, metricKey, icone, xp] of MODOS_MARCOS) {
    list.push({
      codigo,
      titulo,
      descricao,
      categoria: 'MODOS',
      icone,
      metaValor: meta,
      xpRecompensa: xp,
      metricKey,
    });
  }

  for (const [meta, codigo, titulo, descricao, metricKey, icone, xp] of DESEMPENHO_MARCOS) {
    list.push({
      codigo,
      titulo,
      descricao,
      categoria: 'DESEMPENHO',
      icone,
      metaValor: meta,
      xpRecompensa: xp,
      metricKey,
    });
  }

  for (const [meta, codigo, titulo, descricao, metricKey, icone, xp] of ELITE_MARCOS) {
    list.push({
      codigo,
      titulo,
      descricao,
      categoria: 'ELITE_PNA',
      icone,
      metaValor: meta,
      xpRecompensa: xp,
      metricKey,
    });
  }

  return list;
}

export const CATALOGO_CONQUISTAS: ConquistaDefinicao[] = buildCatalog();
