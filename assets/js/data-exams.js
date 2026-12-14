/**
 * TKST Alunos - Gerador Oficial de Provas Escritas e Gabaritos em PDF/Impressão (2026)
 * Suporte completo: 6º Kyu (Amarela) até 3º Dan (Sandan)
 * - Título no formato: "Avaliação teórica \n Faixa XXXX (XKyu) para Faixa XXXX (XKyu)"
 * - Sem questões de contagem de números em japonês
 * - Seleção aleatória de 10 questões por exame
 * - Alternativas uma embaixo da outra (1 por linha)
 * - Ilustrações com respostas à frente (lado a lado)
 * - Segunda folha automática com o Gabarito Oficial do Sensei
 * - Sem Cartão-Resposta e Sem Assinaturas
 */

window.TKST_OFFICIAL_EXAMS = {
  6: {
    kyu: 6,
    targetBelt: "Faixa Amarela (6º Kyu)",
    fromBelt: "Faixa Branca",
    toBelt: "Faixa Amarela",
    fromBeltWithKyu: "Faixa Branca (7º Kyu)",
    toBeltWithKyu: "Faixa Amarela (6º Kyu)",
    title: "Avaliação teórica",
    color: "#F5BE00",
    headerColor: "#D97706",
    kataName: "Heian Shodan",
    questions: [
      {
        num: 1,
        title: "Qual o Kata que você deve aprender na sua Faixa?",
        type: "lines",
        linesCount: 1,
        expectedAnswer: "Heian Shodan (Paz e Tranquilidade Nível 1)."
      },
      {
        num: 2,
        title: "Qual o nome em japonês das 3 alturas (Alto, Médio e Baixo)?",
        type: "lines",
        linesCount: 1,
        expectedAnswer: "Jodan (Alto), Chudan (Médio) e Gedan (Baixo)."
      },
      {
        num: 3,
        title: "Descreva o Golpe e a Base da imagem ao lado:",
        type: "image_fields",
        image: "assets/images/exames/branca_img1.png",
        fallbackImage: "assets/images/tecnicas/oi-tsuki.svg",
        fields: [
          { label: "Ataque:", expected: "Oi Tsuki Chudan (Soco direto)" },
          { label: "Base:", expected: "Zenkutsu Dachi (Base frontal)" }
        ]
      },
      {
        num: 4,
        title: "Qual o nome do Chute da imagem ao lado?",
        type: "image_lines",
        image: "assets/images/exames/branca_img2.png",
        fallbackImage: "assets/images/tecnicas/mae-geri.svg",
        linesCount: 1,
        expectedAnswer: "Mae Geri Chudan / Mae Geri Kekomi (Chute frontal)."
      },
      {
        num: 5,
        title: "Qual o nome da Defesa da imagem ao lado?",
        type: "image_lines",
        image: "assets/images/exames/branca_img3.png",
        fallbackImage: "assets/images/tecnicas/jodan-age-uke.svg",
        linesCount: 1,
        expectedAnswer: "Jodan Age Uke (Defesa alta) ou Gedan Barai."
      },
      {
        num: 6,
        title: "Cite 1 Dojô Kun:",
        type: "lines",
        linesCount: 1,
        expectedAnswer: "Hitotsu! Jinkaku kansei ni tsutomuru koto! (Esforçar-se para a formação do caráter)."
      },
      {
        num: 7,
        title: "Qual o nome do 8º movimento do Kata Heian Shodan?",
        type: "lines",
        linesCount: 1,
        expectedAnswer: "Jodan Age Uke com KIAI! (3º avanço de defesa alta)."
      },
      {
        num: 8,
        title: "O que significa a palavra KARATÊ-DO?",
        type: "lines",
        linesCount: 1,
        expectedAnswer: "Kara = Vazio / Te = Mão / Dō = Caminho ('Caminho das Mãos Vazias')."
      },
      {
        num: 9,
        title: "O que você mais gosta no Karatê?",
        type: "essay",
        linesCount: 2,
        expectedAnswer: "Resposta reflexiva do aluno avaliando dedicação, respeito e motivação com a arte marcial."
      }
    ]
  },

  5: {
    kyu: 5,
    targetBelt: "Faixa Vermelha (5º Kyu)",
    fromBelt: "Faixa Amarela",
    toBelt: "Faixa Vermelha",
    fromBeltWithKyu: "Faixa Amarela (6º Kyu)",
    toBeltWithKyu: "Faixa Vermelha (5º Kyu)",
    title: "Avaliação teórica",
    color: "#E63946",
    headerColor: "#DC2626",
    kataName: "Heian Nidan",
    questions: [
      {
        num: 1,
        title: "Qual o Kata que você deve aprender na sua Faixa?",
        type: "lines",
        linesCount: 1,
        expectedAnswer: "Heian Nidan (Paz e Tranquilidade Nível 2)."
      },
      {
        num: 2,
        title: "Qual o nome em japonês do lado esquerdo e direito?",
        type: "lines",
        linesCount: 1,
        expectedAnswer: "Hidari (Esquerdo) e Migi (Direito)."
      },
      {
        num: 3,
        title: "Descreva a Técnica e a Base da imagem ao lado:",
        type: "image_fields",
        image: "assets/images/exames/amarela_img1.png",
        fallbackImage: "assets/images/tecnicas/kokutsu-dachi.svg",
        fields: [
          { label: "Defesa:", expected: "Shuto Uke Chudan (Faca da mão)" },
          { label: "Base:", expected: "Kokutsu Dachi (70% peso atrás)" }
        ]
      },
      {
        num: 4,
        title: "Qual o nome do Chute da imagem ao lado?",
        type: "image_lines",
        image: "assets/images/exames/amarela_img2.png",
        fallbackImage: "assets/images/tecnicas/mawashi-geri.svg",
        linesCount: 1,
        expectedAnswer: "Mawashi Geri Chudan/Jodan (Chute circular)."
      },
      {
        num: 5,
        title: "Qual o nome da Defesa da imagem ao lado?",
        type: "image_lines",
        image: "assets/images/exames/amarela_img3.png",
        fallbackImage: "assets/images/tecnicas/zenkutsu-dachi.svg",
        linesCount: 1,
        expectedAnswer: "Soto Uke Chudan (De fora para dentro) ou Uchi Uke."
      },
      {
        num: 6,
        title: "Cite 2 Dojô Kun:",
        type: "lines",
        linesCount: 2,
        expectedAnswer: "1) Formação do caráter\n2) Fidelidade para com o verdadeiro caminho da razão."
      },
      {
        num: 7,
        title: "Qual o nome do 4º movimento do Heian Nidan?",
        type: "lines",
        linesCount: 1,
        expectedAnswer: "Uraken Uchi (Costas do punho) / Tetsui Uchi com giro."
      },
      {
        num: 8,
        title: "Qual a diferença entre um ataque Jodan e Chudan?",
        type: "lines",
        linesCount: 1,
        expectedAnswer: "Jodan é ataque no nível alto (rosto/cabeça); Chudan é ataque no nível médio (peito/tronco)."
      },
      {
        num: 9,
        title: "Por que você começou a fazer Karatê?",
        type: "essay",
        linesCount: 2,
        expectedAnswer: "Resposta reflexiva do aluno avaliando seus objetivos e disciplina."
      }
    ]
  },

  4: {
    kyu: 4,
    targetBelt: "Faixa Laranja (4º Kyu)",
    fromBelt: "Faixa Vermelha",
    toBelt: "Faixa Laranja",
    fromBeltWithKyu: "Faixa Vermelha (5º Kyu)",
    toBeltWithKyu: "Faixa Laranja (4º Kyu)",
    title: "Avaliação teórica",
    color: "#FF7700",
    headerColor: "#EA580C",
    kataName: "Heian Sandan",
    questions: [
      {
        num: 1,
        title: "Qual o Kata que você deve aprender na sua Faixa?",
        type: "lines",
        linesCount: 1,
        expectedAnswer: "Heian Sandan (Paz e Tranquilidade Nível 3)."
      },
      {
        num: 2,
        title: "Cite 2 Defesas em Japonês:",
        type: "lines",
        linesCount: 1,
        expectedAnswer: "Age Uke, Gedan Barai, Soto Uke, Uchi Uke ou Shuto Uke."
      },
      {
        num: 3,
        title: "Descreva o Golpe e a Base da imagem ao lado:",
        type: "image_fields",
        image: "assets/images/exames/vermelha_img1.png",
        fallbackImage: "assets/images/tecnicas/kiba-dachi.svg",
        fields: [
          { label: "Defesa / Golpe:", expected: "Morote Uke Chudan / Empi Uchi" },
          { label: "Base:", expected: "Kiba Dachi (Base do cavaleiro 50/50)" }
        ]
      },
      {
        num: 4,
        title: "Qual o nome do Chute da imagem ao lado?",
        type: "image_lines",
        image: "assets/images/exames/vermelha_img2.png",
        fallbackImage: "assets/images/tecnicas/yoko-geri.svg",
        linesCount: 1,
        expectedAnswer: "Yoko Geri Kekomi / Yoko Geri Keage (Chute lateral)."
      },
      {
        num: 5,
        title: "Qual o nome do Ataque da imagem ao lado?",
        type: "image_lines",
        image: "assets/images/exames/vermelha_img3.png",
        fallbackImage: "assets/images/tecnicas/gyaku-tsuki.png",
        linesCount: 1,
        expectedAnswer: "Gyaku Tsuki Chudan (Soco contrário à perna da frente)."
      },
      {
        num: 6,
        title: "Cite 3 Dojô Kun:",
        type: "lines",
        linesCount: 2,
        expectedAnswer: "1) Formação do caráter\n2) Fidelidade ao caminho da razão\n3) Espírito de esforço e perseverança."
      },
      {
        num: 7,
        title: "Qual o nome do 6º movimento do Heian Sandan?",
        type: "lines",
        linesCount: 1,
        expectedAnswer: "Chudan Morote Uke em base Kiba Dachi."
      },
      {
        num: 8,
        title: "O que é Kime (極め) no Karatê?",
        type: "lines",
        linesCount: 1,
        expectedAnswer: "Foco, contração muscular e concentração de energia máxima no instante do impacto."
      },
      {
        num: 9,
        title: "Qual a importância do Karatê para você?",
        type: "essay",
        linesCount: 2,
        expectedAnswer: "Resposta reflexiva do aluno avaliando autocontrole e autoconfiança."
      }
    ]
  },

  3: {
    kyu: 3,
    targetBelt: "Faixa Verde (3º Kyu)",
    fromBelt: "Faixa Laranja",
    toBelt: "Faixa Verde",
    fromBeltWithKyu: "Faixa Laranja (4º Kyu)",
    toBeltWithKyu: "Faixa Verde (3º Kyu)",
    title: "Avaliação teórica",
    color: "#10B981",
    headerColor: "#059669",
    kataName: "Heian Yondan",
    questions: [
      {
        num: 1,
        title: "Qual o Kata oficial exigido na sua Faixa?",
        type: "lines",
        linesCount: 1,
        expectedAnswer: "Heian Yondan (Paz e Tranquilidade Nível 4)."
      },
      {
        num: 2,
        title: "Cite 3 Bases fundamentais e sua distribuição de peso:",
        type: "lines",
        linesCount: 2,
        expectedAnswer: "Zenkutsu (70% frente), Kokutsu (70% trás) e Kiba Dachi (50/50)."
      },
      {
        num: 3,
        title: "Descreva os 2 primeiros movimentos do Heian Yondan:",
        type: "lines",
        linesCount: 2,
        expectedAnswer: "Haiwan Morote Jodan Uke / Morote Kakiwake Uke em Kokutsu Dachi."
      },
      {
        num: 4,
        title: "Diferença entre Yoko Geri Kekomi e Keage:",
        type: "lines",
        linesCount: 2,
        expectedAnswer: "Kekomi: penetrante com calcanhar/Sokuto; Keage: ascendente rápido chicoteado."
      },
      {
        num: 5,
        title: "O que é Kihon Ippon Kumite?",
        type: "lines",
        linesCount: 1,
        expectedAnswer: "Combate pré-determinado de 1 passo em Kamae visando tempo, distância e foco."
      },
      {
        num: 6,
        title: "Cite 4 Dojô Kun:",
        type: "lines",
        linesCount: 2,
        expectedAnswer: "1) Caráter; 2) Fidelidade; 3) Esforço/Perseverança; 4) Respeito acima de tudo."
      },
      {
        num: 7,
        title: "Descreva o golpe de joelhada no Heian Yondan:",
        type: "lines",
        linesCount: 1,
        expectedAnswer: "Morote Tsukami puxando o oponente contra o Hiza Geri com Kiai."
      },
      {
        num: 8,
        title: "Traduza: Mae, Sagate, Mawate e Yame:",
        type: "lines",
        linesCount: 1,
        expectedAnswer: "Mae = Avançar; Sagate = Recuar; Mawate = Girar; Yame = Parar."
      },
      {
        num: 9,
        title: "Como a disciplina do Karatê ajuda nos seus estudos ou trabalho?",
        type: "essay",
        linesCount: 2,
        expectedAnswer: "Dissertação reflexiva sobre foco, postura e determinação."
      }
    ]
  },

  2: {
    kyu: 2,
    targetBelt: "Faixa Roxa (2º Kyu)",
    fromBelt: "Faixa Verde",
    toBelt: "Faixa Roxa",
    fromBeltWithKyu: "Faixa Verde (3º Kyu)",
    toBeltWithKyu: "Faixa Roxa (2º Kyu)",
    title: "Avaliação teórica",
    color: "#8B5CF6",
    headerColor: "#7C3AED",
    kataName: "Heian Godan",
    questions: [
      {
        num: 1,
        title: "Qual o Kata oficial exigido na sua Faixa?",
        type: "lines",
        linesCount: 1,
        expectedAnswer: "Heian Godan (Paz e Tranquilidade Nível 5)."
      },
      {
        num: 2,
        title: "O que significam Kiai, Kime e Zanshin?",
        type: "lines",
        linesCount: 2,
        expectedAnswer: "Kiai: união da energia; Kime: foco/contração máxima; Zanshin: alerta contínuo."
      },
      {
        num: 3,
        title: "Descreva a execução do salto (Tobi) do Heian Godan:",
        type: "lines",
        linesCount: 2,
        expectedAnswer: "Salto giratório caindo em Kosa Dachi com Gedan Juji Uke e Kiai."
      },
      {
        num: 4,
        title: "Descreva os chutes Ushiro Geri e Mikazuki Geri:",
        type: "lines",
        linesCount: 2,
        expectedAnswer: "Ushiro: chute reto para trás; Mikazuki: chute semicircular com sola do pé."
      },
      {
        num: 5,
        title: "O que significa o termo Bunkai (分解)?",
        type: "lines",
        linesCount: 1,
        expectedAnswer: "Desmontagem, estudo e aplicação prática de combate de cada movimento do Kata."
      },
      {
        num: 6,
        title: "Escreva os 5 princípios do Dojô Kun:",
        type: "lines",
        linesCount: 2,
        expectedAnswer: "1) Caráter; 2) Fidelidade; 3) Esforço; 4) Respeito; 5) Conter o espírito de agressão."
      },
      {
        num: 7,
        title: "O que é Jiyu Ippon Kumite?",
        type: "lines",
        linesCount: 1,
        expectedAnswer: "Combate semi-livre de 1 ataque anunciado com movimentação solta em Kamae."
      },
      {
        num: 8,
        title: "Traduza: Mokuso, Sensei ni Rei e Otagai ni Rei:",
        type: "lines",
        linesCount: 1,
        expectedAnswer: "Mokuso = Meditação; Sensei ni Rei = Saudação ao Professor; Otagai = Saudação mútua."
      },
      {
        num: 9,
        title: "Como você aplica 'Conter o espírito de agressão' no seu dia a dia?",
        type: "essay",
        linesCount: 2,
        expectedAnswer: "Reflexão sobre inteligência emocional, paciência e prevenção de conflitos."
      }
    ]
  },

  1: {
    kyu: 1,
    targetBelt: "Faixa Marrom (1º Kyu)",
    fromBelt: "Faixa Roxa",
    toBelt: "Faixa Marrom",
    fromBeltWithKyu: "Faixa Roxa (2º Kyu)",
    toBeltWithKyu: "Faixa Marrom (1º Kyu)",
    title: "Avaliação teórica",
    color: "#78350F",
    headerColor: "#78350F",
    kataName: "Tekki Shodan & Bassai Dai",
    questions: [
      {
        num: 1,
        title: "Quais os Katas oficiais exigidos no 1º Kyu?",
        type: "lines",
        linesCount: 1,
        expectedAnswer: "Tekki Shodan e Bassai Dai."
      },
      {
        num: 2,
        title: "Descreva a particularidade do Embusen do Tekki Shodan:",
        type: "lines",
        linesCount: 2,
        expectedAnswer: "Embusen linear horizontal em base Kiba Dachi simulando luta em espaço estreito."
      },
      {
        num: 3,
        title: "Explique Sen no Sen, Go no Sen e Sen Sen no Sen:",
        type: "lines",
        linesCount: 2,
        expectedAnswer: "Go: contra-ataque pós-bloqueio; Sen: no encontro do ataque; Sen Sen: antecipação na intenção."
      },
      {
        num: 4,
        title: "Quem foi Mestre Funakoshi e sua contribuição para o Karatê?",
        type: "lines",
        linesCount: 2,
        expectedAnswer: "Pai do Karatê Moderno, introduziu o Shotokan no Japão e uniu o Budo com a educação."
      },
      {
        num: 5,
        title: "O que significa o princípio 'Karate ni sente nashi'?",
        type: "lines",
        linesCount: 1,
        expectedAnswer: "'No Karatê não existe atitude ofensiva inicial' — arte essencialmente de legítima defesa."
      },
      {
        num: 6,
        title: "Quais os 4 Sentei Katas do Shotokan?",
        type: "lines",
        linesCount: 1,
        expectedAnswer: "Bassai Dai, Kanku Dai, Jion e Empi."
      },
      {
        num: 7,
        title: "Descreva a base Fudo Dachi (Sochin Dachi):",
        type: "lines",
        linesCount: 1,
        expectedAnswer: "Base enraizada e inabalável unindo firmeza de Zenkutsu e Kiba Dachi (peso 50/50)."
      },
      {
        num: 8,
        title: "Escreva o Dojô Kun e o significado do termo 'Hitotsu':",
        type: "lines",
        linesCount: 2,
        expectedAnswer: "5 princípios + 'Hitotsu' = Item 1 (todos os preceitos têm a mesma prioridade máxima)."
      },
      {
        num: 9,
        title: "O que a Faixa Marrom representa na sua jornada ao Shodan?",
        type: "essay",
        linesCount: 2,
        expectedAnswer: "Dissertação sobre responsabilidade, liderança e maturidade técnica."
      }
    ]
  },

  0: {
    kyu: 0,
    targetBelt: "Shodan (1º Dan - Faixa Preta)",
    fromBelt: "Faixa Marrom (1º Kyu)",
    toBelt: "Faixa Preta (Shodan)",
    fromBeltWithKyu: "Faixa Marrom (1º Kyu)",
    toBeltWithKyu: "Faixa Preta (1º Dan - Shodan)",
    title: "Avaliação teórica",
    color: "#18181B",
    headerColor: "#0F172A",
    kataName: "9 Katas Avaliados",
    questions: [
      {
        num: 1,
        title: "Quais os 9 Katas avaliados no exame de Shodan?",
        type: "lines",
        linesCount: 2,
        expectedAnswer: "5 Heian (Shodan a Godan), Tekki Shodan, Bassai Dai, Kanku Dai e Jion com Bunkai."
      },
      {
        num: 2,
        title: "Explique o princípio 'Ikken Hissatsu' (一拳必殺):",
        type: "lines",
        linesCount: 2,
        expectedAnswer: "'Determinar a vitória com um único golpe' — expressa máxima precisão, foco e kime absoluto."
      },
      {
        num: 3,
        title: "Importância do Koshi no Kaiten e do Tanden na geração de potência:",
        type: "lines",
        linesCount: 2,
        expectedAnswer: "O Tanden gera potência transferida pela rotação do quadril e respiração até o impacto."
      },
      {
        num: 4,
        title: "Cite 2 preceitos do Shōtōkan Nijūkun de Gichin Funakoshi:",
        type: "lines",
        linesCount: 2,
        expectedAnswer: "1) O Karatê começa e termina com respeito; 2) O Karatê é como água fervente."
      },
      {
        num: 5,
        title: "Conduta mental e técnica exigida no Jiyu Kumite de Shodan:",
        type: "lines",
        linesCount: 2,
        expectedAnswer: "Zanshin impecável, Sun-dome (controle de impacto), respeito e explosão técnica."
      },
      {
        num: 6,
        title: "Qual a diferença filosófica entre Karatê-Jutsu e Karatê-Dō?",
        type: "lines",
        linesCount: 2,
        expectedAnswer: "Jutsu foca na eficácia destrutiva marcial; Dō foca no desenvolvimento moral e humano."
      },
      {
        num: 7,
        title: "Pontos vitais (Kyusho) prioritários em situação de legítima defesa:",
        type: "lines",
        linesCount: 1,
        expectedAnswer: "Olhos, garganta, plexo solar, costelas flutuantes, virilha e têmpora."
      },
      {
        num: 8,
        title: "Qual o dever ético e pedagógico de um novo Faixa Preta perante o Dojô?",
        type: "lines",
        linesCount: 2,
        expectedAnswer: "Humildade, liderança exemplar, auxílio ao Sensei e apoio aos alunos iniciantes."
      },
      {
        num: 9,
        title: "Dissertação: Sua trajetória até a Faixa Preta e seu compromisso com a TKST:",
        type: "essay",
        linesCount: 3,
        expectedAnswer: "Dissertação reflexiva sobre superação, lealdade à TKST e maturidade marcial."
      }
    ]
  },

  "-1": {
    kyu: -1,
    targetBelt: "Nidan (2º Dan - Faixa Preta)",
    fromBelt: "Shodan (1º Dan)",
    toBelt: "Nidan (2º Dan)",
    fromBeltWithKyu: "Faixa Preta (1º Dan - Shodan)",
    toBeltWithKyu: "Faixa Preta (2º Dan - Nidan)",
    title: "Avaliação teórica",
    color: "#1E293B",
    headerColor: "#0F172A",
    kataName: "Katas Superiores Nidan",
    questions: [
      {
        num: 1,
        title: "Katas avaliados na graduação de Nidan:",
        type: "lines",
        linesCount: 2,
        expectedAnswer: "Empi, Jitte, Hangetsu, Gankaku e Kanku Sho com Bunkai."
      },
      {
        num: 2,
        title: "Princípios respiratórios Ibuki e Nogare:",
        type: "lines",
        linesCount: 2,
        expectedAnswer: "Ibuki: respiração diafragmática forte de Kime; Nogare: respiração suave restauradora."
      },
      {
        num: 3,
        title: "Metodologia pedagógica para ensino e correção de Kihon para turmas de base:",
        type: "lines",
        linesCount: 2,
        expectedAnswer: "Correção postural segura, progressão pedagógica e reforço dos valores do Budo."
      },
      {
        num: 4,
        title: "Regras de arbitragem WKF/CBK (Ippon, Waza-ari, Penalidades C1/C2):",
        type: "lines",
        linesCount: 2,
        expectedAnswer: "Critérios de pontuação técnica, controle de contato e penalidades C1/C2."
      },
      {
        num: 5,
        title: "Dissertação: A responsabilidade do 2º Dan na preservação técnica do Shotokan:",
        type: "essay",
        linesCount: 3,
        expectedAnswer: "Monografia sobre liderança ética e aperfeiçoamento contínuo."
      }
    ]
  },

  "-2": {
    kyu: -2,
    targetBelt: "Sandan (3º Dan - Sensei / Mestre)",
    fromBelt: "Nidan (2º Dan)",
    toBelt: "Sandan (3º Dan)",
    fromBeltWithKyu: "Faixa Preta (2º Dan - Nidan)",
    toBeltWithKyu: "Faixa Preta (3º Dan - Sandan)",
    title: "Avaliação teórica",
    color: "#020617",
    headerColor: "#020617",
    kataName: "Katas Mestres Sandan",
    questions: [
      {
        num: 1,
        title: "Katas mestres avaliados no Sandan:",
        type: "lines",
        linesCount: 2,
        expectedAnswer: "Sochin, Nijushiho, Meikyo, Unsu e Gojushiho Dai/Sho."
      },
      {
        num: 2,
        title: "A tríade marcial Shin - Gi - Tai no nível de Sandan:",
        type: "lines",
        linesCount: 2,
        expectedAnswer: "Shin: mente serena; Gi: técnica perfeita; Tai: corpo eficiente e saudável."
      },
      {
        num: 3,
        title: "Responsabilidade de um Sensei Titular na gestão técnica e humana do Dojô:",
        type: "lines",
        linesCount: 2,
        expectedAnswer: "Guardião dos valores do Budo, inclusão, segurança e desenvolvimento social."
      },
      {
        num: 4,
        title: "Dissertação: O papel do Karatê Shotokan como agente de transformação social:",
        type: "essay",
        linesCount: 4,
        expectedAnswer: "Dissertação sobre o Karatê como agente de transformação social e humana."
      }
    ]
  }
};

