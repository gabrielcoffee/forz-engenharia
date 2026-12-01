const cities = {
  cuiaba: { name: "CUIABÁ", pin: "metro" },
  varzea: { name: "VÁRZEA GRANDE", pin: "metro" },
  leverger: { name: "SANTO ANTÔNIO DE LEVERGER", pin: "leverger" },
  mutum: { name: "NOVA MUTUM", pin: "mutum" },
  carmem: { name: "SANTA CARMEM", pin: "carmem" },
  juina: { name: "JUÍNA", pin: "juina" },
};

const mapPins = {
  juina: { name: "JUÍNA", x: 25, y: 39 },
  carmem: { name: "SANTA CARMEM", x: 64, y: 38 },
  mutum: { name: "NOVA MUTUM", x: 55, y: 56 },
  metro: { name: "CUIABÁ E VÁRZEA GRANDE", x: 52, y: 73 },
  leverger: { name: "SANTO ANTÔNIO DE LEVERGER", x: 62, y: 84 },
};

const projects = [
  {
    "id": "jardim-presidente",
    "name": "JARDIM PRESIDENTE",
    "city": "cuiaba",
    "sector": "private",
    "status": "done",
    "type": "Construção residencial e pavimentação",
    "icon": "building",
    "scope": "Execução de casas e pavimentação da via no bairro Jardim Presidente, em Cuiabá.",
    "photos": [
      {
        "file": "jardim-presidente-1",
        "alt": "Vista aérea do conjunto de casas no Jardim Presidente"
      },
      {
        "file": "jardim-presidente-2",
        "alt": "Vista longitudinal da rua e dos lotes"
      },
      {
        "file": "jardim-presidente-3",
        "alt": "Fachadas das casas vistas de cima"
      },
      {
        "file": "jardim-presidente-4",
        "alt": "Vista de esquina do conjunto residencial"
      },
      {
        "file": "jardim-presidente-5",
        "alt": "Equipamento de pavimentação na via em frente às casas"
      }
    ],
    "videos": [
      "jardim-presidente-video-1",
      "jardim-presidente-video-2",
      "jardim-presidente-video-3"
    ],
    "videoTitle": "Vídeos da obra",
    "videoLabels": [
      "Vista aérea das casas",
      "Execução da pavimentação",
      "Vista da via pavimentada"
    ]
  },
  {
    "id": "belvedere-sobrado",
    "name": "BELVEDERE I · SOBRADO",
    "city": "cuiaba",
    "sector": "private",
    "status": "done",
    "type": "Construção residencial",
    "icon": "building",
    "scope": "Sobrado entregue no Belvedere I, em Cuiabá. O hall de pé-direito duplo abriga a escada com guarda-corpo de vidro. Na área de lazer, portas de correr integram o espaço gourmet ao deck da piscina.",
    "photos": [
      {
        "file": "belvedere-sobrado-1",
        "alt": "Vista geral do sobrado com varanda, garagem e jardim com palmeiras"
      },
      {
        "file": "belvedere-sobrado-2",
        "alt": "Caminho de entrada entre as palmeiras e a fachada"
      },
      {
        "file": "belvedere-sobrado-3",
        "alt": "Vista frontal da varanda e da porta principal"
      },
      {
        "file": "belvedere-sobrado-4",
        "alt": "Hall com pé-direito duplo e escada com guarda-corpo de vidro"
      },
      {
        "file": "belvedere-sobrado-5",
        "alt": "Vista lateral da escada e da parede com relevo geométrico"
      },
      {
        "file": "belvedere-sobrado-6",
        "alt": "Área gourmet com ilha central e iluminação linear no teto"
      },
      {
        "file": "belvedere-sobrado-7",
        "alt": "Ilha com coifa e churrasqueira ao fundo"
      },
      {
        "file": "belvedere-sobrado-8",
        "alt": "Portas de vidro da área gourmet voltadas para o deck e a piscina"
      },
      {
        "file": "belvedere-sobrado-9",
        "alt": "Piscina cercada por vegetação e deck"
      },
      {
        "file": "belvedere-sobrado-10",
        "alt": "Piscina junto ao muro com revestimento de pedra"
      }
    ]
  },
  {
    "id": "belvedere",
    "name": "BELVEDERE I",
    "city": "cuiaba",
    "sector": "private",
    "status": "done",
    "type": "Construção residencial",
    "icon": "building",
    "scope": "Execução de residência no Belvedere I. A galeria apresenta a fachada, o hall de entrada, os ambientes internos, a área gourmet e a piscina com cascata.",
    "photos": [
      {
        "file": "belvedere-residencia-1",
        "alt": "Fachada com jardim, escada de acesso e garagem coberta"
      },
      {
        "file": "belvedere-residencia-3",
        "alt": "Hall de entrada com janela vertical e porta dupla"
      },
      {
        "file": "belvedere-residencia-6",
        "alt": "Sala integrada ao hall de entrada"
      },
      {
        "file": "belvedere-residencia-4",
        "alt": "Ambiente interno com iluminação embutida"
      },
      {
        "file": "belvedere-residencia-2",
        "alt": "Vista geral da área gourmet com ilha e churrasqueira"
      },
      {
        "file": "belvedere-residencia-5",
        "alt": "Detalhe da bancada e da churrasqueira"
      },
      {
        "file": "belvedere-residencia-7",
        "alt": "Piscina com cascata e deck externo"
      }
    ]
  },
  {
    "id": "slim-slaviero",
    "name": "HOTEL SLIM SLAVIERO",
    "city": "varzea",
    "sector": "private",
    "status": "active",
    "type": "Retrofit hoteleiro",
    "icon": "retrofit",
    "scope": "Retrofit em andamento no Hotel Slim Slaviero, em Várzea Grande. As fotos registram a reforma dos quartos e corredores, das divisórias abertas aos ambientes com mobiliário e iluminação instalados.",
    "photos": [
      {
        "file": "slim-slaviero-hq-66",
        "alt": "Quarto de casal com cabeceira em madeira e quadros florais"
      },
      {
        "file": "slim-slaviero-hq-62",
        "alt": "Corredor dos quartos com iluminação junto ao piso"
      },
      {
        "file": "slim-slaviero-hq-82",
        "alt": "Quarto com duas camas de solteiro e bancada junto à janela"
      },
      {
        "file": "slim-slaviero-hq-92",
        "alt": "Vista das camas, do cabideiro e da bancada de trabalho"
      },
      {
        "file": "slim-slaviero-1",
        "alt": "Corredor do hotel com painéis amadeirados e iluminação junto ao piso"
      },
      {
        "file": "slim-slaviero-2",
        "alt": "Corredor durante os serviços, com proteção no piso"
      },
      {
        "file": "slim-slaviero-3",
        "alt": "Quarto em reforma com bancada e ferramentas junto à janela"
      },
      {
        "file": "slim-slaviero-4",
        "alt": "Vista geral da abertura da divisória em um quarto"
      },
      {
        "file": "slim-slaviero-5",
        "alt": "Detalhe da parede aberta com tubulações aparentes"
      },
      {
        "file": "slim-slaviero-6",
        "alt": "Vista lateral da divisória e do forro durante a reforma"
      },
      {
        "file": "slim-slaviero-7",
        "alt": "Quarto em obra com armário aberto e piso sem acabamento"
      },
      {
        "file": "slim-slaviero-8",
        "alt": "Quarto mobiliado com cama, bancada e cortinas"
      },
      {
        "file": "slim-slaviero-9",
        "alt": "Detalhe do armário e da iluminação no quarto mobiliado"
      }
    ]
  },
  {
    "id": "escola-leverger",
    "name": "ESCOLA EM SANTO ANTÔNIO DE LEVERGER",
    "city": "leverger",
    "sector": "public",
    "status": "active",
    "type": "Edificação escolar",
    "icon": "public",
    "scope": "Construção de uma unidade escolar no município de Santo Antônio de Leverger."
  },
  {
    "id": "florais-do-parque",
    "name": "FLORAIS DO PARQUE",
    "city": "cuiaba",
    "sector": "private",
    "status": "done",
    "type": "Construção residencial",
    "icon": "building",
    "scope": "Construção de residência em Cuiabá. Os registros mostram o preparo do canteiro, a escavação das fundações e a fachada entregue.",
    "photos": [
      {
        "file": "florais-parque-5",
        "alt": "Fachada da residência no Florais do Parque com garagem e revestimento em pedra"
      },
      {
        "file": "florais-parque-1",
        "alt": "Vista frontal do terreno e dos materiais no canteiro"
      },
      {
        "file": "florais-parque-2",
        "alt": "Vista aérea lateral do canteiro"
      },
      {
        "file": "florais-parque-3",
        "alt": "Vista superior do terreno antes das escavações"
      },
      {
        "file": "florais-parque-4",
        "alt": "Marcação das fundações e escavação com miniescavadeira"
      },
      {
        "file": "florais-parque-6",
        "alt": "Fachada e acesso à garagem da residência entregue"
      }
    ],
    "videos": [
      "florais-escavacao-1",
      "florais-escavacao-2"
    ]
  },
  {
    "id": "supremo-italia",
    "name": "CONDOMÍNIO SUPREMO ITÁLIA",
    "city": "cuiaba",
    "sector": "private",
    "status": "done",
    "type": "Construção residencial",
    "icon": "building",
    "scope": "Residência entregue em Cuiabá. A galeria mostra a fachada de dia e à noite, o acesso à garagem e a área externa com piscina.",
    "photos": [
      {
        "file": "supremo-italia-1",
        "alt": "Fachada à noite com iluminação linear na garagem e no caminho de entrada"
      },
      {
        "file": "supremo-italia-2",
        "alt": "Vista frontal da fachada e dos degraus de acesso"
      },
      {
        "file": "supremo-italia-3",
        "alt": "Vista lateral da moldura preta e da garagem coberta"
      },
      {
        "file": "supremo-italia-4",
        "alt": "Vista da residência a partir da rua"
      },
      {
        "file": "supremo-italia-5",
        "alt": "Execução dos acabamentos no jardim e no acesso à casa"
      },
      {
        "file": "supremo-italia-6",
        "alt": "Pátio com piscina junto às portas de vidro"
      },
      {
        "file": "supremo-italia-7",
        "alt": "Vista da piscina com área rasa integrada"
      },
      {
        "file": "florais-supremo-2",
        "alt": "Fachada da residência entregue pela Forz no Supremo Itália"
      }
    ]
  },
  {
    "id": "quadra-nova-mutum",
    "name": "QUADRA POLIESPORTIVA DE NOVA MUTUM",
    "city": "mutum",
    "sector": "public",
    "status": "active",
    "type": "Infraestrutura esportiva",
    "icon": "sport",
    "scope": "Construção da quadra poliesportiva em Pontal do Marapé, Nova Mutum (MT). O registro dos primeiros 45 dias de obra mostra o preparo do terreno e a execução das fundações.",
    "photos": [
      {
        "file": "quadra-mutum-1",
        "alt": "Máquina na área demarcada para a quadra"
      },
      {
        "file": "quadra-mutum-2",
        "alt": "Vista lateral do terreno com rolo compactador"
      },
      {
        "file": "quadra-mutum-3",
        "alt": "Retroescavadeira no canteiro"
      },
      {
        "file": "quadra-mutum-4",
        "alt": "Perfuratriz sobre a área demarcada"
      },
      {
        "file": "quadra-mutum-5",
        "alt": "Armaduras de aço na escavação das fundações"
      }
    ],
    "videos": [
      "quadra-mutum-video"
    ],
    "videoTitle": "Vídeo da obra",
    "videoLabels": [
      "Acompanhamento da obra da quadra de Nova Mutum"
    ]
  },
  {
    "id": "escola-santa-carmem",
    "name": "ESCOLA MUNICIPAL DE SANTA CARMEM",
    "city": "carmem",
    "sector": "public",
    "status": "active",
    "type": "Edificação escolar",
    "icon": "public",
    "scope": "A construção da Escola Municipal de Santa Carmem começou em 4 de novembro de 2026. As fotos de 17 de novembro mostram a entrada do canteiro e o tapume metálico na Rua Carlos Gomes.",
    "photos": [
      {
        "file": "escola-santa-carmem-canteiro",
        "alt": "Vista da entrada e do interior do canteiro da escola em 17 de novembro de 2026"
      },
      {
        "file": "escola-santa-carmem-tapume",
        "alt": "Tapume metálico ao longo da Rua Carlos Gomes em 17 de novembro de 2026"
      }
    ]
  },
  {
    "id": "creche-juina",
    "name": "CRECHE DE EDUCAÇÃO INFANTIL EM JUÍNA",
    "city": "juina",
    "sector": "public",
    "status": "active",
    "type": "Educação infantil",
    "icon": "public",
    "scope": "Construção de uma creche em Juína."
  }
];

const projectStatus = { active: "Em execução", done: "Entregue" };
const projectSector = { private: "Obra privada", public: "Obra pública" };

const measurements = [
  { short: "Jun", month: "Junho", planned: 12, measured: 10 },
  { short: "Jul", month: "Julho", planned: 25, measured: 24 },
  { short: "Ago", month: "Agosto", planned: 38, measured: 33 },
  { short: "Set", month: "Setembro", planned: 51, measured: 46 },
  { short: "Out", month: "Outubro", planned: 65, measured: 61 },
  { short: "Nov", month: "Novembro", planned: 72, measured: 68 },
];