window.TKST_EXAM_GENERATOR = {
  kyuToIdx: function(k) {
    const map = { '6': 0, '5': 1, '4': 2, '3': 3, '2': 4, '1': 5, '0': 6, '-1': 7, '-2': 8 };
    return map[String(k)] !== undefined ? map[String(k)] : 0;
  },
  idxToKyu: function(idx) {
    const list = [6, 5, 4, 3, 2, 1, 0, -1, -2];
    return list[idx] !== undefined ? list[idx] : 6;
  },

  // Codifica 10 respostas (A=0, B=1, C=2, D=3) + Kyu em código curto Base36 (5 caracteres) 100% offline
  encodeCompactExamCode: function(kyu, answers) {
    const kyuIdx = this.kyuToIdx(kyu);
    let ansVal = 0;
    const ansArray = Array.isArray(answers) ? answers : [];
    for (let i = 0; i < 10; i++) {
      const ch = String(ansArray[i] || 'A').trim().toUpperCase();
      const code = (ch === 'B') ? 1 : (ch === 'C') ? 2 : (ch === 'D') ? 3 : 0;
      ansVal += code * Math.pow(4, i);
    }
    const totalVal = (kyuIdx * 1048576) + ansVal;
    return totalVal.toString(36).toUpperCase().padStart(5, '0');
  },

  // Higieniza e repara automaticamente caracteres com acentuação corrompida (\uFFFD / ) do banco de questões
  sanitizePtBrText: function(str) {
    if (!str || typeof str !== 'string') return str || '';
    let s = str;
    // Padrões de palavras corrompidas com  ou \uFFFD
    s = s.replace(/ilustra[\uFFFD]+o/gi, 'ilustração');
    s = s.replace(/tradu[\uFFFD]+o/gi, 'tradução');
    s = s.replace(/posi[\uFFFD]+es/gi, 'posições');
    s = s.replace(/posi[\uFFFD]+o/gi, 'posição');
    s = s.replace(/repeti[\uFFFD]+es/gi, 'repetições');
    s = s.replace(/repeti[\uFFFD]+o/gi, 'repetição');
    s = s.replace(/movimenta[\uFFFD]+o/gi, 'movimentação');
    s = s.replace(/dire[\uFFFD]+o/gi, 'direção');
    s = s.replace(/aten[\uFFFD]+o/gi, 'atenção');
    s = s.replace(/avan[\uFFFD]+a/gi, 'avança');
    s = s.replace(/antebra[\uFFFD]+o/gi, 'antebraço');
    s = s.replace(/bra[\uFFFD]+o/gi, 'braço');
    s = s.replace(/cabe[\uFFFD]+a/gi, 'cabeça');
    s = s.replace(/come[\uFFFD]+a/gi, 'começa');
    s = s.replace(/for[\uFFFD]+a/gi, 'força');
    s = s.replace(/fa[\uFFFD]+a/gi, 'faça');
    s = s.replace(/a[\uFFFD]+o/gi, 'ação');
    s = s.replace(/t[\uFFFD]+cnicas/gi, 'técnicas');
    s = s.replace(/t[\uFFFD]+cnica/gi, 'técnica');
    s = s.replace(/m[\uFFFD]+dios/gi, 'médios');
    s = s.replace(/m[\uFFFD]+dio/gi, 'médio');
    s = s.replace(/m[\uFFFD]+dia/gi, 'média');
    s = s.replace(/n[\uFFFD]+veis/gi, 'níveis');
    s = s.replace(/n[\uFFFD]+vel/gi, 'nível');
    s = s.replace(/curr[\uFFFD]+culo/gi, 'currículo');
    s = s.replace(/b[\uFFFD]+sicas/gi, 'básicas');
    s = s.replace(/b[\uFFFD]+sica/gi, 'básica');
    s = s.replace(/b[\uFFFD]+sicos/gi, 'básicos');
    s = s.replace(/b[\uFFFD]+sico/gi, 'básico');
    s = s.replace(/pr[\uFFFD]+tica/gi, 'prática');
    s = s.replace(/abd[\uFFFD]+men/gi, 'abdômen');
    s = s.replace(/Karat[\uFFFD]+/gi, 'Karatê');
    s = s.replace(/Doj[\uFFFD]+/gi, 'Dojô');
    s = s.replace(/voc[\uFFFD]+/gi, 'você');
    s = s.replace(/tr[\uFFFD]+s/gi, 'três');
    s = s.replace(/m[\uFFFD]+os/gi, 'mãos');
    s = s.replace(/p[\uFFFD]+s/gi, 'pés');
    s = s.replace(/\bp[\uFFFD]+\b/gi, 'pé');
    s = s.replace(/do p[\uFFFD]+/gi, 'do pé');
    s = s.replace(/no p[\uFFFD]+/gi, 'no pé');
    s = s.replace(/ao p[\uFFFD]+/gi, 'ao pé');
    s = s.replace(/\bs[\uFFFD]+o\b/gi, 'são');
    s = s.replace(/\b[\uFFFD]+\s+executada\b/gi, 'é executada');
    s = s.replace(/\b[\uFFFD]+\s+realizada\b/gi, 'é realizada');
    s = s.replace(/\b[\uFFFD]+\s+o\b/gi, 'é o');
    s = s.replace(/\b[\uFFFD]+\s+a\b/gi, 'é a');
    s = s.replace(/Qual\s*[\uFFFD]+\s*o/gi, 'Qual é o');
    s = s.replace(/Qual\s*[\uFFFD]+\s*a/gi, 'Qual é a');
    s = s.replace(/(\d+)[\uFFFD]+\s*Kyu/gi, '$1º Kyu');
    s = s.replace(/(\d+)[\uFFFD]+\s*Dan/gi, '$1º Dan');
    s = s.replace(/(\d+)[\uFFFD]+\s*movimento/gi, '$1º movimento');
    s = s.replace(/(\d+)[\uFFFD]+/g, '$1º');
    // Remove qualquer caractere  restante
    s = s.replace(/[\uFFFD]/g, '');
    return s;
  },

  sanitizeQuestionObject: function(q) {
    if (!q) return q;
    return {
      ...q,
      beltName: this.sanitizePtBrText(q.beltName),
      question: this.sanitizePtBrText(q.question),
      explanation: this.sanitizePtBrText(q.explanation),
      options: Array.isArray(q.options) ? q.options.map(opt => this.sanitizePtBrText(opt)) : q.options
    };
  },

  // Regra Oficial de Abreviação de Nomes Próprios da Língua Portuguesa do Brasil (ABNT / Cartório / TKST):
  // 1. O primeiro nome NUNCA é abreviado.
  // 2. NOME COMPOSTO NUNCA SE ABREVIA (ex: Ana Clara, João Gabriel, Rosa Flávia, Maria Eduarda).
  //    Ambos os nomes do prenome composto são mantidos por extenso. Apenas os sobrenomes intermediários são abreviados.
  // 3. Conectivos e preposições ("de", "da", "do", "das", "dos", "e") são descartados nos sobrenomes do meio abreviados.
  // 4. Os sobrenomes intermediários (do meio) são abreviados com a inicial maiúscula seguida de ponto ("C.", "F.").
  // 5. O último sobrenome e eventuais agnomes de parentesco ("Júnior", "Filho", "Neto", "Sobrinho") são preservados intactos.
  abbreviateStudentNamePtBr: function(fullName, maxChars = 24) {
    if (!fullName || typeof fullName !== 'string') return '';
    const clean = fullName.trim().replace(/\s+/g, ' ');
    if (!clean) return '';

    const preposicoes = new Set(['de', 'da', 'do', 'das', 'dos', 'e']);
    const agnomes = new Set(['filho', 'filha', 'junior', 'júnior', 'neto', 'neta', 'sobrinho', 'sobrinha', 'segundo', 'terceiro']);

    // Função para manter o padrão estético de maiúsculas/minúsculas
    const capitalize = (w) => {
      if (!w) return '';
      const low = w.toLowerCase();
      if (preposicoes.has(low)) return low;
      return low.charAt(0).toUpperCase() + low.slice(1);
    };

    const rawParts = clean.split(' ').filter(Boolean);
    if (rawParts.length === 0) return '';
    if (rawParts.length === 1) return capitalize(rawParts[0]);

    const parts = rawParts.map(p => capitalize(p));

    // Se tiver apenas 2 palavras (ex: "Carlos Silva" ou "Ana Clara")
    if (parts.length === 2) {
      const full2 = parts.join(' ');
      if (full2.length > maxChars) return full2.slice(0, maxChars - 1).trim() + '…';
      return full2;
    }

    let lastIdx = parts.length - 1;
    let agnomeStr = '';
    if (parts.length > 2 && agnomes.has(parts[lastIdx].toLowerCase())) {
      agnomeStr = ' ' + parts[lastIdx];
      lastIdx--;
    }

    const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

    // Dicionário de primeiros e segundos nomes que formam PRENOME COMPOSTO
    const PRIMEIROS_COMPOSTOS = new Set([
      'ana', 'maria', 'joao', 'pedro', 'luiz', 'luis', 'carlos', 'jose', 'paulo',
      'marcos', 'lucas', 'davi', 'david', 'enzo', 'arthur', 'artur', 'vitor', 'victor',
      'felipe', 'gustavo', 'guilherme', 'gabriel', 'mateus', 'matheus', 'caio', 'bruno',
      'leonardo', 'thiago', 'tiago', 'rodrigo', 'julio', 'francisco', 'antonio',
      'eduardo', 'alexandre', 'marcelo', 'rafael', 'rosa', 'laura', 'clara', 'beatriz', 'sarah', 'sara'
    ]);

    const SEGUNDOS_COMPOSTOS = new Set([
      'clara', 'luiza', 'luisa', 'beatriz', 'carolina', 'caroline', 'paula', 'julia',
      'laura', 'flavia', 'maria', 'cecilia', 'livia', 'sophia', 'sofia', 'vitoria',
      'cristina', 'eduarda', 'alice', 'fernanda', 'rita', 'helena', 'aparecida',
      'gabriel', 'pedro', 'victor', 'vitor', 'guilherme', 'miguel', 'lucas', 'lucca',
      'paulo', 'marcos', 'felipe', 'marcelo', 'henrique', 'arthur', 'artur', 'otavio',
      'augusto', 'eduardo', 'alexandre', 'daniel', 'carlos', 'antonio', 'roberto',
      'hugo', 'fernando', 'gustavo', 'emanuel', 'emanoel', 'emanuelle', 'emanuela',
      'valeria', 'inacio', 'alessandro', 'alessandra', 'manuela', 'lorena', 'valentina',
      'heloisa', 'isabela', 'isabella', 'yasmin', 'yasmim', 'rebeca', 'rafaela', 'camila'
    ]);

    let isCompound = false;
    let compoundOffset = 1;

    // Caso especial: Maria de Fátima, Maria das Dores, etc.
    if (parts.length >= 4 && norm(parts[0]) === 'maria' && preposicoes.has(norm(parts[1])) && ['fatima', 'lourdes', 'gracas', 'dores', 'conceicao'].includes(norm(parts[2]))) {
      isCompound = true;
      compoundOffset = 3; // "Maria de Fátima"
    } else if (parts.length >= 3 && PRIMEIROS_COMPOSTOS.has(norm(parts[0])) && SEGUNDOS_COMPOSTOS.has(norm(parts[1]))) {
      isCompound = true;
      compoundOffset = 2; // ex: "Ana Clara", "João Gabriel", "Rosa Flávia"
    }

    let primeiro = '';
    let meios = [];
    let ultimo = parts[lastIdx];

    if (isCompound) {
      primeiro = parts.slice(0, compoundOffset).join(' ');
      meios = parts.slice(compoundOffset, lastIdx);
    } else {
      primeiro = parts[0];
      meios = parts.slice(1, lastIdx);
    }

    // Se não há sobrenomes intermediários para abreviar (ex: "Ana Clara Campos")
    if (meios.length === 0) {
      const fullNoMiddle = `${primeiro} ${ultimo}${agnomeStr}`.trim();
      if (fullNoMiddle.length > maxChars) return fullNoMiddle.slice(0, maxChars - 1).trim() + '…';
      return fullNoMiddle;
    }

    // Se o nome completo por extenso couber perfeitamente e for curto, mantém por extenso
    const fullOriginal = `${primeiro} ${meios.join(' ')} ${ultimo}${agnomeStr}`.trim();
    if (fullOriginal.length <= 18 && fullOriginal.length <= maxChars) {
      return fullOriginal;
    }

    // Abrevia SOMENTE os sobrenomes do meio, descartando conectivos ("de", "da", "do")
    let meiosAbreviados = meios.map(m => {
      const low = norm(m);
      if (preposicoes.has(low)) return '';
      return m[0].toUpperCase() + '.';
    }).filter(Boolean);

    let formatado = `${primeiro} ${meiosAbreviados.join(' ')} ${ultimo}${agnomeStr}`.replace(/\s+/g, ' ').trim();

    // Se ainda exceder o limite útil, mantém apenas a inicial do primeiro sobrenome intermediário
    if (formatado.length > maxChars && meiosAbreviados.length > 1) {
      formatado = `${primeiro} ${meiosAbreviados[0]} ${ultimo}${agnomeStr}`.replace(/\s+/g, ' ').trim();
    }

    // Se ainda assim ultrapassar, aplica truncamento suave com reticências
    if (formatado.length > maxChars) {
      formatado = formatado.slice(0, maxChars - 1).trim() + '…';
    }

    return formatado;
  },

  // Gera o identificador compacto do aluno para inclusão no código da prova (ex: "CARLOS.S" ou "LUCAS")
  createStudentCodeSlug: function(fullName) {
    if (!fullName || typeof fullName !== 'string') return '';
    const clean = fullName.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toUpperCase();
    const parts = clean.split(/\s+/).filter(Boolean);
    if (parts.length === 0) return '';
    if (parts.length === 1) return parts[0].slice(0, 8);

    const agnomes = new Set(['FILHO', 'FILHA', 'JUNIOR', 'NETO', 'NETA', 'SOBRINHO', 'SOBRINHA']);
    let lastIdx = parts.length - 1;
    if (parts.length > 2 && agnomes.has(parts[lastIdx])) {
      lastIdx--;
    }

    const primeiro = parts[0].slice(0, 8);
    const ultimo = parts[lastIdx];
    return `${primeiro}.${ultimo[0]}`;
  },

  // Decodifica o código Base36 (estritamente 5 caracteres alfanuméricos) 100% offline
  decodeCompactExamCode: function(codeStr) {
    if (!codeStr) return null;
    const cleanRaw = String(codeStr).replace(/^#/, '').replace(/^C[OÓ]DIGO:?\s*/i, '').trim().toUpperCase();
    const clean = cleanRaw.split('-')[0].replace(/[^0-9A-Z]/g, '').slice(0, 5);
    if (clean.length < 5) return null; // Exige exatamente 5 caracteres para o gabarito
    try {
      const totalVal = parseInt(clean, 36);
      if (isNaN(totalVal) || totalVal < 0) return null;
      const kyuIdx = Math.floor(totalVal / 1048576);
      const ansVal = totalVal % 1048576;
      const kyu = this.idxToKyu(kyuIdx);
      const answers = [];
      for (let i = 0; i < 10; i++) {
        const val = (Math.floor(ansVal / Math.pow(4, i))) % 4;
        answers.push(['A', 'B', 'C', 'D'][val]);
      }
      return { kyu, answers, examId: clean };
    } catch(e) {
      return null;
    }
  },

  KNOWN_EXAMS: {
    "18ZK4": {
        "examId": "18ZK4",
        "baseExamId": "18ZK4",
        "kyu": 4,
        "answers": [
            "A",
            "B",
            "A",
            "A",
            "D",
            "B",
            "A",
            "A",
            "A",
            "A"
        ],
        "studentName": "Pietro S.H.J. Campista",
        "studentAbbr": "Pietro S.H.J. Campista",
        "studentId": "std_1787063008306_96bzm",
        "dojoName": "QG TKST ( Capela )",
        "date": "18/10/2026",
        "timestamp": 1771370000000
    },
    "1AR40": {
        "examId": "1AR40",
        "baseExamId": "1AR40",
        "kyu": 4,
        "answers": [
            "A",
            "A",
            "A",
            "D",
            "A",
            "C",
            "A",
            "B",
            "B",
            "A"
        ],
        "studentName": "Pietro S.H.J. Campista",
        "studentAbbr": "Pietro S.H.J. Campista",
        "studentId": "std_1787063008306_96bzm",
        "dojoName": "QG TKST ( Capela )",
        "date": "18/10/2026",
        "timestamp": 1771370000000
    },
    "00PA8": {
        "examId": "00PA8",
        "baseExamId": "00PA8",
        "kyu": 6,
        "answers": [
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "C",
            "A",
            "A"
        ],
        "studentName": "Ana Clara Chiaretti Campos",
        "studentAbbr": "Ana C. C. Campos",
        "studentId": "dc9f2c06-77ea-432b-bb29-add250928032",
        "dojoName": "QG TKST ( Capela )",
        "date": "13/12/2026",
        "timestamp": 1794762868177
    },
    "1AGHT": {
        "examId": "1AGHT",
        "baseExamId": "1AGHT",
        "kyu": 4,
        "answers": [
            "B",
            "A",
            "A",
            "A",
            "D",
            "A",
            "B",
            "A",
            "B",
            "A"
        ],
        "studentName": "Pietro dos Santos Henrique Januário Campista",
        "studentAbbr": "Pietro S. H. J. Campista",
        "studentId": "b736cba9-e47d-40b8-8421-9fa953931433",
        "dojoName": "QG TKST ( Capela )",
        "date": "13/12/2026",
        "timestamp": 1792280381468
    },
    "1ISY0": {
        "examId": "1ISY0",
        "baseExamId": "1ISY0",
        "kyu": 4,
        "answers": [
            "A",
            "C",
            "A",
            "A",
            "A",
            "B",
            "A",
            "A",
            "D",
            "B"
        ],
        "studentName": "Pietro dos Santos Henrique Januário Campista",
        "studentAbbr": "Pietro S. H. J. Campista",
        "studentId": "b736cba9-e47d-40b8-8421-9fa953931433",
        "dojoName": "QG TKST ( Capela )",
        "date": "13/12/2026",
        "timestamp": 1792282718310
    },
    "1K6WW": {
        "examId": "1K6WW",
        "baseExamId": "1K6WW",
        "kyu": 4,
        "answers": [
            "A",
            "A",
            "A",
            "A",
            "B",
            "A",
            "A",
            "A",
            "A",
            "C"
        ],
        "studentName": "Pietro dos Santos Henrique Januário Campista",
        "studentAbbr": "Pietro S. H. J. Campista",
        "studentId": "b736cba9-e47d-40b8-8421-9fa953931433",
        "dojoName": "QG TKST ( Capela )",
        "date": "13/12/2026",
        "timestamp": 1792347832292
    },
    "19EKS": {
        "examId": "19EKS",
        "baseExamId": "19EKS",
        "kyu": 4,
        "answers": [
            "A",
            "D",
            "A",
            "A",
            "D",
            "A",
            "B",
            "B",
            "A",
            "A"
        ],
        "studentName": "Pietro dos Santos Henrique Januário Campista",
        "studentAbbr": "Pietro S. H. J. Campista",
        "studentId": "b736cba9-e47d-40b8-8421-9fa953931433",
        "dojoName": "QG TKST ( Capela )",
        "date": "13/12/2026",
        "timestamp": 1792356419008
    },
    "1ELSG-PIETRO": {
        "examId": "1ELSG-PIETRO",
        "baseExamId": "1ELSG",
        "kyu": 4,
        "answers": [
            "A",
            "A",
            "B",
            "D",
            "C",
            "B",
            "A",
            "A",
            "A",
            "B"
        ],
        "studentName": "Pietro dos Santos Henrique Januário Campista",
        "studentAbbr": "Pietro S. H. J. Campista",
        "studentId": "b736cba9-e47d-40b8-8421-9fa953931433",
        "dojoName": "QG TKST ( Capela )",
        "date": "13/12/2026",
        "timestamp": 1792360820943
    },
    "1ELSG": {
        "examId": "1ELSG-PIETRO",
        "baseExamId": "1ELSG",
        "kyu": 4,
        "answers": [
            "A",
            "A",
            "B",
            "D",
            "C",
            "B",
            "A",
            "A",
            "A",
            "B"
        ],
        "studentName": "Pietro dos Santos Henrique Januário Campista",
        "studentAbbr": "Pietro S. H. J. Campista",
        "studentId": "b736cba9-e47d-40b8-8421-9fa953931433",
        "dojoName": "QG TKST ( Capela )",
        "date": "13/12/2026",
        "timestamp": 1792360820943
    },
    "1EMU0": {
        "examId": "1EMU0",
        "baseExamId": "1EMU0",
        "kyu": 4,
        "answers": [
            "A",
            "C",
            "B",
            "A",
            "A",
            "D",
            "A",
            "A",
            "A",
            "B"
        ],
        "studentName": "Pietro dos Santos Henrique Januário Campista",
        "studentAbbr": "Pietro S. H. J. Campista",
        "studentId": "b736cba9-e47d-40b8-8421-9fa953931433",
        "dojoName": "QG TKST ( Capela )",
        "date": "13/12/2026",
        "timestamp": 1792361690378
    },
    "1B2US": {
        "examId": "1B2US",
        "baseExamId": "1B2US",
        "kyu": 4,
        "answers": [
            "A",
            "B",
            "D",
            "A",
            "A",
            "B",
            "A",
            "C",
            "B",
            "A"
        ],
        "studentName": "Pietro dos Santos Henrique Januário Campista",
        "studentAbbr": "Pietro S. H. J. Campista",
        "studentId": "b736cba9-e47d-40b8-8421-9fa953931433",
        "dojoName": "QG TKST ( Capela )",
        "date": "13/12/2026",
        "timestamp": 1792365488812
    },
    "3VROS": {
        "examId": "3VROS",
        "baseExamId": "3VROS",
        "kyu": 0,
        "answers": [
            "A",
            "D",
            "C",
            "D",
            "A",
            "A",
            "A",
            "C",
            "D",
            "A"
        ],
        "studentName": "Vagner da Silva Macedo",
        "studentAbbr": "Vagner da Silva Macedo",
        "studentId": "std_1788521342680_zfcsv",
        "dojoName": "QG TKST ( Capela )",
        "date": "12/12/2026",
        "timestamp": 1792367572262
    },
    "40V7K": {
        "examId": "40V7K",
        "baseExamId": "40V7K",
        "kyu": 0,
        "answers": [
            "A",
            "A",
            "A",
            "A",
            "C",
            "A",
            "C",
            "A",
            "D",
            "B"
        ],
        "studentName": "Nicole de carvalho medeiros",
        "studentAbbr": "Nicole C. medeiros",
        "studentId": "std_1789162821949_aluw8",
        "dojoName": "QG TKST ( Capela )",
        "date": "13/12/2026",
        "timestamp": 1792613354673
    },
    "0MH8G": {
        "examId": "0MH8G",
        "baseExamId": "0MH8G",
        "kyu": 5,
        "answers": [
            "A",
            "A",
            "A",
            "D",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A"
        ],
        "studentName": "Haví Pietro Porto Albino",
        "studentAbbr": "Haví Pietro Porto Albino",
        "studentId": "63add12b-11f8-457d-b6fb-5d720f9bdf1a",
        "dojoName": "QG TKST ( Capela )",
        "date": "13/12/2026",
        "timestamp": 1794757569597
    },
    "3VBJW": {
        "examId": "3VBJW",
        "baseExamId": "3VBJW",
        "kyu": 0,
        "answers": [
            "A",
            "D",
            "D",
            "A",
            "D",
            "D",
            "C",
            "A",
            "D",
            "A"
        ],
        "studentName": "Vagner da Silva Macedo",
        "studentAbbr": "Vagner da Silva Macedo",
        "studentId": "std_1788521342680_zfcsv",
        "dojoName": "QG TKST ( Capela )",
        "date": "12/12/2026",
        "timestamp": 1794757569227
    },
    "1EKG0": {
        "examId": "1EKG0",
        "baseExamId": "1EKG0",
        "kyu": 4,
        "answers": [
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "B"
        ],
        "studentName": "Emanuelly Bastos langa",
        "studentAbbr": "Emanuelly Bastos langa",
        "studentId": "std_1787521165137_pq6q4",
        "dojoName": "QG TKST ( Capela )",
        "date": "13/12/2026",
        "timestamp": 1794757569253
    },
    "0MQKG": {
        "examId": "0MQKG",
        "baseExamId": "0MQKG",
        "kyu": 5,
        "answers": [
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "D",
            "A",
            "A",
            "A"
        ],
        "studentName": "Agatha Modesto de Aguiar",
        "studentAbbr": "Agatha Modesto de Aguiar",
        "studentId": "std_1787241713104_fnkjw",
        "dojoName": "Santo Aleixo",
        "date": "13/12/2026",
        "timestamp": 1794757569279
    },
    "0MK98": {
        "examId": "0MK98",
        "baseExamId": "0MK98",
        "kyu": 5,
        "answers": [
            "A",
            "D",
            "A",
            "A",
            "A",
            "A",
            "B",
            "A",
            "A",
            "A"
        ],
        "studentName": "João Gabriel Fonseca da Silva",
        "studentAbbr": "João G. F. Silva",
        "studentId": "std_joaogabriel",
        "dojoName": "Santo Aleixo",
        "date": "13/12/2026",
        "timestamp": 1794757569303
    },
    "0MTQ8": {
        "examId": "0MTQ8",
        "baseExamId": "0MTQ8",
        "kyu": 5,
        "answers": [
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "B",
            "A",
            "A"
        ],
        "studentName": "Pedro Victor Rezende Carneiro Costa",
        "studentAbbr": "Pedro V. R. C. Costa",
        "studentId": "std_1787188271144_i70th",
        "dojoName": "Rio do Ouro",
        "date": "13/12/2026",
        "timestamp": 1794757569327
    },
    "0B8OW": {
        "examId": "0B8OW",
        "baseExamId": "0B8OW",
        "kyu": 6,
        "answers": [
            "A",
            "A",
            "A",
            "D",
            "A",
            "A",
            "A",
            "A",
            "A",
            "C"
        ],
        "studentName": "Carolyne Ferreira Ramos Evaristo",
        "studentAbbr": "Carolyne F. R. Evaristo",
        "studentId": "std_1787010787759_1h4nl",
        "dojoName": "QG TKST ( Capela )",
        "date": "13/12/2026",
        "timestamp": 1794757569353
    },
    "0GX6O": {
        "examId": "0GX6O",
        "baseExamId": "0GX6O",
        "kyu": 6,
        "answers": [
            "A",
            "A",
            "A",
            "A",
            "A",
            "D",
            "A",
            "A",
            "A",
            "D"
        ],
        "studentName": "Lunna da Fonseca Pereira Barbosa",
        "studentAbbr": "Lunna F. P. Barbosa",
        "studentId": "5512335b-b686-40b7-ab84-95ef2bc1cda9",
        "dojoName": "QG TKST ( Capela )",
        "date": "13/12/2026",
        "timestamp": 1794757569379
    },
    "04ERK": {
        "examId": "04ERK",
        "baseExamId": "04ERK",
        "kyu": 6,
        "answers": [
            "A",
            "A",
            "A",
            "D",
            "D",
            "A",
            "C",
            "A",
            "D",
            "A"
        ],
        "studentName": "Sophia Barcelos Necho",
        "studentAbbr": "Sophia Barcelos Necho",
        "studentId": "edfb34c2-8044-4cec-9afa-f09ee9a85f6f",
        "dojoName": "Rio do Ouro",
        "date": "13/12/2026",
        "timestamp": 1794757569433
    },
    "1DOU8": {
        "examId": "1DOU8",
        "baseExamId": "1DOU8",
        "kyu": 4,
        "answers": [
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "C",
            "B",
            "D",
            "A"
        ],
        "studentName": "Rosa Flávia Alves de Carvalho Medeiros",
        "studentAbbr": "Rosa F. A. C. Medeiros",
        "studentId": "1954623d-e088-4360-99b8-832dd00c0242",
        "dojoName": "QG TKST ( Capela )",
        "date": "13/12/2026",
        "timestamp": 1794757569461
    },
    "18YE7": {
        "examId": "18YE7",
        "baseExamId": "18YE7",
        "kyu": 4,
        "answers": [
            "D",
            "D",
            "B",
            "A",
            "B",
            "A",
            "A",
            "A",
            "A",
            "A"
        ],
        "studentName": "Pietro dos Santos Henrique Januário Campista",
        "studentAbbr": "Pietro S. H. J. Campista",
        "studentId": "b736cba9-e47d-40b8-8421-9fa953931433",
        "dojoName": "QG TKST ( Capela )",
        "date": "13/12/2026",
        "timestamp": 1794757569487
    },
    "1BRB9": {
        "examId": "1BRB9",
        "baseExamId": "1BRB9",
        "kyu": 4,
        "answers": [
            "B",
            "B",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "C",
            "A"
        ],
        "studentName": "Artur Reis Ribeiro",
        "studentAbbr": "Artur Reis Ribeiro",
        "studentId": "1b03f8a0-a581-4716-a0fe-1a6d3707a193",
        "dojoName": "Rio do Ouro",
        "date": "13/12/2026",
        "timestamp": 1794757569513
    },
    "0BIM8": {
        "examId": "0BIM8",
        "baseExamId": "0BIM8",
        "kyu": 6,
        "answers": [
            "A",
            "A",
            "A",
            "A",
            "D",
            "A",
            "D",
            "A",
            "A",
            "C"
        ],
        "studentName": "Everton Davi Egger de Souza",
        "studentAbbr": "Everton D. E. Souza",
        "studentId": "708d16b1-44f1-48e3-a026-c357963a8e79",
        "dojoName": "Santo Aleixo",
        "date": "13/12/2026",
        "timestamp": 1794757569541
    },
    "1ACQR": {
        "examId": "1ACQR",
        "baseExamId": "1ACQR",
        "kyu": 4,
        "answers": [
            "D",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "B",
            "A"
        ],
        "studentName": "Eduardo de Abreu Gama",
        "studentAbbr": "Eduardo de Abreu Gama",
        "studentId": "d13445a7-3304-47da-a4d8-f3fac87427f9",
        "dojoName": "Santo Aleixo",
        "date": "13/12/2026",
        "timestamp": 1794757569568
    },
    "0MHOG": {
        "examId": "0MHOG",
        "baseExamId": "0MHOG",
        "kyu": 5,
        "answers": [
            "A",
            "A",
            "A",
            "A",
            "D",
            "A",
            "A",
            "A",
            "A",
            "A"
        ],
        "studentName": "Jhonatan Muniz Assumpção da Silva",
        "studentAbbr": "Jhonatan M. A. Silva",
        "studentId": "a3aca486-d9d0-425e-b667-35234d37b9ee",
        "dojoName": "Santo Aleixo",
        "date": "13/12/2026",
        "timestamp": 1794757569625
    },
    "19ATC": {
        "examId": "19ATC",
        "baseExamId": "19ATC",
        "kyu": 4,
        "answers": [
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "B",
            "A",
            "A"
        ],
        "studentName": "Maria Victória Severiano Brandão",
        "studentAbbr": "Maria V. S. Brandão",
        "studentId": "96736317-af76-4640-9cde-4ae77fb2a73a",
        "dojoName": "Santo Aleixo",
        "date": "13/12/2026",
        "timestamp": 1794757569677
    },
    "18YFG": {
        "examId": "18YFG",
        "baseExamId": "18YFG",
        "kyu": 4,
        "answers": [
            "A",
            "D",
            "A",
            "B",
            "B",
            "A",
            "A",
            "A",
            "A",
            "A"
        ],
        "studentName": "Nathália Magalhães Proença",
        "studentAbbr": "Nathália Magalhães Proença",
        "studentId": "44a6b4f4-f850-453a-8e84-8a2bca77d53c",
        "dojoName": "Santo Aleixo",
        "date": "13/12/2026",
        "timestamp": 1794757569704
    },
    "32GAT": {
        "examId": "32GAT",
        "baseExamId": "32GAT",
        "kyu": 2,
        "answers": [
            "B",
            "B",
            "A",
            "A",
            "C",
            "A",
            "C",
            "C",
            "C",
            "D"
        ],
        "studentName": "Ludmila Echer Jesus",
        "studentAbbr": "Ludmila Echer Jesus",
        "studentId": "ff8ae857-5edb-4e07-a3d6-b5b33f80aa75",
        "dojoName": "Rio do Ouro",
        "date": "13/12/2026",
        "timestamp": 1794757569731
    },
    "0L2IO": {
        "examId": "0L2IO",
        "baseExamId": "0L2IO",
        "kyu": 6,
        "answers": [
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "D",
            "D"
        ],
        "studentName": "Heitor Akutsu",
        "studentAbbr": "Heitor Akutsu",
        "studentId": "1bc01b59-72e5-4b5e-88b3-33f749d2aa1b",
        "dojoName": "Rio do Ouro",
        "date": "13/12/2026",
        "timestamp": 1794757569759
    },
    "28GSH": {
        "examId": "28GSH",
        "baseExamId": "28GSH",
        "kyu": 3,
        "answers": [
            "B",
            "A",
            "A",
            "A",
            "B",
            "C",
            "A",
            "B",
            "B",
            "C"
        ],
        "studentName": "Nicolas Pereira Martins",
        "studentAbbr": "Nicolas Pereira Martins",
        "studentId": "b69052d7-7850-4fe3-996e-e89227704a6f",
        "dojoName": "Rio do Ouro",
        "date": "13/12/2026",
        "timestamp": 1794757569787
    },
    "1Y8G5": {
        "examId": "1Y8G5",
        "baseExamId": "1Y8G5",
        "kyu": 3,
        "answers": [
            "B",
            "B",
            "A",
            "B",
            "A",
            "A",
            "A",
            "A",
            "C",
            "A"
        ],
        "studentName": "Lucas Yuki Maeda Akutsu",
        "studentAbbr": "Lucas Yuki Maeda Akutsu",
        "studentId": "c4df42d6-8e8e-435b-9e4c-c97df32f9039",
        "dojoName": "Rio do Ouro",
        "date": "13/12/2026",
        "timestamp": 1794757569813
    },
    "3RYGY": {
        "examId": "3RYGY",
        "baseExamId": "3RYGY",
        "kyu": 0,
        "answers": [
            "C",
            "A",
            "A",
            "B",
            "C",
            "C",
            "A",
            "D",
            "A",
            "A"
        ],
        "studentName": "Beatriz Correa de Melo",
        "studentAbbr": "Beatriz Correa de Melo",
        "studentId": "1ab09482-f0de-41a4-bddf-376218803378",
        "dojoName": "Santo Aleixo",
        "date": "12/12/2026",
        "timestamp": 1794757569839
    },
    "014AO": {
        "examId": "014AO",
        "baseExamId": "014AO",
        "kyu": 6,
        "answers": [
            "A",
            "A",
            "A",
            "A",
            "A",
            "D",
            "A",
            "D",
            "A",
            "A"
        ],
        "studentName": "Lunna da Fonseca Pereira Barbosa",
        "studentAbbr": "Lunna F. P. Barbosa",
        "studentId": "5512335b-b686-40b7-ab84-95ef2bc1cda9",
        "dojoName": "QG TKST ( Capela )",
        "date": "13/12/2026",
        "timestamp": 1794760380245
    },
    "02T4W": {
        "examId": "02T4W",
        "baseExamId": "02T4W",
        "kyu": 6,
        "answers": [
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "C",
            "A"
        ],
        "studentName": "Sophia Barcelos Necho",
        "studentAbbr": "Sophia Barcelos Necho",
        "studentId": "edfb34c2-8044-4cec-9afa-f09ee9a85f6f",
        "dojoName": "Rio do Ouro",
        "date": "13/12/2026",
        "timestamp": 1794760481415
    },
    "0MQKW": {
        "examId": "0MQKW",
        "baseExamId": "0MQKW",
        "kyu": 5,
        "answers": [
            "A",
            "A",
            "B",
            "A",
            "A",
            "A",
            "D",
            "A",
            "A",
            "A"
        ],
        "studentName": "João Gabriel Fonseca da Silva",
        "studentAbbr": "João G. F. Silva",
        "studentId": "4ed63527-c373-44c7-a8de-0cc088c31245",
        "dojoName": "Santo Aleixo",
        "date": "13/12/2026",
        "timestamp": 1794760380322
    },
    "047T8": {
        "examId": "047T8",
        "baseExamId": "047T8",
        "kyu": 6,
        "answers": [
            "A",
            "D",
            "A",
            "C",
            "A",
            "A",
            "A",
            "A",
            "D",
            "A"
        ],
        "studentName": "Sophia Barcelos Necho",
        "studentAbbr": "Sophia Barcelos Necho",
        "studentId": "edfb34c2-8044-4cec-9afa-f09ee9a85f6f",
        "dojoName": "Rio do Ouro",
        "date": "13/12/2026",
        "timestamp": 1794760380356
    },
    "18YYO": {
        "examId": "18YYO",
        "baseExamId": "18YYO",
        "kyu": 4,
        "answers": [
            "A",
            "A",
            "A",
            "A",
            "A",
            "B",
            "A",
            "A",
            "A",
            "A"
        ],
        "studentName": "Rosa Flávia Alves de Carvalho Medeiros",
        "studentAbbr": "Rosa F. A. C. Medeiros",
        "studentId": "1954623d-e088-4360-99b8-832dd00c0242",
        "dojoName": "QG TKST ( Capela )",
        "date": "13/12/2026",
        "timestamp": 1794760380395
    },
    "195AL": {
        "examId": "195AL",
        "baseExamId": "195AL",
        "kyu": 4,
        "answers": [
            "B",
            "D",
            "A",
            "A",
            "A",
            "B",
            "C",
            "A",
            "A",
            "A"
        ],
        "studentName": "Pietro dos Santos Henrique Januário Campista",
        "studentAbbr": "Pietro S. H. J. Campista",
        "studentId": "b736cba9-e47d-40b8-8421-9fa953931433",
        "dojoName": "QG TKST ( Capela )",
        "date": "13/12/2026",
        "timestamp": 1794760380428
    },
    "1A2GW": {
        "examId": "1A2GW",
        "baseExamId": "1A2GW",
        "kyu": 4,
        "answers": [
            "A",
            "A",
            "A",
            "A",
            "A",
            "D",
            "A",
            "D",
            "A",
            "A"
        ],
        "studentName": "Eduardo de Abreu Gama",
        "studentAbbr": "Eduardo de Abreu Gama",
        "studentId": "d13445a7-3304-47da-a4d8-f3fac87427f9",
        "dojoName": "Santo Aleixo",
        "date": "13/12/2026",
        "timestamp": 1794760380533
    },
    "047PQ": {
        "examId": "047PQ",
        "baseExamId": "047PQ",
        "kyu": 6,
        "answers": [
            "C",
            "D",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "D",
            "A"
        ],
        "studentName": "Everton Davi Egger de Souza",
        "studentAbbr": "Everton D. E. Souza",
        "studentId": "708d16b1-44f1-48e3-a026-c357963a8e79",
        "dojoName": "Santo Aleixo",
        "date": "13/12/2026",
        "timestamp": 1794760380494
    },
    "0NY0W": {
        "examId": "0NY0W",
        "baseExamId": "0NY0W",
        "kyu": 5,
        "answers": [
            "A",
            "A",
            "A",
            "A",
            "A",
            "D",
            "A",
            "A",
            "B",
            "A"
        ],
        "studentName": "Haví Pietro Porto Albino",
        "studentAbbr": "Haví Pietro Porto Albino",
        "studentId": "63add12b-11f8-457d-b6fb-5d720f9bdf1a",
        "dojoName": "QG TKST ( Capela )",
        "date": "13/12/2026",
        "timestamp": 1794760380574
    },
    "0MJGK": {
        "examId": "0MJGK",
        "baseExamId": "0MJGK",
        "kyu": 5,
        "answers": [
            "A",
            "B",
            "A",
            "A",
            "A",
            "D",
            "A",
            "A",
            "A",
            "A"
        ],
        "studentName": "João Gabriel Araújo Serra",
        "studentAbbr": "João Gabriel Araújo Serra",
        "studentId": "87665071-527d-456b-9e84-2f135673eb28",
        "dojoName": "Santo Aleixo",
        "date": "13/12/2026",
        "timestamp": 1794760380602
    },
    "0NJ28": {
        "examId": "0NJ28",
        "baseExamId": "0NJ28",
        "kyu": 5,
        "answers": [
            "A",
            "A",
            "A",
            "B",
            "A",
            "A",
            "A",
            "D",
            "A",
            "A"
        ],
        "studentName": "Jhonatan Muniz Assumpção da Silva",
        "studentAbbr": "Jhonatan M. A. Silva",
        "studentId": "a3aca486-d9d0-425e-b667-35234d37b9ee",
        "dojoName": "Santo Aleixo",
        "date": "13/12/2026",
        "timestamp": 1794760380634
    },
    "191HC": {
        "examId": "191HC",
        "baseExamId": "191HC",
        "kyu": 4,
        "answers": [
            "A",
            "A",
            "A",
            "D",
            "A",
            "A",
            "B",
            "A",
            "A",
            "A"
        ],
        "studentName": "Maria Victória Severiano Brandão",
        "studentAbbr": "Maria V. S. Brandão",
        "studentId": "96736317-af76-4640-9cde-4ae77fb2a73a",
        "dojoName": "Santo Aleixo",
        "date": "13/12/2026",
        "timestamp": 1794760380697
    },
    "18Y68": {
        "examId": "18Y68",
        "baseExamId": "18Y68",
        "kyu": 4,
        "answers": [
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A"
        ],
        "studentName": "Nathália Magalhães Proença",
        "studentAbbr": "Nathália Magalhães Proença",
        "studentId": "44a6b4f4-f850-453a-8e84-8a2bca77d53c",
        "dojoName": "Santo Aleixo",
        "date": "13/12/2026",
        "timestamp": 1794760380730
    },
    "2KTZ6": {
        "examId": "2KTZ6",
        "baseExamId": "2KTZ6",
        "kyu": 2,
        "answers": [
            "C",
            "A",
            "A",
            "D",
            "C",
            "B",
            "B",
            "A",
            "C",
            "A"
        ],
        "studentName": "Ludmila Echer Jesus",
        "studentAbbr": "Ludmila Echer Jesus",
        "studentId": "ff8ae857-5edb-4e07-a3d6-b5b33f80aa75",
        "dojoName": "Rio do Ouro",
        "date": "13/12/2026",
        "timestamp": 1794760380800
    },
    "0B9A8": {
        "examId": "0B9A8",
        "baseExamId": "0B9A8",
        "kyu": 6,
        "answers": [
            "A",
            "A",
            "A",
            "D",
            "D",
            "A",
            "A",
            "A",
            "A",
            "C"
        ],
        "studentName": "Heitor Akutsu",
        "studentAbbr": "Heitor Akutsu",
        "studentId": "1bc01b59-72e5-4b5e-88b3-33f749d2aa1b",
        "dojoName": "Rio do Ouro",
        "date": "13/12/2026",
        "timestamp": 1794760380832
    },
    "0GUTC": {
        "examId": "0GUTC",
        "baseExamId": "0GUTC",
        "kyu": 6,
        "answers": [
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "D"
        ],
        "studentName": "Carolyne Ferreira Ramos Evaristo",
        "studentAbbr": "Carolyne F. R. Evaristo",
        "studentId": "a2c77278-e0a4-49a5-87bf-6dd06cbb3bb5",
        "dojoName": "QG TKST ( Capela )",
        "date": "13/12/2026",
        "timestamp": 1794760380905
    },
    "1EN0J": {
        "examId": "1EN0J",
        "baseExamId": "1EN0J",
        "kyu": 4,
        "answers": [
            "D",
            "A",
            "A",
            "A",
            "B",
            "D",
            "A",
            "A",
            "A",
            "B"
        ],
        "studentName": "Emanuelly Bastos Langa",
        "studentAbbr": "Emanuelly Bastos Langa",
        "studentId": "a00ea7fa-81c0-41a6-814a-8ae3d40c547c",
        "dojoName": "QG TKST ( Capela )",
        "date": "13/12/2026",
        "timestamp": 1794760380940
    },
    "1W64H": {
        "examId": "1W64H",
        "baseExamId": "1W64H",
        "kyu": 3,
        "answers": [
            "B",
            "A",
            "A",
            "A",
            "A",
            "C",
            "A",
            "C",
            "A",
            "A"
        ],
        "studentName": "Nicolas Pereira Martins",
        "studentAbbr": "Nicolas Pereira Martins",
        "studentId": "b69052d7-7850-4fe3-996e-e89227704a6f",
        "dojoName": "Rio do Ouro",
        "date": "13/12/2026",
        "timestamp": 1794760380979
    },
    "1W04G": {
        "examId": "1W04G",
        "baseExamId": "1W04G",
        "kyu": 3,
        "answers": [
            "A",
            "A",
            "C",
            "C",
            "B",
            "C",
            "C",
            "B",
            "A",
            "A"
        ],
        "studentName": "Lucas Yuki Maeda Akutsu",
        "studentAbbr": "Lucas Yuki Maeda Akutsu",
        "studentId": "c4df42d6-8e8e-435b-9e4c-c97df32f9039",
        "dojoName": "Rio do Ouro",
        "date": "13/12/2026",
        "timestamp": 1794760381015
    },
    "000OW": {
        "examId": "000OW",
        "baseExamId": "000OW",
        "kyu": 6,
        "answers": [
            "A",
            "A",
            "A",
            "C",
            "D",
            "A",
            "A",
            "A",
            "A",
            "A"
        ],
        "studentName": "Lunna da Fonseca Pereira Barbosa",
        "studentAbbr": "Lunna F. P. Barbosa",
        "studentId": "5512335b-b686-40b7-ab84-95ef2bc1cda9",
        "dojoName": "QG TKST ( Capela )",
        "date": "13/12/2026",
        "timestamp": 1794760481270
    },
    "19H6R": {
        "examId": "19H6R",
        "baseExamId": "19H6R",
        "kyu": 4,
        "answers": [
            "D",
            "A",
            "A",
            "B",
            "A",
            "A",
            "C",
            "B",
            "A",
            "A"
        ],
        "studentName": "Rosa Flávia Alves de Carvalho Medeiros",
        "studentAbbr": "Rosa F. A. C. Medeiros",
        "studentId": "1954623d-e088-4360-99b8-832dd00c0242",
        "dojoName": "QG TKST ( Capela )",
        "date": "13/12/2026",
        "timestamp": 1794760481439
    },
    "1ADXS": {
        "examId": "1ADXS",
        "baseExamId": "1ADXS",
        "kyu": 4,
        "answers": [
            "A",
            "A",
            "B",
            "A",
            "C",
            "B",
            "A",
            "A",
            "B",
            "A"
        ],
        "studentName": "Pietro dos Santos Henrique Januário Campista",
        "studentAbbr": "Pietro S. H. J. Campista",
        "studentId": "b736cba9-e47d-40b8-8421-9fa953931433",
        "dojoName": "QG TKST ( Capela )",
        "date": "13/12/2026",
        "timestamp": 1794760481465
    },
    "191CW": {
        "examId": "191CW",
        "baseExamId": "191CW",
        "kyu": 4,
        "answers": [
            "A",
            "A",
            "C",
            "A",
            "A",
            "A",
            "B",
            "A",
            "A",
            "A"
        ],
        "studentName": "Artur Reis Ribeiro",
        "studentAbbr": "Artur Reis Ribeiro",
        "studentId": "1b03f8a0-a581-4716-a0fe-1a6d3707a193",
        "dojoName": "Rio do Ouro",
        "date": "13/12/2026",
        "timestamp": 1794760481490
    },
    "0FIRK": {
        "examId": "0FIRK",
        "baseExamId": "0FIRK",
        "kyu": 6,
        "answers": [
            "A",
            "A",
            "A",
            "D",
            "A",
            "D",
            "A",
            "A",
            "D",
            "C"
        ],
        "studentName": "Everton Davi Egger de Souza",
        "studentAbbr": "Everton D. E. Souza",
        "studentId": "708d16b1-44f1-48e3-a026-c357963a8e79",
        "dojoName": "Santo Aleixo",
        "date": "13/12/2026",
        "timestamp": 1794760481514
    },
    "1PSZK": {
        "examId": "1PSZK",
        "baseExamId": "1PSZK",
        "kyu": 4,
        "answers": [
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "D"
        ],
        "studentName": "Eduardo de Abreu Gama",
        "studentAbbr": "Eduardo de Abreu Gama",
        "studentId": "d13445a7-3304-47da-a4d8-f3fac87427f9",
        "dojoName": "Santo Aleixo",
        "date": "13/12/2026",
        "timestamp": 1794760481538
    },
    "0MH3K": {
        "examId": "0MH3K",
        "baseExamId": "0MH3K",
        "kyu": 5,
        "answers": [
            "A",
            "A",
            "B",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A"
        ],
        "studentName": "João Gabriel Araújo Serra",
        "studentAbbr": "João G. A. Serra",
        "studentId": "87665071-527d-456b-9e84-2f135673eb28",
        "dojoName": "Santo Aleixo",
        "date": "13/12/2026",
        "timestamp": 1794762868531
    },
    "0MI0W": {
        "examId": "0MI0W",
        "baseExamId": "0MI0W",
        "kyu": 5,
        "answers": [
            "A",
            "A",
            "A",
            "D",
            "A",
            "B",
            "A",
            "A",
            "A",
            "A"
        ],
        "studentName": "João Gabriel Araújo Serra",
        "studentAbbr": "João Gabriel Araújo Serra",
        "studentId": "87665071-527d-456b-9e84-2f135673eb28",
        "dojoName": "Santo Aleixo",
        "date": "13/12/2026",
        "timestamp": 1794760481594
    },
    "0MH35": {
        "examId": "0MH35",
        "baseExamId": "0MH35",
        "kyu": 5,
        "answers": [
            "B",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A"
        ],
        "studentName": "João Gabriel Araújo Serra",
        "studentAbbr": "João Gabriel Araújo Serra",
        "studentId": "87665071-527d-456b-9e84-2f135673eb28",
        "dojoName": "Santo Aleixo",
        "date": "13/12/2026",
        "timestamp": 1794761935663
    },
    "0MUBK": {
        "examId": "0MUBK",
        "baseExamId": "0MUBK",
        "kyu": 5,
        "answers": [
            "A",
            "A",
            "A",
            "A",
            "D",
            "A",
            "A",
            "B",
            "A",
            "A"
        ],
        "studentName": "Jessika Maria Assumpção da Silva",
        "studentAbbr": "Jessika M. A. Silva",
        "studentId": "d8ba96ea-a4cb-46ad-bd42-3aceaebb24da",
        "dojoName": "Santo Aleixo",
        "date": "13/12/2026",
        "timestamp": 1794760481653
    },
    "18YRR": {
        "examId": "18YRR",
        "baseExamId": "18YRR",
        "kyu": 4,
        "answers": [
            "D",
            "B",
            "A",
            "A",
            "D",
            "A",
            "A",
            "A",
            "A",
            "A"
        ],
        "studentName": "Maria Victória Severiano Brandão",
        "studentAbbr": "Maria V. S. Brandão",
        "studentId": "96736317-af76-4640-9cde-4ae77fb2a73a",
        "dojoName": "Santo Aleixo",
        "date": "13/12/2026",
        "timestamp": 1794760481683
    },
    "1954X": {
        "examId": "1954X",
        "baseExamId": "1954X",
        "kyu": 4,
        "answers": [
            "B",
            "A",
            "A",
            "B",
            "D",
            "A",
            "C",
            "A",
            "A",
            "A"
        ],
        "studentName": "Nathália Magalhães Proença",
        "studentAbbr": "Nathália Magalhães Proença",
        "studentId": "44a6b4f4-f850-453a-8e84-8a2bca77d53c",
        "dojoName": "Santo Aleixo",
        "date": "13/12/2026",
        "timestamp": 1794760481709
    },
    "0MHA8": {
        "examId": "0MHA8",
        "baseExamId": "0MHA8",
        "kyu": 5,
        "answers": [
            "A",
            "A",
            "A",
            "A",
            "B",
            "A",
            "A",
            "A",
            "A",
            "A"
        ],
        "studentName": "Jessika Maria Assumpção da Silva",
        "studentAbbr": "Jessika M. A. Silva",
        "studentId": "d8ba96ea-a4cb-46ad-bd42-3aceaebb24da",
        "dojoName": "Santo Aleixo",
        "date": "13/12/2026",
        "timestamp": 1794761935616
    },
    "2MURA": {
        "examId": "2MURA",
        "baseExamId": "2MURA",
        "kyu": 2,
        "answers": [
            "C",
            "B",
            "D",
            "A",
            "D",
            "B",
            "A",
            "C",
            "D",
            "A"
        ],
        "studentName": "Ludmila Echer Jesus",
        "studentAbbr": "Ludmila Echer Jesus",
        "studentId": "ff8ae857-5edb-4e07-a3d6-b5b33f80aa75",
        "dojoName": "Rio do Ouro",
        "date": "13/12/2026",
        "timestamp": 1794760481765
    },
    "034ZK": {
        "examId": "034ZK",
        "baseExamId": "034ZK",
        "kyu": 6,
        "answers": [
            "A",
            "A",
            "A",
            "A",
            "A",
            "D",
            "D",
            "A",
            "C",
            "A"
        ],
        "studentName": "Heitor Akutsu",
        "studentAbbr": "Heitor Akutsu",
        "studentId": "1bc01b59-72e5-4b5e-88b3-33f749d2aa1b",
        "dojoName": "Rio do Ouro",
        "date": "13/12/2026",
        "timestamp": 1794760481793
    },
    "18Z28": {
        "examId": "18Z28",
        "baseExamId": "18Z28",
        "kyu": 4,
        "answers": [
            "A",
            "A",
            "A",
            "C",
            "A",
            "B",
            "A",
            "A",
            "A",
            "A"
        ],
        "studentName": "Emanuelly Bastos Langa",
        "studentAbbr": "Emanuelly Bastos Langa",
        "studentId": "a00ea7fa-81c0-41a6-814a-8ae3d40c547c",
        "dojoName": "QG TKST ( Capela )",
        "date": "13/12/2026",
        "timestamp": 1794760481879
    },
    "1VGH4": {
        "examId": "1VGH4",
        "baseExamId": "1VGH4",
        "kyu": 3,
        "answers": [
            "A",
            "C",
            "C",
            "A",
            "C",
            "B",
            "A",
            "A",
            "A",
            "A"
        ],
        "studentName": "Nicolas Pereira Martins",
        "studentAbbr": "Nicolas Pereira Martins",
        "studentId": "b69052d7-7850-4fe3-996e-e89227704a6f",
        "dojoName": "Rio do Ouro",
        "date": "13/12/2026",
        "timestamp": 1794760481908
    },
    "26OMD": {
        "examId": "26OMD",
        "baseExamId": "26OMD",
        "kyu": 3,
        "answers": [
            "B",
            "B",
            "C",
            "A",
            "A",
            "B",
            "A",
            "A",
            "A",
            "C"
        ],
        "studentName": "Lucas Yuki Maeda Akutsu",
        "studentAbbr": "Lucas Yuki Maeda Akutsu",
        "studentId": "c4df42d6-8e8e-435b-9e4c-c97df32f9039",
        "dojoName": "Rio do Ouro",
        "date": "13/12/2026",
        "timestamp": 1794760481934
    },
    "002IO": {
        "examId": "002IO",
        "baseExamId": "002IO",
        "kyu": 6,
        "answers": [
            "A",
            "A",
            "A",
            "D",
            "A",
            "D",
            "A",
            "A",
            "A",
            "A"
        ],
        "studentName": "Carolyne Ferreira Ramos Evaristo",
        "studentAbbr": "Carolyne F. R. Evaristo",
        "studentId": "a2c77278-e0a4-49a5-87bf-6dd06cbb3bb5",
        "dojoName": "QG TKST ( Capela )",
        "date": "13/12/2026",
        "timestamp": 1794761935445
    },
    "0H4BK": {
        "examId": "0H4BK",
        "baseExamId": "0H4BK",
        "kyu": 6,
        "answers": [
            "A",
            "A",
            "C",
            "A",
            "A",
            "A",
            "D",
            "A",
            "A",
            "D"
        ],
        "studentName": "Heitor Akutsu",
        "studentAbbr": "Heitor Akutsu",
        "studentId": "1bc01b59-72e5-4b5e-88b3-33f749d2aa1b",
        "dojoName": "Rio do Ouro",
        "date": "13/12/2026",
        "timestamp": 1794761935493
    },
    "0B8JK": {
        "examId": "0B8JK",
        "baseExamId": "0B8JK",
        "kyu": 6,
        "answers": [
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "C"
        ],
        "studentName": "Lunna da Fonseca Pereira Barbosa",
        "studentAbbr": "Lunna F. P. Barbosa",
        "studentId": "5512335b-b686-40b7-ab84-95ef2bc1cda9",
        "dojoName": "QG TKST ( Capela )",
        "date": "13/12/2026",
        "timestamp": 1794761935520
    },
    "0MQM8": {
        "examId": "0MQM8",
        "baseExamId": "0MQM8",
        "kyu": 5,
        "answers": [
            "A",
            "A",
            "A",
            "B",
            "A",
            "A",
            "D",
            "A",
            "A",
            "A"
        ],
        "studentName": "Haví Pietro Porto Albino",
        "studentAbbr": "Haví Pietro Porto Albino",
        "studentId": "63add12b-11f8-457d-b6fb-5d720f9bdf1a",
        "dojoName": "QG TKST ( Capela )",
        "date": "13/12/2026",
        "timestamp": 1794761935592
    },
    "0NJ0G": {
        "examId": "0NJ0G",
        "baseExamId": "0NJ0G",
        "kyu": 5,
        "answers": [
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "D",
            "A",
            "A"
        ],
        "studentName": "Pedro Victor Rezende Carneiro Costa",
        "studentAbbr": "Pedro V. R. C. Costa",
        "studentId": "7b5c606a-0881-4da1-b7e1-4f5813a63e67",
        "dojoName": "Rio do Ouro",
        "date": "13/12/2026",
        "timestamp": 1794761935710
    },
    "1ETXG": {
        "examId": "1ETXG",
        "baseExamId": "1ETXG",
        "kyu": 4,
        "answers": [
            "A",
            "B",
            "A",
            "A",
            "A",
            "A",
            "D",
            "A",
            "A",
            "B"
        ],
        "studentName": "Artur Reis Ribeiro",
        "studentAbbr": "Artur Reis Ribeiro",
        "studentId": "1b03f8a0-a581-4716-a0fe-1a6d3707a193",
        "dojoName": "Rio do Ouro",
        "date": "13/12/2026",
        "timestamp": 1794761935735
    },
    "18YRL": {
        "examId": "18YRL",
        "baseExamId": "18YRL",
        "kyu": 4,
        "answers": [
            "B",
            "A",
            "A",
            "A",
            "D",
            "A",
            "A",
            "A",
            "A",
            "A"
        ],
        "studentName": "Eduardo de Abreu Gama",
        "studentAbbr": "Eduardo de Abreu Gama",
        "studentId": "d13445a7-3304-47da-a4d8-f3fac87427f9",
        "dojoName": "Santo Aleixo",
        "date": "13/12/2026",
        "timestamp": 1794761935760
    },
    "18Z0I": {
        "examId": "18Z0I",
        "baseExamId": "18Z0I",
        "kyu": 4,
        "answers": [
            "C",
            "A",
            "A",
            "B",
            "A",
            "B",
            "A",
            "A",
            "A",
            "A"
        ],
        "studentName": "Emanuelly Bastos Langa",
        "studentAbbr": "Emanuelly Bastos Langa",
        "studentId": "a00ea7fa-81c0-41a6-814a-8ae3d40c547c",
        "dojoName": "QG TKST ( Capela )",
        "date": "13/12/2026",
        "timestamp": 1794761935785
    },
    "1EKGF": {
        "examId": "1EKGF",
        "baseExamId": "1EKGF",
        "kyu": 4,
        "answers": [
            "D",
            "D",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "B"
        ],
        "studentName": "Maria Victória Severiano Brandão",
        "studentAbbr": "Maria V. S. Brandão",
        "studentId": "96736317-af76-4640-9cde-4ae77fb2a73a",
        "dojoName": "Santo Aleixo",
        "date": "13/12/2026",
        "timestamp": 1794761935809
    },
    "1EL8H": {
        "examId": "1EL8H",
        "baseExamId": "1EL8H",
        "kyu": 4,
        "answers": [
            "B",
            "A",
            "A",
            "A",
            "A",
            "B",
            "A",
            "A",
            "A",
            "B"
        ],
        "studentName": "Nathália Magalhães Proença",
        "studentAbbr": "Nathália Magalhães Proença",
        "studentId": "44a6b4f4-f850-453a-8e84-8a2bca77d53c",
        "dojoName": "Santo Aleixo",
        "date": "13/12/2026",
        "timestamp": 1794761935834
    },
    "1915E": {
        "examId": "1915E",
        "baseExamId": "1915E",
        "kyu": 4,
        "answers": [
            "C",
            "A",
            "B",
            "A",
            "D",
            "D",
            "A",
            "A",
            "A",
            "A"
        ],
        "studentName": "Pietro dos Santos Henrique Januário Campista",
        "studentAbbr": "Pietro S. H. J. Campista",
        "studentId": "b736cba9-e47d-40b8-8421-9fa953931433",
        "dojoName": "QG TKST ( Capela )",
        "date": "13/12/2026",
        "timestamp": 1794761935860
    },
    "197O0": {
        "examId": "197O0",
        "baseExamId": "197O0",
        "kyu": 4,
        "answers": [
            "A",
            "A",
            "B",
            "A",
            "A",
            "A",
            "D",
            "A",
            "A",
            "A"
        ],
        "studentName": "Rosa Flávia Alves de Carvalho Medeiros",
        "studentAbbr": "Rosa F. A. C. Medeiros",
        "studentId": "1954623d-e088-4360-99b8-832dd00c0242",
        "dojoName": "QG TKST ( Capela )",
        "date": "13/12/2026",
        "timestamp": 1794761935890
    },
    "1X81S": {
        "examId": "1X81S",
        "baseExamId": "1X81S",
        "kyu": 3,
        "answers": [
            "A",
            "A",
            "A",
            "A",
            "A",
            "C",
            "A",
            "B",
            "B",
            "A"
        ],
        "studentName": "Lucas Yuki Maeda Akutsu",
        "studentAbbr": "Lucas Yuki Maeda Akutsu",
        "studentId": "c4df42d6-8e8e-435b-9e4c-c97df32f9039",
        "dojoName": "Rio do Ouro",
        "date": "13/12/2026",
        "timestamp": 1794761935918
    },
    "1VG1U": {
        "examId": "1VG1U",
        "baseExamId": "1VG1U",
        "kyu": 3,
        "answers": [
            "C",
            "A",
            "A",
            "A",
            "A",
            "B",
            "A",
            "A",
            "A",
            "A"
        ],
        "studentName": "Nicolas Pereira Martins",
        "studentAbbr": "Nicolas Pereira Martins",
        "studentId": "b69052d7-7850-4fe3-996e-e89227704a6f",
        "dojoName": "Rio do Ouro",
        "date": "13/12/2026",
        "timestamp": 1794761935944
    },
    "2NW3I": {
        "examId": "2NW3I",
        "baseExamId": "2NW3I",
        "kyu": 2,
        "answers": [
            "C",
            "D",
            "D",
            "A",
            "A",
            "B",
            "A",
            "B",
            "A",
            "B"
        ],
        "studentName": "Ludmila Echer Jesus",
        "studentAbbr": "Ludmila Echer Jesus",
        "studentId": "ff8ae857-5edb-4e07-a3d6-b5b33f80aa75",
        "dojoName": "Rio do Ouro",
        "date": "13/12/2026",
        "timestamp": 1794761935969
    },
    "0001C": {
        "examId": "0001C",
        "baseExamId": "0001C",
        "kyu": 6,
        "answers": [
            "A",
            "A",
            "D",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A"
        ],
        "studentName": "Carolyne Ferreira Ramos Evaristo",
        "studentAbbr": "Carolyne F. Evaristo",
        "studentId": "a2c77278-e0a4-49a5-87bf-6dd06cbb3bb5",
        "dojoName": "QG TKST ( Capela )",
        "date": "13/12/2026",
        "timestamp": 1794762868207
    },
    "0005C": {
        "examId": "0005C",
        "baseExamId": "0005C",
        "kyu": 6,
        "answers": [
            "A",
            "A",
            "A",
            "D",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A"
        ],
        "studentName": "Sophia Barcelos Necho",
        "studentAbbr": "Sophia B. Necho",
        "studentId": "edfb34c2-8044-4cec-9afa-f09ee9a85f6f",
        "dojoName": "Rio do Ouro",
        "date": "13/12/2026",
        "timestamp": 1794762868338
    },
    "0NW8W": {
        "examId": "0NW8W",
        "baseExamId": "0NW8W",
        "kyu": 5,
        "answers": [
            "A",
            "A",
            "A",
            "A",
            "D",
            "A",
            "A",
            "A",
            "B",
            "A"
        ],
        "studentName": "Agatha Modesto de Aguiar",
        "studentAbbr": "Agatha M. Aguiar",
        "studentId": "7d15f6ec-e4ce-4ad9-8895-3c4c96dbcc8a",
        "dojoName": "Santo Aleixo",
        "date": "13/12/2026",
        "timestamp": 1794762868374
    },
    "0QOSG": {
        "examId": "0QOSG",
        "baseExamId": "0QOSG",
        "kyu": 5,
        "answers": [
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "D",
            "A"
        ],
        "studentName": "Haví Pietro Porto Albino",
        "studentAbbr": "Haví P. P. Albino",
        "studentId": "63add12b-11f8-457d-b6fb-5d720f9bdf1a",
        "dojoName": "QG TKST ( Capela )",
        "date": "13/12/2026",
        "timestamp": 1794762868417
    },
    "0NVSW": {
        "examId": "0NVSW",
        "baseExamId": "0NVSW",
        "kyu": 5,
        "answers": [
            "A",
            "A",
            "A",
            "D",
            "A",
            "A",
            "A",
            "A",
            "B",
            "A"
        ],
        "studentName": "Jessika Maria Assumpção da Silva",
        "studentAbbr": "Jessika M. A. Silva",
        "studentId": "d8ba96ea-a4cb-46ad-bd42-3aceaebb24da",
        "dojoName": "Santo Aleixo",
        "date": "13/12/2026",
        "timestamp": 1794762868454
    },
    "0S3CW": {
        "examId": "0S3CW",
        "baseExamId": "0S3CW",
        "kyu": 5,
        "answers": [
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "B"
        ],
        "studentName": "Jhonatan Muniz Assumpção da Silva",
        "studentAbbr": "Jhonatan M. A. Silva",
        "studentId": "a3aca486-d9d0-425e-b667-35234d37b9ee",
        "dojoName": "Santo Aleixo",
        "date": "13/12/2026",
        "timestamp": 1794762868493
    },
    "0MH4G": {
        "examId": "0MH4G",
        "baseExamId": "0MH4G",
        "kyu": 5,
        "answers": [
            "A",
            "A",
            "D",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A"
        ],
        "studentName": "Agatha Modesto de Aguiar",
        "studentAbbr": "Agatha M. Aguiar",
        "studentId": "7d15f6ec-e4ce-4ad9-8895-3c4c96dbcc8a",
        "dojoName": "Santo Aleixo",
        "date": "13/12/2026",
        "timestamp": 1794763697511
    },
    "0MHOH": {
        "examId": "0MHOH",
        "baseExamId": "0MHOH",
        "kyu": 5,
        "answers": [
            "B",
            "A",
            "A",
            "A",
            "D",
            "A",
            "A",
            "A",
            "A",
            "A"
        ],
        "studentName": "Pedro Victor Rezende Carneiro Costa",
        "studentAbbr": "Pedro V. R. C. Costa",
        "studentId": "7b5c606a-0881-4da1-b7e1-4f5813a63e67",
        "dojoName": "Rio do Ouro",
        "date": "13/12/2026",
        "timestamp": 1794762868605
    },
    "1ETZB": {
        "examId": "1ETZB",
        "baseExamId": "1ETZB",
        "kyu": 4,
        "answers": [
            "D",
            "B",
            "A",
            "B",
            "A",
            "A",
            "D",
            "A",
            "A",
            "B"
        ],
        "studentName": "Artur Reis Ribeiro",
        "studentAbbr": "Artur Reis Ribeiro",
        "studentId": "1b03f8a0-a581-4716-a0fe-1a6d3707a193",
        "dojoName": "Rio do Ouro",
        "date": "13/12/2026",
        "timestamp": 1794762868642
    },
    "18YSG": {
        "examId": "18YSG",
        "baseExamId": "18YSG",
        "kyu": 4,
        "answers": [
            "A",
            "A",
            "C",
            "A",
            "D",
            "A",
            "A",
            "A",
            "A",
            "A"
        ],
        "studentName": "Eduardo de Abreu Gama",
        "studentAbbr": "Eduardo A. Gama",
        "studentId": "d13445a7-3304-47da-a4d8-f3fac87427f9",
        "dojoName": "Santo Aleixo",
        "date": "13/12/2026",
        "timestamp": 1794762868679
    },
    "1A0WD": {
        "examId": "1A0WD",
        "baseExamId": "1A0WD",
        "kyu": 4,
        "answers": [
            "B",
            "D",
            "A",
            "A",
            "A",
            "B",
            "A",
            "D",
            "A",
            "A"
        ],
        "studentName": "Emanuelly Bastos Langa",
        "studentAbbr": "Emanuelly B. Langa",
        "studentId": "a00ea7fa-81c0-41a6-814a-8ae3d40c547c",
        "dojoName": "QG TKST ( Capela )",
        "date": "13/12/2026",
        "timestamp": 1794762868714
    },
    "195FK": {
        "examId": "195FK",
        "baseExamId": "195FK",
        "kyu": 4,
        "answers": [
            "A",
            "A",
            "A",
            "D",
            "A",
            "B",
            "C",
            "A",
            "A",
            "A"
        ],
        "studentName": "Maria Victória Severiano Brandão",
        "studentAbbr": "Maria V. S. Brandão",
        "studentId": "96736317-af76-4640-9cde-4ae77fb2a73a",
        "dojoName": "Santo Aleixo",
        "date": "13/12/2026",
        "timestamp": 1794762868750
    },
    "1EPZ4": {
        "examId": "1EPZ4",
        "baseExamId": "1EPZ4",
        "kyu": 4,
        "answers": [
            "A",
            "A",
            "A",
            "A",
            "A",
            "D",
            "B",
            "A",
            "A",
            "B"
        ],
        "studentName": "Nathália Magalhães Proença",
        "studentAbbr": "Nathália M. Proença",
        "studentId": "44a6b4f4-f850-453a-8e84-8a2bca77d53c",
        "dojoName": "Santo Aleixo",
        "date": "13/12/2026",
        "timestamp": 1794762868795
    },
    "1A0AV": {
        "examId": "1A0AV",
        "baseExamId": "1A0AV",
        "kyu": 4,
        "answers": [
            "D",
            "B",
            "A",
            "A",
            "B",
            "A",
            "A",
            "D",
            "A",
            "A"
        ],
        "studentName": "Pietro dos Santos Henrique Januário Campista",
        "studentAbbr": "Pietro S. Campista",
        "studentId": "b736cba9-e47d-40b8-8421-9fa953931433",
        "dojoName": "QG TKST ( Capela )",
        "date": "13/12/2026",
        "timestamp": 1794762868832
    },
    "1ACSW": {
        "examId": "1ACSW",
        "baseExamId": "1ACSW",
        "kyu": 4,
        "answers": [
            "A",
            "A",
            "B",
            "B",
            "A",
            "A",
            "A",
            "A",
            "B",
            "A"
        ],
        "studentName": "Rosa Flávia Alves de Carvalho Medeiros",
        "studentAbbr": "Rosa F. Medeiros",
        "studentId": "1954623d-e088-4360-99b8-832dd00c0242",
        "dojoName": "QG TKST ( Capela )",
        "date": "13/12/2026",
        "timestamp": 1794762868869
    },
    "1VF9E": {
        "examId": "1VF9E",
        "baseExamId": "1VF9E",
        "kyu": 3,
        "answers": [
            "C",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A"
        ],
        "studentName": "Lucas Yuki Maeda Akutsu",
        "studentAbbr": "Lucas Y. M. Akutsu",
        "studentId": "c4df42d6-8e8e-435b-9e4c-c97df32f9039",
        "dojoName": "Rio do Ouro",
        "date": "13/12/2026",
        "timestamp": 1794762868907
    },
    "270G1": {
        "examId": "270G1",
        "baseExamId": "270G1",
        "kyu": 3,
        "answers": [
            "B",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "B",
            "A",
            "C"
        ],
        "studentName": "Nicolas Pereira Martins",
        "studentAbbr": "Nicolas P. Martins",
        "studentId": "b69052d7-7850-4fe3-996e-e89227704a6f",
        "dojoName": "Rio do Ouro",
        "date": "13/12/2026",
        "timestamp": 1794762868945
    },
    "2XFYB": {
        "examId": "2XFYB",
        "baseExamId": "2XFYB",
        "kyu": 2,
        "answers": [
            "D",
            "A",
            "A",
            "A",
            "B",
            "A",
            "B",
            "A",
            "D",
            "C"
        ],
        "studentName": "Ludmila Echer Jesus",
        "studentAbbr": "Ludmila E. Jesus",
        "studentId": "ff8ae857-5edb-4e07-a3d6-b5b33f80aa75",
        "dojoName": "Rio do Ouro",
        "date": "13/12/2026",
        "timestamp": 1794762868982
    },
    "006BK": {
        "examId": "006BK",
        "baseExamId": "006BK",
        "kyu": 6,
        "answers": [
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "C",
            "A",
            "A",
            "A"
        ],
        "studentName": "Ana Clara Chiaretti Campos",
        "studentAbbr": "Ana Clara C. Campos",
        "studentId": "dc9f2c06-77ea-432b-bb29-add250928032",
        "dojoName": "QG TKST ( Capela )",
        "date": "13/12/2026",
        "timestamp": 1794763697321
    },
    "00003": {
        "examId": "00003",
        "baseExamId": "00003",
        "kyu": 6,
        "answers": [
            "D",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A"
        ],
        "studentName": "Heitor Akutsu",
        "studentAbbr": "Heitor Akutsu",
        "studentId": "1bc01b59-72e5-4b5e-88b3-33f749d2aa1b",
        "dojoName": "Rio do Ouro",
        "date": "13/12/2026",
        "timestamp": 1794763697419
    },
    "047QO": {
        "examId": "047QO",
        "baseExamId": "047QO",
        "kyu": 6,
        "answers": [
            "A",
            "A",
            "D",
            "A",
            "A",
            "A",
            "A",
            "A",
            "D",
            "A"
        ],
        "studentName": "Lunna da Fonseca Pereira Barbosa",
        "studentAbbr": "Lunna F. P. Barbosa",
        "studentId": "5512335b-b686-40b7-ab84-95ef2bc1cda9",
        "dojoName": "QG TKST ( Capela )",
        "date": "13/12/2026",
        "timestamp": 1794763697450
    },
    "0001F": {
        "examId": "0001F",
        "baseExamId": "0001F",
        "kyu": 6,
        "answers": [
            "D",
            "A",
            "D",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A"
        ],
        "studentName": "Sophia Barcelos Necho",
        "studentAbbr": "Sophia B. Necho",
        "studentId": "edfb34c2-8044-4cec-9afa-f09ee9a85f6f",
        "dojoName": "Rio do Ouro",
        "date": "13/12/2026",
        "timestamp": 1794763697479
    },
    "0MJGG": {
        "examId": "0MJGG",
        "baseExamId": "0MJGG",
        "kyu": 5,
        "answers": [
            "A",
            "A",
            "A",
            "A",
            "A",
            "D",
            "A",
            "A",
            "A",
            "A"
        ],
        "studentName": "Haví Pietro Porto Albino",
        "studentAbbr": "Haví P. P. Albino",
        "studentId": "63add12b-11f8-457d-b6fb-5d720f9bdf1a",
        "dojoName": "QG TKST ( Capela )",
        "date": "13/12/2026",
        "timestamp": 1794763697543
    },
    "0MJI8": {
        "examId": "0MJI8",
        "baseExamId": "0MJI8",
        "kyu": 5,
        "answers": [
            "A",
            "A",
            "A",
            "B",
            "A",
            "D",
            "A",
            "A",
            "A",
            "A"
        ],
        "studentName": "João Gabriel Araújo Serra",
        "studentAbbr": "João Gabriel A. Serra",
        "studentId": "87665071-527d-456b-9e84-2f135673eb28",
        "dojoName": "Santo Aleixo",
        "date": "13/12/2026",
        "timestamp": 1794763697648
    },
    "0N37K": {
        "examId": "0N37K",
        "baseExamId": "0N37K",
        "kyu": 5,
        "answers": [
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "D",
            "B",
            "A",
            "A"
        ],
        "studentName": "João Gabriel Fonseca da Silva",
        "studentAbbr": "João Gabriel F. Silva",
        "studentId": "4ed63527-c373-44c7-a8de-0cc088c31245",
        "dojoName": "Santo Aleixo",
        "date": "13/12/2026",
        "timestamp": 1794763697683
    },
    "0MKA8": {
        "examId": "0MKA8",
        "baseExamId": "0MKA8",
        "kyu": 5,
        "answers": [
            "A",
            "A",
            "D",
            "A",
            "A",
            "A",
            "B",
            "A",
            "A",
            "A"
        ],
        "studentName": "Pedro Victor Rezende Carneiro Costa",
        "studentAbbr": "Pedro Victor R. C. Costa",
        "studentId": "7b5c606a-0881-4da1-b7e1-4f5813a63e67",
        "dojoName": "Rio do Ouro",
        "date": "13/12/2026",
        "timestamp": 1794763697719
    },
    "1AMC0": {
        "examId": "1AMC0",
        "baseExamId": "1AMC0",
        "kyu": 4,
        "answers": [
            "A",
            "A",
            "B",
            "C",
            "A",
            "A",
            "D",
            "A",
            "B",
            "A"
        ],
        "studentName": "Artur Reis Ribeiro",
        "studentAbbr": "Artur Reis Ribeiro",
        "studentId": "1b03f8a0-a581-4716-a0fe-1a6d3707a193",
        "dojoName": "Rio do Ouro",
        "date": "13/12/2026",
        "timestamp": 1794763697758
    },
    "197GG": {
        "examId": "197GG",
        "baseExamId": "197GG",
        "kyu": 4,
        "answers": [
            "A",
            "A",
            "A",
            "A",
            "D",
            "D",
            "C",
            "A",
            "A",
            "A"
        ],
        "studentName": "Eduardo de Abreu Gama",
        "studentAbbr": "Eduardo A. Gama",
        "studentId": "d13445a7-3304-47da-a4d8-f3fac87427f9",
        "dojoName": "Santo Aleixo",
        "date": "13/12/2026",
        "timestamp": 1794763697795
    },
    "1A075": {
        "examId": "1A075",
        "baseExamId": "1A075",
        "kyu": 4,
        "answers": [
            "B",
            "A",
            "A",
            "C",
            "A",
            "A",
            "A",
            "D",
            "A",
            "A"
        ],
        "studentName": "Emanuelly Bastos Langa",
        "studentAbbr": "Emanuelly B. Langa",
        "studentId": "a00ea7fa-81c0-41a6-814a-8ae3d40c547c",
        "dojoName": "QG TKST ( Capela )",
        "date": "13/12/2026",
        "timestamp": 1794763697831
    },
    "1AD5C": {
        "examId": "1AD5C",
        "baseExamId": "1AD5C",
        "kyu": 4,
        "answers": [
            "A",
            "A",
            "B",
            "A",
            "C",
            "A",
            "A",
            "A",
            "B",
            "A"
        ],
        "studentName": "Maria Victória Severiano Brandão",
        "studentAbbr": "Maria V. S. Brandão",
        "studentId": "96736317-af76-4640-9cde-4ae77fb2a73a",
        "dojoName": "Santo Aleixo",
        "date": "13/12/2026",
        "timestamp": 1794763697866
    },
    "18YC0": {
        "examId": "18YC0",
        "baseExamId": "18YC0",
        "kyu": 4,
        "answers": [
            "A",
            "A",
            "B",
            "D",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A"
        ],
        "studentName": "Nathália Magalhães Proença",
        "studentAbbr": "Nathália M. Proença",
        "studentId": "44a6b4f4-f850-453a-8e84-8a2bca77d53c",
        "dojoName": "Santo Aleixo",
        "date": "13/12/2026",
        "timestamp": 1794763697905
    },
    "1AF4X": {
        "examId": "1AF4X",
        "baseExamId": "1AF4X",
        "kyu": 4,
        "answers": [
            "B",
            "A",
            "C",
            "A",
            "A",
            "D",
            "A",
            "A",
            "B",
            "A"
        ],
        "studentName": "Pietro dos Santos Henrique Januário Campista",
        "studentAbbr": "Pietro S. H. J. Campista",
        "studentId": "b736cba9-e47d-40b8-8421-9fa953931433",
        "dojoName": "QG TKST ( Capela )",
        "date": "13/12/2026",
        "timestamp": 1794763697942
    },
    "1EKGX": {
        "examId": "1EKGX",
        "baseExamId": "1EKGX",
        "kyu": 4,
        "answers": [
            "B",
            "A",
            "C",
            "A",
            "A",
            "A",
            "A",
            "A",
            "A",
            "B"
        ],
        "studentName": "Rosa Flávia Alves de Carvalho Medeiros",
        "studentAbbr": "Rosa Flávia A. Medeiros",
        "studentId": "1954623d-e088-4360-99b8-832dd00c0242",
        "dojoName": "QG TKST ( Capela )",
        "date": "13/12/2026",
        "timestamp": 1794763697978
    },
    "285JD": {
        "examId": "285JD",
        "baseExamId": "285JD",
        "kyu": 3,
        "answers": [
            "B",
            "C",
            "A",
            "A",
            "A",
            "A",
            "B",
            "A",
            "B",
            "C"
        ],
        "studentName": "Lucas Yuki Maeda Akutsu",
        "studentAbbr": "Lucas Y. M. Akutsu",
        "studentId": "c4df42d6-8e8e-435b-9e4c-c97df32f9039",
        "dojoName": "Rio do Ouro",
        "date": "13/12/2026",
        "timestamp": 1794763698014
    },
    "1VHAE": {
        "examId": "1VHAE",
        "baseExamId": "1VHAE",
        "kyu": 3,
        "answers": [
            "C",
            "B",
            "A",
            "B",
            "C",
            "C",
            "A",
            "A",
            "A",
            "A"
        ],
        "studentName": "Nicolas Pereira Martins",
        "studentAbbr": "Nicolas P. Martins",
        "studentId": "b69052d7-7850-4fe3-996e-e89227704a6f",
        "dojoName": "Rio do Ouro",
        "date": "13/12/2026",
        "timestamp": 1794763698053
    },
    "2MKH4": {
        "examId": "2MKH4",
        "baseExamId": "2MKH4",
        "kyu": 2,
        "answers": [
            "A",
            "C",
            "C",
            "A",
            "D",
            "A",
            "B",
            "B",
            "D",
            "A"
        ],
        "studentName": "Ludmila Echer Jesus",
        "studentAbbr": "Ludmila E. Jesus",
        "studentId": "ff8ae857-5edb-4e07-a3d6-b5b33f80aa75",
        "dojoName": "Rio do Ouro",
        "date": "13/12/2026",
        "timestamp": 1794763698093
    }
},

  // Busca prova gerada no armazenamento persistente ou decodifica matematicamente offline
  getSavedExamById: function(examId) {
    if (!examId) return null;
    let cleanId = String(examId).replace(/^#/, '').replace(/^C[OÓ]DIGO:?\s*/i, '').trim().toUpperCase();
    if (cleanId === '140' || cleanId === '1-40' || cleanId === '1AR4' || cleanId === 'AR40' || cleanId === '1AR0' || cleanId === '1A40' || cleanId === 'IAR40' || cleanId === '1AR4O') {
      cleanId = '1AR40';
    }
    const clean5 = cleanId.split('-')[0].replace(/[^0-9A-Z]/g, '').slice(0, 5);

    const hasFullQ = (rec) => Boolean(rec && Array.isArray(rec.questions) && rec.questions.length > 0);
    const mergeSheetRec = (base, extra) => {
      if (!base) return extra || null;
      if (!extra) return base;
      const merged = { ...base, ...extra };
      if (!hasFullQ(extra) && hasFullQ(base)) merged.questions = base.questions;
      if (!extra.studentName && base.studentName) merged.studentName = base.studentName;
      if (!extra.studentAbbr && base.studentAbbr) merged.studentAbbr = base.studentAbbr;
      if (!extra.studentId && base.studentId) merged.studentId = base.studentId;
      if (!extra.dojoName && base.dojoName) merged.dojoName = base.dojoName;
      return merged;
    };

    let bestMatch = null;
    const absorbMatch = (cand) => {
      if (cand) bestMatch = mergeSheetRec(bestMatch, cand);
    };

    if (this.KNOWN_EXAMS) {
      let knownRec = this.KNOWN_EXAMS[clean5] || this.KNOWN_EXAMS[cleanId] || null;
      if (!knownRec) {
        const matchKey = Object.keys(this.KNOWN_EXAMS).find(k => {
          const ku = k.trim().toUpperCase();
          return ku === clean5 || ku === cleanId || ku.startsWith(clean5 + '-');
        });
        if (matchKey) knownRec = this.KNOWN_EXAMS[matchKey];
      }
      absorbMatch(knownRec);
    }

    try {
      const store = JSON.parse(localStorage.getItem('tkst_generated_exams') || '{}');
      let storeRec = store[clean5] || store[cleanId] || null;
      if (!storeRec) {
        const foundKey = Object.keys(store).find(k => {
          const ku = k.trim().toUpperCase();
          return ku === clean5 || ku === cleanId || ku.startsWith(clean5 + '-');
        });
        if (foundKey) storeRec = store[foundKey];
      }
      absorbMatch(storeRec);
    } catch(e) {}

    try {
      if (window.TKST_GENERATED_EXAMS_CACHE) {
        let cacheRec = window.TKST_GENERATED_EXAMS_CACHE[clean5] || window.TKST_GENERATED_EXAMS_CACHE[cleanId] || null;
        if (!cacheRec) {
          const cacheKey = Object.keys(window.TKST_GENERATED_EXAMS_CACHE).find(k => {
            const ku = k.trim().toUpperCase();
            return ku === clean5 || ku === cleanId || ku.startsWith(clean5 + '-');
          });
          if (cacheKey) cacheRec = window.TKST_GENERATED_EXAMS_CACHE[cacheKey];
        }
        absorbMatch(cacheRec);
      }
    } catch(e) {}

    try {
      if (window.TKST_AUTH && typeof window.TKST_AUTH.getGeneratedExam === 'function') {
        const fromAuth = window.TKST_AUTH.getGeneratedExam(clean5) || window.TKST_AUTH.getGeneratedExam(cleanId);
        absorbMatch(fromAuth);
      }
    } catch(e) {}

    if (bestMatch) return bestMatch;

    // Decodificação matemática instantânea (sem internet / gerada em outro computador)
    const decoded = this.decodeCompactExamCode(clean5);
    if (decoded && Array.isArray(decoded.answers) && decoded.answers.length === 10) {
      return {
        kyu: decoded.kyu,
        examId: clean5,
        baseExamId: clean5,
        studentName: '',
        studentAbbr: '',
        studentId: '',
        answers: decoded.answers,
        date: new Date().toLocaleDateString('pt-BR'),
        timestamp: Date.now(),
        _isMathFallback: true
      };
    }
    return null;
  },

  getExamData: function(kyu) {
    return window.TKST_OFFICIAL_EXAMS[kyu] || window.TKST_OFFICIAL_EXAMS[6];
  },

  // Filtra e elimina TERMINANTEMENTE questões de contagem de números em japonês
  isCountingQuestion: function(q) {
    if (!q) return false;
    if (q.type === 'count_grid_2col') return true;
    const text = ((q.question || q.title || '') + ' ' + (q.explanation || '')).toLowerCase();
    if (text.includes('contagem')) return true;
    if (text.includes('conte de') || text.includes('contar de') || text.includes('contar em') || text.includes('como se conta')) return true;
    if (/cont(e|ar|agem)/i.test(text)) return true;
    if (/\b\d+\s*a\s*\d+\b/.test(text)) return true; // ex: 1 a 10, 11 a 20, 21 a 30...
    if (/n[úu]meros de \d+ a \d+/i.test(text)) return true;
    if (/n[úu]mero.*japon[êe]s/i.test(text)) return true;

    // Também verifica nas opções para ter certeza absoluta
    if (Array.isArray(q.options)) {
      const optsText = q.options.map(o => (typeof o === 'string' ? o : (o.text || ''))).join(' ').toLowerCase();
      if (optsText.includes('ichi, ni, san') || optsText.includes('ichi, ni') || optsText.includes('ju-ichi') || optsText.includes('yon, go, roku') || optsText.includes('shichi, hachi') || optsText.includes('ni-ju, san-ju')) {
        return true;
      }
    }
    return false;
  },

  // Extrai assinatura conceitual da resposta para evitar repetições na mesma prova
  getAnswerSignature: function(ans) {
    if (!ans) return '';
    let str = String(ans).toLowerCase().trim();
    str = str.replace(/\(.*?\)/g, '').trim();
    str = str.replace(/[.,\/#!$%\^&\*;:{}=\-_`~]/g, ' ').replace(/\s+/g, ' ').trim();

    const mainKeywords = [
      'heian shodan', 'heian nidan', 'heian sandan', 'heian yondan', 'heian godan', 'tekki shodan', 'bassai dai', 'kanku dai', 'jion', 'empi', 'sochin',
      'zenkutsu', 'kokutsu', 'kiba dachi', 'fudo dachi', 'sanchin', 'hangetsu', 'kosa dachi', 'heisoku', 'musubi',
      'nukite', 'uraken', 'tetsui', 'empi uchi', 'hiji', 'shuto uke', 'gedan barai', 'age uke', 'soto uke', 'uchi uke', 'morote uke', 'kakiwake', 'juji uke', 'osae uke', 'kosa uke', 'manji uke',
      'mae geri', 'mawashi geri', 'yoko geri', 'ushiro geri', 'mikazuki', 'hiza geri', 'ura mawashi',
      'oi tsuki', 'gyaku tsuki', 'kizami', 'sanbon tsuki', 'ren zuki', 'uraken uchi', 'teisho', 'haito',
      'dojo kun', 'gichin funakoshi', 'kiai', 'kime', 'zanshin', 'bunkai', 'embusen', 'kara te'
    ];

    for (const kw of mainKeywords) {
      if (str.includes(kw)) {
        return kw;
      }
    }

    const words = str.split(' ').filter(w => w.length > 2);
    return words.slice(0, 3).join(' ');
  },

  // Mapeia o Exame Selecionado para a graduação correspondente no Banco de Questões (Regra estrita do Sensei)
  // - Branca para Amarela: questões do 6º Kyu do simulado
  // - Amarela para Vermelha: questões do 5º Kyu do simulado
  // - Vermelha para Laranja: questões do 4º Kyu do simulado
  // - Laranja para Verde: questões do 3º Kyu do simulado
  // - Verde para Roxa: questões do 2º Kyu do simulado
  // - Roxa para Marrom: questões do 1º Kyu do simulado
  // - Marrom para Preta (Shodan): questões do 0 (Shodan) do simulado
  // - Shodan para Nidan: questões do -1 do simulado
  // - Nidan para Sandan: questões do -2 do simulado
  getQuizBankKyuForExam: function(examKey) {
    const map = {
      '6': 6,   // Exame Branca para Amarela -> 6º Kyu
      '5': 5,   // Exame Amarela para Vermelha -> 5º Kyu
      '4': 4,   // Exame Vermelha para Laranja -> 4º Kyu
      '3': 3,   // Exame Laranja para Verde -> 3º Kyu
      '2': 2,   // Exame Verde para Roxa -> 2º Kyu
      '1': 1,   // Exame Roxa para Marrom -> 1º Kyu
      '0': 0,   // Exame Marrom para Shodan -> Shodan (0)
      '-1': -1, // Exame Shodan para Nidan -> Nidan (-1)
      '-2': -2  // Exame Nidan para Sandan -> Sandan (-2)
    };
    return map[String(examKey)] !== undefined ? map[String(examKey)] : Number(examKey);
  },

  // Obtém as 10 questões oficiais da faixa a partir do banco de questões do simulado
  // Segue estritamente a ordem oficial do simulado, sem misturar faixas e sem alterar alternativas
  getRandomQuizQuestionsForKyu: function(kyu, count = 10) {
    const rawAll = (window.TKST_AUTH && window.TKST_AUTH.getCustomQuizBank()) || window.TKST_DEFAULT_QUIZ_BANK || [];
    // Filtra sumariamente qualquer questão de contagem ou questão sem alternativas válidas
    const all = rawAll.filter(q => q && !this.isCountingQuestion(q) && q.options && q.options.length >= 2);
    const targetKyu = this.getQuizBankKyuForExam(kyu);

    // Filtra EXCLUSIVAMENTE as questões da graduação solicitada pelo Sensei para o gerador de provas
    let pool = all.filter(q => {
      const qKyu = Number(q.kyuNumber !== undefined ? q.kyuNumber : (q.kyu !== undefined ? q.kyu : 6));
      return (targetKyu === 6) ? (qKyu === 6 || qKyu === 7) : (qKyu === targetKyu);
    });

    // Fallback de segurança se o banco da faixa estiver vazio
    if (pool.length === 0) {
      pool = all.filter(q => (q.kyuNumber !== undefined || q.kyu !== undefined));
    }

    // Deduplica por ID e texto único
    const uniquePool = [];
    const seenQuestionKeys = new Set();
    for (const q of pool) {
      const qKey = (q.id ? String(q.id).trim() : '') + '::' + String(q.question || '').toLowerCase().trim();
      if (!seenQuestionKeys.has(qKey)) {
        seenQuestionKeys.add(qKey);
        uniquePool.push(q);
      }
    }

    // Embaralha aleatoriamente as questões daquela graduação (Fisher-Yates) para garantir provas dinâmicas e diferentes
    const shuffledPool = [...uniquePool];
    for (let i = shuffledPool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffledPool[i], shuffledPool[j]] = [shuffledPool[j], shuffledPool[i]];
    }

    // Seleciona as 10 questões sorteadas. Elas receberão numeração sequencial crescente de 1 a 10 na prova,
    // enquanto as alternativas [A, B, C, D] de cada questão mantêm a ordem e gabarito originais do simulado.
    const selected = [];
    for (const q of shuffledPool) {
      const qClone = JSON.parse(JSON.stringify(q));
      selected.push(qClone);
      if (selected.length >= count) break;
    }

    // Garantia de 10 questões: se faltar por algum motivo, completa com o restante do banco
    if (selected.length < count) {
      const selectedIds = new Set(selected.map(s => s.id));
      for (const q of all) {
        if (!selectedIds.has(q.id)) {
          selectedIds.add(q.id);
          selected.push(JSON.parse(JSON.stringify(q)));
          if (selected.length >= count) break;
        }
      }
    }

    return selected.slice(0, count).map(q => this.sanitizeQuestionObject(q));
  },

  // Gera HTML da Folha 1 (Prova de Múltipla Escolha com Cartão de Respostas no Cabeçalho)
  buildQuizExamSheetHtml: function(kyu, questions, options = {}) {
    const exam = this.getExamData(kyu);
    let dateStr = options.date;
    if (!dateStr || dateStr.includes('_____')) {
      if (typeof window !== 'undefined' && window.TKST_APP && typeof window.TKST_APP.getDojobookExamDateFormatted === 'function') {
        dateStr = window.TKST_APP.getDojobookExamDateFormatted(options);
      } else {
        dateStr = "13/12/2026";
      }
    }
    const rawStudentName = this.sanitizePtBrText(options.studentName || options.name || "");
    const studentName = this.abbreviateStudentNamePtBr(rawStudentName, 24);
    const dojoName = this.sanitizePtBrText(options.dojoName || options.dojo || "");
    const studentId = options.studentId || options.id || '';

    const sanitizedQuestions = (questions || []).map(q => this.sanitizeQuestionObject(q));
    const compactQuestions = sanitizedQuestions.map(q => ({
      id: q.id || '',
      question: q.question || q.title || '',
      options: Array.isArray(q.options) ? q.options.slice(0, 4) : [],
      correctIndex: Number(q.correctIndex || 0),
      image: (typeof q.image === 'string' && !q.image.startsWith('data:') && q.image.length < 1000)
        ? q.image
        : ((typeof q.fallbackImage === 'string' && !q.fallbackImage.startsWith('data:') && q.fallbackImage.length < 1000) ? q.fallbackImage : '')
    }));
    const answerLetters = sanitizedQuestions.map(q => String.fromCharCode(65 + (q.correctIndex || 0)));
    const compactCode = this.encodeCompactExamCode(kyu, answerLetters);

    // Código da prova: estritamente 5 caracteres alfanuméricos (ex: 19EKS ou 18ZK4)
    const examId = compactCode;

    // Registra a prova gerada no armazenamento persistente do Sensei para conferência imediata e offline
    try {
      const store = JSON.parse(localStorage.getItem('tkst_generated_exams') || '{}');
      const existingRecord = store[compactCode]
        || (window.TKST_GENERATED_EXAMS_CACHE && window.TKST_GENERATED_EXAMS_CACHE[compactCode]);

      const effectiveStudentName = rawStudentName || (existingRecord && existingRecord.studentName) || "";
      const effectiveStudentAbbr = studentName || (existingRecord && existingRecord.studentAbbr) || effectiveStudentName;
      const effectiveStudentId = studentId || (existingRecord && existingRecord.studentId) || "";
      const effectiveDojoName = dojoName || (existingRecord && existingRecord.dojoName) || "";
      const effectiveQuestions = compactQuestions.length > 0
        ? compactQuestions
        : ((existingRecord && Array.isArray(existingRecord.questions)) ? existingRecord.questions : []);

      const examRecord = {
        kyu: Number(kyu),
        examId: compactCode,
        baseExamId: compactCode,
        answers: answerLetters,
        questions: effectiveQuestions,
        date: dateStr,
        studentName: effectiveStudentName,
        studentAbbr: effectiveStudentAbbr,
        studentId: effectiveStudentId,
        dojoName: effectiveDojoName,
        timestamp: Date.now()
      };
      store[compactCode] = examRecord;
      store[compactCode.toUpperCase()] = examRecord;
      const keys = Object.keys(store);
      if (keys.length > 300) {
        delete store[keys[0]];
      }
      localStorage.setItem('tkst_generated_exams', JSON.stringify(store));
      if (!window.TKST_GENERATED_EXAMS_CACHE) window.TKST_GENERATED_EXAMS_CACHE = {};
      window.TKST_GENERATED_EXAMS_CACHE[compactCode] = examRecord;
      if (window.TKST_AUTH && typeof window.TKST_AUTH.broadcastGeneratedExam === 'function') {
        window.TKST_AUTH.broadcastGeneratedExam(examRecord);
      }
    } catch(e) {}
    const renderOmrRow = (qNum) => {
      const numStr = String(qNum).padStart(2, '0');
      return `
        <div class="exam-omr-row">
          <span class="omr-q-num">${numStr}</span>
          <div class="omr-sq-group">
            <span class="omr-sq">A</span>
            <span class="omr-sq">B</span>
            <span class="omr-sq">C</span>
            <span class="omr-sq">D</span>
          </div>
        </div>
      `;
    };

    const omrCol1 = [1, 2, 3, 4, 5].map(renderOmrRow).join('');
    const omrCol2 = [6, 7, 8, 9, 10].map(renderOmrRow).join('');

    const renderSingleQuestion = (q, idx) => {
      const qNum = idx + 1;
      const qText = this.sanitizePtBrText(q.question);
      const optionsHtml = (q.options || []).map((opt, optIdx) => {
        const letter = String.fromCharCode(65 + optIdx);
        const optText = this.sanitizePtBrText(opt);
        return `
          <div class="exam-mcq-option">
            <span class="exam-mcq-letter">(${letter})</span>
            <span class="exam-mcq-opt-text">${optText}</span>
          </div>
        `;
      }).join('');

      const imgSrc = q.image || q.fallbackImage;

      if (imgSrc) {
        return `
          <div class="exam-vertical-q-item exam-portrait-q-card exam-landscape-q-card">
            <div class="exam-q-title-row">
              <span class="exam-q-number">${qNum}.</span> ${qText}
            </div>
            <div class="exam-q-side-row">
              <div class="exam-mcq-options-col">
                ${optionsHtml}
              </div>
              <div class="exam-q-img-wrap">
                <img src="${imgSrc}" alt="Ilustração Técnica" class="exam-side-img" onerror="this.style.display='none'">
              </div>
            </div>
          </div>
        `;
      }

      // Questão sem imagem (100% da largura da coluna)
      const cardClass = "exam-vertical-q-item exam-portrait-q-card exam-landscape-q-card";

      return `
        <div class="${cardClass}">
          <div class="exam-q-title-row">
            <span class="exam-q-number">${qNum}.</span> ${qText}
          </div>
          <div class="exam-mcq-options-col">
            ${optionsHtml}
          </div>
        </div>
      `;
    };

    const col1Questions = sanitizedQuestions.slice(0, 5).map((q, idx) => renderSingleQuestion(q, idx)).join('');
    const col2Questions = sanitizedQuestions.slice(5, 10).map((q, idx) => renderSingleQuestion(q, idx + 5)).join('');

    return `
      <div class="exam-sheet-a4 single-page-a4 exam-sheet-page1 exam-portrait-sheet">
        <!-- MARCA D'ÁGUA CENTRAL DA FOLHA -->
        <img src="assets/images/logo-tkst.png" alt="" class="exam-sheet-watermark">

        <!-- CABEÇALHO OFICIAL: LOGO, DESCRIÇÃO, DADOS DO ALUNO E CÓDIGO DA PROVA -->
        <div class="exam-portrait-header">
          <!-- 1. LADO ESQUERDO: LOGO, DESCRIÇÃO, IDENTIFICAÇÃO DO ALUNO COM DATA E CÓDIGO -->
          <div class="exam-header-left">
            <div class="exam-header-brand-wrap">
              <div class="exam-header-brand-center">
                <img src="assets/images/logo-header-tkst.png" alt="TRADICIONAL KARATE-DO SHOTOKAN TSUYOI" class="exam-portrait-logo">
                <div class="exam-portrait-desc">
                  Avaliação Teórica: ${exam.fromBeltWithKyu} para ${exam.toBeltWithKyu}
                </div>
              </div>
            </div>

            <!-- IDENTIFICAÇÃO DO ALUNO (NOME, DOJÔ E DATA LADO A LADO) -->
            <div class="exam-portrait-student-line">
              <div class="exam-field-name"><strong>Nome:</strong> <span class="exam-field-line-name" title="${rawStudentName || ''}">${studentName || ''}</span></div>
              <div class="exam-field-dojo"><strong>Dojô:</strong> <span class="exam-field-line-dojo" title="${dojoName || ''}">${dojoName || ''}</span></div>
              <div class="exam-field-date"><strong>Data:</strong> <span class="exam-field-line-date" style="font-weight: 800; color: #0F172A;">${dateStr}</span></div>
            </div>

            <!-- CÓDIGO DA PROVA DESTACADO (EXATAMENTE 5 CARACTERES) E INSTRUÇÃO -->
            <div class="exam-header-code-row">
              <div class="exam-code-badge" style="background: #000000 !important; color: #FFFFFF !important; padding: 4px 14px !important; border-radius: 6px !important; display: inline-flex !important; align-items: center !important; gap: 8px !important; border: 2px solid #000000 !important;">
                <span class="exam-code-lbl" style="font-size: 9pt !important; font-weight: 900 !important; color: #F5BE00 !important; letter-spacing: 1px !important; text-transform: uppercase !important;">CÓDIGO:</span>
                <span class="exam-code-val" style="font-size: 20pt !important; font-weight: 900 !important; color: #FFFFFF !important; letter-spacing: 3px !important; font-family: 'Consolas', 'Courier New', monospace, sans-serif !important; line-height: 1 !important;">${compactCode}</span>
              </div>
              <div class="exam-instruction-tag">
                ✏️ <strong>Atenção Aluno:</strong> Transfira suas respostas marcando totalmente o quadradinho no <strong>Cartão de Respostas ao lado</strong>.
              </div>
            </div>
          </div>

          <!-- 2. LADO DIREITO: CARTÃO OFICIAL DE RESPOSTAS (GABARITO OMR COM NOTA INTEGRADA) -->
          <div class="exam-header-omr-card">
            <div class="exam-omr-header-bar">
              <div class="exam-omr-title-wrap">
                <span class="exam-omr-title">📋 CARTÃO DE RESPOSTAS</span>
                <span class="exam-omr-sub">Pinte [ ■ ]</span>
              </div>
              <div class="exam-omr-grade-box">
                <span class="exam-omr-grade-lbl">NOTA:</span>
                <span class="exam-omr-grade-val">_____ / 10,0</span>
              </div>
            </div>
            <div class="exam-omr-grid-2col">
              <div class="exam-omr-col">
                ${omrCol1}
              </div>
              <div class="exam-omr-col">
                ${omrCol2}
              </div>
            </div>
          </div>
        </div>

        <!-- 10 QUESTÕES EM 2 COLUNAS (MODO RETRATO - ESPAÇO AMPLO TOTAL, SEM CORTES) -->
        <div class="exam-portrait-grid-2col">
          <div class="exam-portrait-col">
            ${col1Questions}
          </div>
          <div class="exam-portrait-col">
            ${col2Questions}
          </div>
        </div>
      </div>
    `;
  },

  // Gera HTML da Folha 2 (Gabarito Oficial do Sensei correspondente às 10 questões geradas)
  buildQuizAnswerKeySheetHtml: function(kyu, questions) {
    const exam = this.getExamData(kyu);

    const summaryPillsHtml = questions.map((q, idx) => {
      const letter = String.fromCharCode(65 + (q.correctIndex || 0));
      return `
        <div class="exam-key-pill">
          <span class="exam-key-pill-num">Q${idx + 1}:</span>
          <span class="exam-key-pill-val">${letter}</span>
        </div>
      `;
    }).join('');

    const renderKeyCard = (q, idx) => {
      const letter = String.fromCharCode(65 + (q.correctIndex || 0));
      const correctText = (q.options && q.options[q.correctIndex]) || (q.options && q.options[0]) || '';
      return `
        <div class="exam-key-card">
          <div class="exam-key-card-header">
            <span class="exam-key-q-num">Questão ${idx + 1}</span>
            <span class="exam-key-correct-badge">Gabarito: [ ${letter} ]</span>
          </div>
          <div style="font-size: 8.8pt; color: #334155; margin-bottom: 2px;"><strong>Pergunta:</strong> ${q.question}</div>
          <div class="exam-key-answer-box"><strong>Resposta Correta:</strong> (${letter}) ${correctText}</div>
          ${q.explanation ? `<div class="exam-key-expl-box">${q.explanation}</div>` : ''}
        </div>
      `;
    };

    const col1Keys = questions.slice(0, 5).map((q, idx) => renderKeyCard(q, idx)).join('');
    const col2Keys = questions.slice(5, 10).map((q, idx) => renderKeyCard(q, idx + 5)).join('');

    return `
      <div class="exam-sheet-a4 single-page-a4 exam-sheet-page2 exam-landscape-sheet">
        <!-- MARCA D'ÁGUA CENTRAL DA FOLHA -->
        <img src="assets/images/logo-tkst.png" alt="" class="exam-sheet-watermark">

        <!-- HEADER DO GABARITO EM LINHA -->
        <div class="exam-landscape-top-bar" style="border-bottom: 2px solid #059669; padding-bottom: 3px;">
          <div class="exam-landscape-header-col" style="flex: 1.4;">
            <img src="assets/images/logo-header-tkst.png" alt="TRADICIONAL KARATE-DO SHOTOKAN TSUYOI" class="exam-landscape-logo">
            <div class="exam-clean-subtitle" style="color: #065F46; font-size: 10pt; font-weight: 800;">GABARITO: ${exam.fromBeltWithKyu} para ${exam.toBeltWithKyu}</div>
          </div>
          <div style="flex: 1; background: #F0FDF4; border: 1.5px solid #86EFAC; padding: 4px 8px; border-radius: 4px; font-size: 8pt; color: #166534; display: flex; flex-direction: column; justify-content: center; text-align: center;">
            <span><strong>Critério:</strong> 1,0 ponto por questão (Total: 10,0).</span>
            <span style="font-weight: 800; color: #065F46;">FOLHA DE CORREÇÃO DO SENSEI</span>
          </div>
        </div>

        <!-- RESUMO EM PÍLULAS (10 RESPOSTAS RÁPIDAS) -->
        <div class="exam-key-summary-grid" style="margin-top: 4px; margin-bottom: 6px;">
          ${summaryPillsHtml}
        </div>

        <!-- DETALHAMENTO EM 2 COLUNAS -->
        <div class="exam-landscape-grid-2col">
          <div class="exam-landscape-col">
            ${col1Keys}
          </div>
          <div class="exam-landscape-col">
            ${col2Keys}
          </div>
        </div>
      </div>
    `;
  },

  // Gera a Prova em Folha Única A4 (com QR Code de Correção Rápida pelo App)
  buildQuizExamWithKeyHtml: function(kyu, questions = null, options = {}) {
    const activeQuestions = questions || this.getRandomQuizQuestionsForKyu(kyu, 10);
    const page1Html = this.buildQuizExamSheetHtml(kyu, activeQuestions, options);

    return `
      <div class="exam-print-bundle">
        <div class="exam-page-break-wrapper single-page-wrapper" style="page-break-after: avoid !important; break-after: avoid !important; page-break-inside: avoid !important;">
          ${page1Html}
        </div>
      </div>
    `;
  },

  // Renderiza uma lista de questões dissertativas (sem contagem)
  renderDissertativeQuestions: function(questions) {
    return questions.filter(q => !this.isCountingQuestion(q)).map(q => {
      let bodyHtml = '';

      if (q.type === 'lines') {
        const lines = Array(q.linesCount || 1).fill('<div class="exam-print-line"></div>').join('');
        bodyHtml = `<div class="exam-print-lines-box"><span class="exam-r-prefix">R.:</span> ${lines}</div>`;
      } else if (q.type === 'essay') {
        const lines = Array(q.linesCount || 2).fill('<div class="exam-print-line"></div>').join('');
        bodyHtml = `<div class="exam-print-lines-box"><span class="exam-r-prefix">R.:</span> ${lines}</div>`;
      } else if (q.type === 'image_fields') {
        const imgSrc = q.image || q.fallbackImage;
        const fieldsHtml = q.fields.map(f => `
          <div class="exam-print-field-row">
            <span class="exam-print-field-label">${f.label}</span>
            <div class="exam-print-line" style="flex: 1;"></div>
          </div>
        `).join('');

        bodyHtml = `
          <div class="exam-q-side-row">
            <div class="exam-q-img-wrap">
              <img src="${imgSrc}" alt="Técnica" class="exam-side-img" onerror="this.src='${q.fallbackImage}'">
            </div>
            <div class="exam-q-fields-wrap">
              ${fieldsHtml}
            </div>
          </div>
        `;
      } else if (q.type === 'image_lines') {
        const imgSrc = q.image || q.fallbackImage;
        const lines = Array(q.linesCount || 1).fill('<div class="exam-print-line"></div>').join('');

        bodyHtml = `
          <div class="exam-q-side-row">
            <div class="exam-q-img-wrap">
              <img src="${imgSrc}" alt="Técnica" class="exam-side-img" onerror="this.src='${q.fallbackImage}'">
            </div>
            <div class="exam-q-fields-wrap">
              <div class="exam-print-field-row">
                <span class="exam-print-field-label">R.:</span>
                ${lines}
              </div>
            </div>
          </div>
        `;
      }

      return `
        <div class="exam-vertical-q-item">
          <div class="exam-q-title-row">
            <strong>${q.num}.</strong> ${q.title}
          </div>
          ${bodyHtml}
        </div>
      `;
    }).join('');
  },

  // Gera HTML da Prova Oficial Dissertativa Vertical com Gabarito na Folha 2
  buildOfficialExamHtml: function(kyu, options = {}) {
    const exam = this.getExamData(kyu);
    const dateStr = options.date || "_____/_____/2026";
    const rawQuestions = exam.questions || [...(exam.leftQuestions || []), ...(exam.rightQuestions || [])];
    const questions = rawQuestions.filter(q => !this.isCountingQuestion(q));
    const questionsHtml = this.renderDissertativeQuestions(questions);

    const page1Html = `
      <div class="exam-sheet-a4 single-page-a4 exam-sheet-page1">
        <!-- MARCA D'ÁGUA CENTRAL DA FOLHA -->
        <img src="assets/images/logo-tkst.png" alt="" class="exam-sheet-watermark">

        <!-- HEADER OFICIAL COM LOGO CENTRALIZADA E TÍTULO SOLICITADO -->
        <div class="exam-clean-header">
          <img src="assets/images/logo-header-tkst.png" alt="TRADICIONAL KARATE-DO SHOTOKAN TSUYOI" class="exam-main-header-logo">
          <div class="exam-clean-title">Avaliação teórica</div>
          <div class="exam-clean-subtitle">${exam.fromBeltWithKyu} para ${exam.toBeltWithKyu}</div>
        </div>

        <!-- QUADRO DE DADOS DO ALUNO E CITAÇÃO FUNAKOSHI -->
        <div class="exam-top-info-quote-row">
          <div class="exam-print-student-box">
            <div class="exam-print-row">
              <div style="flex: 2.2;"><strong>Aluno(a):</strong> __________________________________________________</div>
              <div style="flex: 1.1;"><strong>Dojô:</strong> ________________________</div>
            </div>
            <div class="exam-print-row" style="margin-top: 4px;">
              <div style="flex: 1.2;"><strong>Data:</strong> ${dateStr}</div>
              <div style="flex: 1.1; text-align: right;"><strong>Nota:</strong> _____ / 10,0</div>
            </div>
          </div>
          <div class="exam-header-quote-card">
            <div class="exam-quote-body">“O objetivo final do Karatê não está na vitória ou na derrota, mas na perfeição do caráter de seus participantes.”</div>
            <div class="exam-quote-author">— Mestre Gichin Funakoshi</div>
          </div>
        </div>

        <!-- QUESTÕES VERTICAIS (UMA EMBAIXO DA OUTRA) -->
        <div class="exam-vertical-questions-flow">
          ${questionsHtml}
        </div>
      </div>
    `;

    // Gabarito Dissertativo Folha 2
    const itemsHtml = questions.map(q => {
      let expectedHtml = '';
      if (q.type === 'image_fields') {
        expectedHtml = q.fields.map(f => `<span><strong>${f.label}</strong> ${f.expected}</span>`).join(' | ');
      } else {
        expectedHtml = `<span>${(q.expectedAnswer || '').replace(/\n/g, ' ')}</span>`;
      }

      return `
        <div class="exam-key-card">
          <div class="exam-key-card-header">
            <span class="exam-key-q-num">Q${q.num}.</span>
            <span class="exam-key-q-title">${q.title}</span>
            <span style="font-size: 8pt; font-weight: 800; color: #059669;">1,0 pt</span>
          </div>
          <div class="exam-key-answer-box">
            <strong>Resposta Esperada:</strong> ${expectedHtml}
          </div>
        </div>
      `;
    }).join('');

    const page2Html = `
      <div class="exam-sheet-a4 single-page-a4 exam-sheet-page2">
        <!-- MARCA D'ÁGUA CENTRAL DA FOLHA -->
        <img src="assets/images/logo-tkst.png" alt="" class="exam-sheet-watermark">

        <div class="exam-clean-header" style="border-bottom: 2px solid #059669; padding-bottom: 4px;">
          <img src="assets/images/logo-header-tkst.png" alt="TKST" class="exam-main-header-logo">
          <div class="exam-clean-title" style="color: #059669;">FOLHA DE CORREÇÃO DO SENSEI (GABARITO OFICIAL)</div>
          <div class="exam-clean-subtitle" style="color: #065F46;">${exam.fromBeltWithKyu} para ${exam.toBeltWithKyu}</div>
        </div>

        <div style="background: #F0FDF4; border: 1.5px solid #86EFAC; padding: 4px 8px; border-radius: 4px; margin-bottom: 8px; font-size: 8.5pt; color: #166534;">
          <strong>Critério:</strong> Cada questão possui valor de 1,0 ponto (Total = 10,0 pontos). Pontuar integralmente respostas com grafia aproximada ou terminologia técnica correta.
        </div>

        <div style="margin-top: 4px; display: flex; flex-direction: column; gap: 4.5px;">
          ${itemsHtml}
        </div>
      </div>
    `;

    return `
      <div class="exam-print-bundle">
        <div class="exam-page-break-wrapper">
          ${page1Html}
        </div>
        <div class="exam-page-break-wrapper">
          ${page2Html}
        </div>
      </div>
    `;
  },

  // Gera o Gabarito Mestre Geral Unificado de TODAS as Faixas
  buildMasterAnswerKeyHtml: function() {
    const kyuKeys = [6, 5, 4, 3, 2, 1, 0, -1, -2];

    const sectionsHtml = kyuKeys.map(kyu => {
      const exam = this.getExamData(kyu);
      const rawQuestions = exam.questions || [...(exam.leftQuestions || []), ...(exam.rightQuestions || [])];
      const questions = rawQuestions.filter(q => !this.isCountingQuestion(q));

      const rowsHtml = questions.map(q => {
        let resp = q.expectedAnswer || '';
        if (q.type === 'image_fields') {
          resp = q.fields.map(f => `${f.label} ${f.expected}`).join(' | ');
        }
        return `
          <tr>
            <td style="font-weight: 900; width: 32px; text-align: center; padding: 4px 5px; font-size: 8pt;">Q${q.num}</td>
            <td style="font-size: 8pt; width: 38%; padding: 4px 5px;"><strong>${q.title}</strong></td>
            <td style="font-size: 8pt; color: #065F46; font-weight: 600; padding: 4px 5px;">${resp}</td>
          </tr>
        `;
      }).join('');

      return `
        <div style="page-break-inside: avoid; margin-bottom: 12px; border: 1px solid #CBD5E1; border-radius: 4px; overflow: hidden;">
          <div style="background: ${exam.headerColor || '#1E293B'}; color: #FFF; padding: 4px 10px; font-weight: 800; font-size: 8.5pt; display: flex; justify-content: space-between; align-items: center;">
            <span>🥋 Avaliação teórica — ${exam.fromBeltWithKyu} para ${exam.toBeltWithKyu}</span>
            <span style="font-size: 7.5pt; background: rgba(255,255,255,0.2); padding: 1px 6px; border-radius: 3px;">Kata: ${exam.kataName}</span>
          </div>
          <table class="exam-master-key-table">
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
        </div>
      `;
    }).join('');

    return `
      <div class="exam-sheet-a4">
        <!-- MARCA D'ÁGUA CENTRAL DA FOLHA -->
        <img src="assets/images/logo-tkst.png" alt="" class="exam-sheet-watermark">

        <div class="exam-clean-header" style="border-bottom: 2px solid #D97706; padding-bottom: 6px; margin-bottom: 8px;">
          <img src="assets/images/logo-header-tkst.png" alt="TKST" class="exam-main-header-logo">
          <div class="exam-clean-title" style="color: #B45309;">GABARITO MESTRE GERAL — TODAS AS FAIXAS (6º KYU AO 3º DAN)</div>
        </div>

        <div style="margin-top: 8px;">
          ${sectionsHtml}
        </div>
      </div>
    `;
  },

  // Gera o Caderno Completo com Todas as Provas em Sequência
  buildAllExamsHtml: function(format = 'quiz', options = {}) {
    const kyuKeys = [6, 5, 4, 3, 2, 1, 0, -1, -2];
    return kyuKeys.map(kyu => {
      const content = this.buildQuizExamWithKeyHtml(kyu, null, options);
      return `<div class="exam-page-break-wrapper">${content}</div>`;
    }).join('');
  },

  // Gera o Caderno de Provas Nominais em Lote para Todos os Alunos Inscritos no Exame de Kyu
  buildBatchCandidateExamsHtml: function(candidateList = []) {
    if (!Array.isArray(candidateList) || candidateList.length === 0) return '';
    // Ordenação Oficial: 1º por Graduação (Amarela 6º Kyu até Faixa Preta), 2º por Ordem Alfabética (A a Z)
    const sortedList = [...candidateList].sort((a, b) => {
      const kyuA = (typeof a.targetKyu === 'number') ? a.targetKyu : 6;
      const kyuB = (typeof b.targetKyu === 'number') ? b.targetKyu : 6;
      if (kyuB !== kyuA) return kyuB - kyuA; // Ordem progressiva de Kyus: 6, 5, 4, 3, 2, 1, 0, -1, -2
      const nameA = String(a.nome || a.studentName || '');
      const nameB = String(b.nome || b.studentName || '');
      return nameA.localeCompare(nameB, 'pt-BR', { sensitivity: 'base' });
    });

    return sortedList.map((cand, idx) => {
      const kyu = (typeof cand.targetKyu === 'number') ? cand.targetKyu : 6;
      const questions = this.getRandomQuizQuestionsForKyu(kyu, 10);
      const studentOptions = {
        studentName: cand.nome,
        studentId: cand.id,
        dojoName: cand.dojo_nome || 'TKST',
        date: cand.date || '13/12/2026'
      };
      const pageHtml = this.buildQuizExamSheetHtml(kyu, questions, studentOptions);
      const isLast = idx === sortedList.length - 1;
      return `
        <div class="exam-batch-student-page single-student-exam-sheet" style="page-break-before: auto !important; break-before: auto !important; ${isLast ? 'page-break-after: auto !important; break-after: auto !important;' : 'page-break-after: always !important; break-after: page !important;'} page-break-inside: avoid !important; break-inside: avoid !important; margin: 0; padding: 0; display: block; clear: both;">
          <div class="exam-print-bundle">
            <div class="single-page-wrapper" style="page-break-inside: avoid !important;">
              ${pageHtml}
            </div>
          </div>
        </div>
      `;
    }).join('');
  },

  // CSS de Impressão Direta A4 / Carta (Modo Retrato / 2 Colunas / Folha Única)
  getPrintStyles: function() {
    return `
      @page {
        size: A4 portrait;
        margin: 2.5mm 4mm 2.5mm 4mm;
      }
      * {
        box-sizing: border-box;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
        color-adjust: exact !important;
      }
      body {
        margin: 0;
        padding: 0;
        font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Arial, sans-serif;
        color: #0F172A;
        background: #FFF;
        font-size: 8.5pt;
        line-height: 1.25;
      }
      .exam-sheet-a4 {
        position: relative !important;
        width: 100% !important;
        max-width: 202mm !important;
        margin: 0 auto !important;
        padding: 1mm 1.5mm !important;
        box-sizing: border-box !important;
        background: #FFF !important;
      }
      .single-page-a4 {
        position: relative !important;
        box-sizing: border-box !important;
        page-break-after: avoid !important;
        page-break-before: avoid !important;
        page-break-inside: avoid !important;
        break-after: avoid !important;
        break-before: avoid !important;
        break-inside: avoid !important;
      }
      .exam-sheet-page1 {
        page-break-inside: avoid !important;
        break-inside: avoid !important;
        page-break-after: avoid !important;
        break-after: avoid !important;
      }
      .exam-sheet-page2 {
        page-break-inside: avoid !important;
        break-inside: avoid !important;
      }
      .exam-portrait-sheet {
        height: 288mm !important;
        min-height: 284mm !important;
        max-height: 288mm !important;
        overflow: hidden !important;
        box-sizing: border-box !important;
        display: flex !important;
        flex-direction: column !important;
        justify-content: flex-start !important;
        position: relative !important;
        page-break-after: avoid !important;
        page-break-inside: avoid !important;
        break-after: avoid !important;
        break-inside: avoid !important;
      }
      .exam-batch-student-page {
        page-break-before: auto !important;
        break-before: auto !important;
        page-break-after: always !important;
        break-after: page !important;
        page-break-inside: avoid !important;
        break-inside: avoid !important;
        display: block !important;
        clear: both !important;
        position: relative !important;
      }
      .exam-batch-student-page:last-child {
        page-break-after: auto !important;
        break-after: auto !important;
      }
      .exam-page-break-wrapper {
        page-break-after: avoid;
        page-break-inside: avoid;
      }
      .exam-page-break-wrapper:last-child {
        page-break-after: auto;
      }

      /* MARCA D'ÁGUA CENTRAL DA FOLHA */
      .exam-sheet-watermark {
        position: absolute !important;
        top: 55% !important;
        left: 50% !important;
        transform: translate(-50%, -50%) !important;
        width: 140mm !important;
        max-width: 80% !important;
        height: auto !important;
        opacity: 0.05 !important;
        pointer-events: none !important;
        user-select: none !important;
        z-index: 0 !important;
        display: block !important;
      }

      /* CABEÇALHO OFICIAL EM MODO RETRATO: ESQUERDA (DADOS + CÓDIGO) E DIREITA (CARTÃO DE RESPOSTAS) */
      .exam-portrait-header {
        position: relative !important;
        z-index: 1 !important;
        flex: 0 0 auto !important;
        display: flex !important;
        flex-direction: row !important;
        align-items: stretch !important;
        justify-content: space-between !important;
        gap: 8px !important;
        margin-bottom: 1.5mm !important;
        padding-bottom: 1.2mm !important;
        border-bottom: 1.8px solid #0F172A !important;
        box-sizing: border-box !important;
      }

      /* LADO ESQUERDO: LOGO, DESCRIÇÃO, DADOS DO ALUNO E CÓDIGO DESTACADO */
      .exam-header-left {
        flex: 1 1 auto !important;
        min-width: 0 !important;
        display: flex !important;
        flex-direction: column !important;
        justify-content: space-between !important;
        gap: 1.2mm !important;
      }
      .exam-header-brand-wrap {
        position: relative !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        width: 100% !important;
      }
      .exam-header-brand-center {
        display: flex !important;
        flex-direction: column !important;
        align-items: center !important;
        text-align: center !important;
      }
      .exam-portrait-logo {
        height: auto !important;
        max-height: 33px !important;
        width: 100% !important;
        max-width: 250px !important;
        object-fit: contain !important;
        display: block !important;
        margin: 0 auto !important;
      }
      .exam-portrait-desc {
        font-size: 8.5pt !important;
        font-weight: 900 !important;
        color: #000000 !important;
        line-height: 1.15 !important;
        text-align: center !important;
        letter-spacing: 0.1px !important;
        margin-top: 1px !important;
      }
      .exam-header-date-badge {
        display: none !important;
      }

      /* IDENTIFICAÇÃO DO ALUNO (NOME, DOJÔ E DATA LADO A LADO COM ALTURA SUFICIENTE SEM CORTES) */
      .exam-portrait-student-line {
        border: 1.2px solid #0F172A !important;
        border-radius: 3px !important;
        background: #F8FAFC !important;
        box-shadow: 1px 1px 0px #0F172A !important;
        padding: 2.5px 6px !important;
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        gap: 6px !important;
        box-sizing: border-box !important;
        white-space: nowrap !important;
        overflow: hidden !important;
      }
      .exam-field-name {
        flex: 1 1 auto !important;
        display: flex !important;
        align-items: flex-end !important;
        gap: 3px !important;
        min-width: 0 !important;
        font-size: 8.5pt !important;
      }
      .exam-field-line-name {
        flex: 1 !important;
        min-width: 0 !important;
        border-bottom: 1.2px solid #0F172A !important;
        height: 18px !important;
        min-height: 18px !important;
        line-height: 1.25 !important;
        font-size: 8.2pt !important;
        font-weight: 800 !important;
        letter-spacing: -0.15px !important;
        color: #000000 !important;
        padding-left: 3px !important;
        padding-bottom: 1.5px !important;
        display: inline-flex !important;
        align-items: flex-end !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
        white-space: nowrap !important;
        box-sizing: border-box !important;
      }
      .exam-field-dojo {
        flex: 0 0 34mm !important;
        width: 34mm !important;
        min-width: 28mm !important;
        max-width: 36mm !important;
        display: flex !important;
        align-items: flex-end !important;
        gap: 2.5px !important;
        font-size: 8.2pt !important;
        box-sizing: border-box !important;
      }
      .exam-field-line-dojo {
        flex: 1 !important;
        min-width: 0 !important;
        border-bottom: 1.2px solid #0F172A !important;
        height: 18px !important;
        min-height: 18px !important;
        line-height: 1.25 !important;
        font-size: 7.8pt !important;
        font-weight: 700 !important;
        color: #000000 !important;
        padding-left: 2px !important;
        padding-bottom: 1.5px !important;
        display: inline-flex !important;
        align-items: flex-end !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
        white-space: nowrap !important;
        box-sizing: border-box !important;
      }
      .exam-field-date {
        flex: 0 0 25mm !important;
        width: 25mm !important;
        min-width: 25mm !important;
        max-width: 25.5mm !important;
        display: flex !important;
        align-items: flex-end !important;
        gap: 2px !important;
        font-size: 8.2pt !important;
        box-sizing: border-box !important;
      }
      .exam-field-line-date {
        flex: 1 !important;
        min-width: 0 !important;
        border-bottom: 1.2px solid #0F172A !important;
        height: 18px !important;
        min-height: 18px !important;
        line-height: 1.25 !important;
        font-size: 7.8pt !important;
        font-weight: 800 !important;
        color: #000000 !important;
        padding-left: 1px !important;
        padding-bottom: 1.5px !important;
        display: inline-flex !important;
        align-items: flex-end !important;
        justify-content: center !important;
        text-align: center !important;
        white-space: nowrap !important;
        box-sizing: border-box !important;
      }

      /* CÓDIGO DA PROVA DESTACADO E INSTRUÇÃO */
      .exam-header-code-row {
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        gap: 6px !important;
      }
      .exam-code-badge {
        background: #000000 !important;
        color: #FFFFFF !important;
        padding: 3px 8px !important;
        border-radius: 4px !important;
        display: inline-flex !important;
        align-items: center !important;
        gap: 8px !important;
        flex-shrink: 0 !important;
        border: 1.5px solid #000000 !important;
        box-shadow: none !important;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
      }
      .exam-code-lbl {
        font-size: 9pt !important;
        font-weight: 900 !important;
        color: #F5BE00 !important;
        letter-spacing: 1px !important;
        text-transform: uppercase !important;
        line-height: 1 !important;
      }
      .exam-code-val {
        font-size: 20pt !important;
        font-weight: 900 !important;
        color: #FFFFFF !important;
        letter-spacing: 3px !important;
        font-family: 'Consolas', 'Courier New', monospace, sans-serif !important;
        line-height: 1 !important;
        display: inline-block !important;
      }
      .exam-instruction-tag {
        font-size: 6.8pt !important;
        color: #1E293B !important;
        background: #FEF3C7 !important;
        border: 1px dashed #D97706 !important;
        padding: 2px 5px !important;
        border-radius: 3px !important;
        line-height: 1.15 !important;
      }

      /* CARTÃO OFICIAL DE RESPOSTAS (GABARITO OMR COM NOTA INTEGRADA) */
      .exam-header-omr-card {
        flex: 0 0 auto !important;
        width: 75mm !important;
        max-width: 76mm !important;
        border: 1.8px solid #0F172A !important;
        border-radius: 4px !important;
        background: #F8FAFC !important;
        padding: 1.5mm 2.2mm !important;
        box-sizing: border-box !important;
        display: flex !important;
        flex-direction: column !important;
        justify-content: space-between !important;
        box-shadow: 1.5px 1.5px 0px #0F172A !important;
      }
      .exam-omr-header-bar {
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        border-bottom: 1.2px solid #0F172A !important;
        padding-bottom: 1.5px !important;
        margin-bottom: 2px !important;
        gap: 4px !important;
      }
      .exam-omr-title-wrap {
        display: flex !important;
        align-items: baseline !important;
        gap: 3px !important;
      }
      .exam-omr-title {
        font-size: 7.2pt !important;
        font-weight: 900 !important;
        color: #0F172A !important;
        text-transform: uppercase !important;
        letter-spacing: 0.2px !important;
      }
      .exam-omr-sub {
        font-size: 6.2pt !important;
        color: #059669 !important;
        font-weight: 800 !important;
      }
      .exam-omr-grade-box {
        display: inline-flex !important;
        align-items: center !important;
        gap: 3px !important;
        background: #FFF !important;
        border: 1.3px solid #DC2626 !important;
        border-radius: 3px !important;
        padding: 1px 5px !important;
        box-shadow: 0.5px 0.5px 0px #DC2626 !important;
        flex-shrink: 0 !important;
      }
      .exam-omr-grade-lbl {
        font-size: 6.8pt !important;
        font-weight: 900 !important;
        color: #DC2626 !important;
        letter-spacing: 0.3px !important;
      }
      .exam-omr-grade-val {
        font-size: 7.6pt !important;
        font-weight: 900 !important;
        color: #0F172A !important;
        white-space: nowrap !important;
      }
      .exam-omr-grid-2col {
        display: grid !important;
        grid-template-columns: 1fr 1fr !important;
        gap: 6px !important;
        width: 100% !important;
      }
      .exam-omr-col {
        display: flex !important;
        flex-direction: column !important;
        gap: 1.5px !important;
        width: 100% !important;
      }
      .exam-omr-row {
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        gap: 4px !important;
        padding: 1.5px 3.5px !important;
        border-radius: 3px !important;
        box-sizing: border-box !important;
        border: 0.8px solid transparent !important;
        width: 100% !important;
      }
      /* LINHAS ZEBRADAS PARA FACILITAR PREENCHIMENTO SEM CONFUSÃO */
      .exam-omr-row:nth-child(even) {
        background: #E2E8F0 !important;
        border-color: #CBD5E1 !important;
      }
      .exam-omr-row:nth-child(odd) {
        background: #FFFFFF !important;
        border-color: #E2E8F0 !important;
      }
      .omr-q-num {
        font-size: 7.4pt !important;
        font-weight: 900 !important;
        color: #0F172A !important;
        width: 16px !important;
        min-width: 16px !important;
        text-align: right !important;
        letter-spacing: -0.2px !important;
        line-height: 1 !important;
        flex-shrink: 0 !important;
        margin-right: 2px !important;
      }
      .omr-sq-group {
        flex: 1 !important;
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        gap: 0 !important;
        width: calc(100% - 18px) !important;
      }
      .omr-sq {
        width: 14.5px !important;
        height: 14.5px !important;
        min-width: 14.5px !important;
        min-height: 14.5px !important;
        border: 1.5px solid #0F172A !important;
        border-radius: 2.5px !important;
        background: #FFF !important;
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        font-size: 7.2pt !important;
        font-weight: 900 !important;
        color: #0F172A !important;
        flex-shrink: 0 !important;
        box-shadow: 0.5px 0.5px 0px rgba(15, 23, 42, 0.4) !important;
      }

      /* 2 COLUNAS DE QUESTÕES EM MODO RETRATO (A4 VERTICAL - 288mm DE ALTURA TOTAL) */
      .exam-portrait-grid-2col {
        position: relative !important;
        z-index: 1 !important;
        flex: 1 1 0 !important;
        min-height: 0 !important;
        display: grid !important;
        grid-template-columns: 1fr 1fr !important;
        gap: 2px 12px !important;
        height: auto !important;
        max-height: calc(288mm - 52mm) !important;
        margin-bottom: 0 !important;
        box-sizing: border-box !important;
      }
      .exam-portrait-col {
        display: flex !important;
        flex-direction: column !important;
        justify-content: space-between !important;
        height: 100% !important;
        gap: 2px !important;
      }
      .exam-portrait-q-card {
        border-bottom: 1px dashed #CBD5E1 !important;
        padding-top: 1px !important;
        padding-bottom: 1.5px !important;
        page-break-inside: avoid !important;
        display: flex !important;
        flex-direction: column !important;
        justify-content: space-between !important;
        gap: 1px !important;
        flex: 1 1 0 !important;
        min-height: 0 !important;
        box-sizing: border-box !important;
      }
      .exam-portrait-q-card:last-child {
        border-bottom: none !important;
        padding-bottom: 0 !important;
      }

      .exam-q-title-row {
        font-size: 8.8pt !important;
        line-height: 1.2 !important;
        font-weight: 800 !important;
        color: #0F172A !important;
        margin-bottom: 1.5px !important;
      }
      .exam-q-number {
        font-size: 9pt !important;
        font-weight: 900 !important;
        color: #0F172A !important;
        margin-right: 2px !important;
      }

      /* MÚLTIPLA ESCOLHA: ALTERNATIVAS COM QUADRADINHO DE MARCAÇÃO PERFEITO */
      .exam-mcq-options-col {
        display: flex !important;
        flex-direction: column !important;
        justify-content: space-between !important;
        gap: 1.8px !important;
        width: 100% !important;
        flex: 1 1 auto !important;
      }
      .exam-mcq-option {
        display: flex !important;
        align-items: center !important;
        gap: 5px !important;
        font-size: 7.8pt !important;
        line-height: 1.2 !important;
        white-space: normal !important;
      }
      .exam-mcq-square {
        width: 14px !important;
        height: 14px !important;
        min-width: 14px !important;
        min-height: 14px !important;
        border: 1.6px solid #0F172A !important;
        border-radius: 2px !important;
        background: #FFF !important;
        display: inline-block !important;
        flex-shrink: 0 !important;
      }
      .exam-mcq-letter {
        font-weight: 900 !important;
        color: #0F172A !important;
        font-size: 9.4pt !important;
        flex-shrink: 0 !important;
        margin-right: 2px !important;
      }
      .exam-mcq-opt-text {
        color: #1E293B !important;
        font-weight: 600 !important;
        font-size: 9.2pt !important;
      }

      /* ILUSTRAÇÃO TÉCNICA: IMAGEM AMPLIADA SEM CARD/MOLDURA, ALTURA TOTAL DA LETRA A A D */
      .exam-q-side-row {
        display: flex !important;
        align-items: stretch !important;
        justify-content: space-between !important;
        gap: 8px !important;
        margin-top: 1px !important;
        width: 100% !important;
        flex: 1 1 auto !important;
        min-height: 0 !important;
      }
      .exam-q-side-row .exam-mcq-options-col {
        flex: 0 1 auto !important;
        width: auto !important;
        min-width: 40% !important;
        max-width: 52% !important;
        display: flex !important;
        flex-direction: column !important;
        justify-content: space-between !important;
        height: 100% !important;
        gap: 2px !important;
      }
      .exam-q-img-wrap {
        border: none !important;
        border-radius: 0 !important;
        padding: 0 !important;
        background: transparent !important;
        box-shadow: none !important;
        flex: 1 1 auto !important;
        width: auto !important;
        max-width: 58% !important;
        min-width: 100px !important;
        height: 100% !important;
        max-height: 35mm !important;
        min-height: 65px !important;
        align-self: stretch !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        box-sizing: border-box !important;
        overflow: hidden !important;
      }
      .exam-side-img {
        width: 100% !important;
        height: 100% !important;
        max-width: 100% !important;
        max-height: 100% !important;
        object-fit: contain !important;
        object-position: center right !important;
        display: block !important;
        image-rendering: -webkit-optimize-contrast !important;
        image-rendering: crisp-edges !important;
      }
      .exam-q-fields-wrap {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 3px;
      }



      /* LINHAS DE RESPOSTA DISSERTATIVA */
      .exam-print-lines-box {
        display: flex;
        flex-direction: column;
        gap: 3px;
        margin-top: 3px;
      }
      .exam-r-prefix {
        font-weight: 900;
        font-size: 9.6pt;
        margin-right: 4px;
        flex-shrink: 0;
      }
      .exam-print-line {
        border-bottom: 1.4px solid #334155;
        height: 18px;
        width: 100%;
      }
      .exam-print-field-row {
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .exam-print-field-label {
        font-size: 9.4pt;
        font-weight: 800;
        color: #1E293B;
        white-space: nowrap;
      }

      /* GABARITOS */
      .exam-key-card {
        page-break-inside: avoid;
        border: 1px solid #CBD5E1;
        border-left: 3.5px solid #10B981;
        border-radius: 4px;
        padding: 3px 6px;
        background: #FAFAFA;
      }
      .exam-key-card-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 8pt;
      }
      .exam-key-q-num {
        font-weight: 900;
        color: #065F46;
        margin-right: 4px;
      }
      .exam-key-correct-badge {
        background: #10B981;
        color: #FFF;
        font-weight: 900;
        font-size: 7.2pt;
        padding: 1px 5px;
        border-radius: 2px;
      }
      .exam-key-answer-box {
        font-size: 8.2pt;
        color: #1E293B;
        margin-top: 1.5px;
      }
      .exam-key-expl-box {
        font-size: 7.2pt;
        color: #64748B;
        font-style: italic;
        margin-top: 1px;
      }
      .exam-key-summary-grid {
        display: grid;
        grid-template-columns: repeat(10, 1fr);
        gap: 3px;
        background: #F8FAFC;
        border: 1px solid #CBD5E1;
        padding: 4px;
        border-radius: 4px;
        margin-bottom: 4px;
      }
      .exam-key-pill {
        background: #FFF;
        border: 1px solid #10B981;
        border-radius: 3px;
        text-align: center;
        padding: 2px 1px;
      }
      .exam-key-pill-num {
        color: #64748B;
        font-size: 6.5pt;
      }
      .exam-key-pill-val {
        color: #065F46;
        font-weight: 900;
        font-size: 8.5pt;
      }

      .exam-master-key-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 7.8pt;
      }
      .exam-master-key-table td {
        border: 1px solid #CBD5E1;
        padding: 3px 5px;
        vertical-align: top;
      }
      .exam-master-key-table tr:nth-child(even) {
        background: #F8FAFC;
      }
    `;
  },

  // Impressão / Abertura de Janela de Impressão PDF
  printHtml: function(title, bodyContent) {
    const printWindow = window.open('', '_blank', 'width=950,height=850');
    if (!printWindow) {
      alert("Aviso: O navegador bloqueou a janela de impressão. Por favor, permita pop-ups para este site para gerar o PDF.");
      return;
    }

    const styles = this.getPrintStyles();
    const baseHref = window.location.origin + window.location.pathname.substring(0, window.location.pathname.lastIndexOf('/') + 1);

    // Converte caminhos relativos de imagens para absolutos com total segurança
    let processedContent = bodyContent.replace(/src="(assets\/[^"]+)"/g, (m, p) => `src="${baseHref}${p}"`);
    processedContent = processedContent.replace(/src="(\.\/assets\/[^"]+)"/g, (m, p) => `src="${baseHref}${p.substring(2)}"`);

    printWindow.document.open();
    printWindow.document.write(`
      <!DOCTYPE html>
      <html lang="pt-BR">
      <head>
        <meta charset="UTF-8">
        <base href="${baseHref}">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${title} - TKST Karate</title>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
        <style>
          ${styles}
          @media screen {
            body {
              background: #0F172A;
              padding: 15px;
              display: flex;
              flex-direction: column;
              align-items: center;
            }
            .exam-print-bundle {
              width: 100%;
              max-width: 210mm;
              display: flex;
              flex-direction: column;
              gap: 20px;
            }
            .exam-sheet-a4 {
              box-shadow: 0 8px 30px rgba(0,0,0,0.5);
              padding: 20px 24px;
              border-radius: 6px;
              background: #FFF;
            }
            .no-print-bar {
              width: 100%;
              max-width: 210mm;
              background: #1E293B;
              border: 1px solid #334155;
              padding: 10px 16px;
              border-radius: 6px;
              margin-bottom: 12px;
              display: flex;
              justify-content: space-between;
              align-items: center;
              color: #FFF;
            }
            .print-btn-action {
              background: #F5BE00;
              color: #000;
              border: none;
              font-weight: 800;
              padding: 8px 16px;
              border-radius: 5px;
              cursor: pointer;
              font-size: 0.88rem;
              display: flex;
              align-items: center;
              gap: 6px;
            }
            .print-btn-action:hover {
              background: #FFD166;
            }
          }
          @media print {
            @page {
              size: A4 portrait;
              margin: 2.5mm 4mm 2.5mm 4mm;
            }
            html, body {
              margin: 0 !important;
              padding: 0 !important;
              background: #FFF !important;
              width: 100% !important;
              height: auto !important;
              min-height: 100% !important;
              overflow: visible !important;
            }
            .no-print-bar {
              display: none !important;
            }
            .exam-print-bundle {
              display: block !important;
              margin: 0 !important;
              padding: 0 !important;
            }
            .exam-batch-student-page {
              page-break-before: auto !important;
              break-before: auto !important;
              page-break-after: always !important;
              break-after: page !important;
              page-break-inside: avoid !important;
              break-inside: avoid !important;
              display: block !important;
              clear: both !important;
              position: relative !important;
            }
            .exam-batch-student-page:last-child {
              page-break-after: auto !important;
              break-after: auto !important;
            }
            .single-page-a4,
            .single-page-wrapper,
            .exam-page-break-wrapper {
              page-break-inside: avoid !important;
              break-inside: avoid !important;
            }
          }
        </style>
      </head>
      <body>
        <div class="no-print-bar">
          <div>
            <strong style="font-size: 0.95rem;">📄 ${title}</strong>
            <div style="font-size: 0.75rem; color: #94A3B8;">Folha Única A4 (Com Código de Barras Code 128 e Correção Rápida)</div>
          </div>
          <div style="display: flex; gap: 8px;">
            <button class="print-btn-action" onclick="window.print()">
              <i class="fas fa-print"></i> Imprimir / Salvar PDF
            </button>
            <button class="print-btn-action" style="background: #334155; color: #FFF;" onclick="window.close()">
              <i class="fas fa-times"></i> Fechar
            </button>
          </div>
        </div>

        ${processedContent}

        <script>
          function waitImagesAndPrint() {
            var imgs = Array.from(document.images || []);
            var promises = imgs.map(function(img) {
              if (img.complete && img.naturalWidth > 0) return Promise.resolve();
              return new Promise(function(resolve) {
                img.onload = resolve;
                img.onerror = resolve;
              });
            });
            Promise.all(promises).then(function() {
              setTimeout(function() {
                window.print();
              }, 300);
            });
          }
          if (document.readyState === 'complete') {
            waitImagesAndPrint();
          } else {
            window.addEventListener('load', waitImagesAndPrint);
          }
        </script>
      </body>
      </html>
    `);
    printWindow.document.close();
  }
};

// Aliases globais unificados para compatibilidade total entre gerador e leitor
window.TKST_EXAMS = window.TKST_EXAM_GENERATOR;

