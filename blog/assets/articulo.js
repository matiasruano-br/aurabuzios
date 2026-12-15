/* Aura Búzios — blog article engine (shared by every post page) */
const WA_NUMBER = "5522988146797"; // +55 22 98814-6797
const waBase = "https://wa.me/" + WA_NUMBER;

/* Textos de interfaz por idioma */
const UI = {
  es: {
    langAttr: "es", ogLocale: "es",
    back: "Volver al blog",
    readTime: "min de lectura",
    shareWa: "Compartir por WhatsApp",
    copy: "Copiar enlace", copied: "¡Enlace copiado!",
    shareMsg: "Mirá esta historia de Aura Búzios: {url}",
    footerLoc: "Armação dos Búzios, RJ",
    footerMsg: "¡Hola! Llegué por la web de Aura Búzios. Quería consultar.",
    ctaTitle: "Búzios te espera",
    ctaText: "Hospedaje, paseos y planes a tu medida.",
    ctaButton: "Hablemos",
    ctaMsg: "¡Hola! Leí la nota «{title}» en el blog de Aura Búzios y quiero planear mi visita.",
    nextLabel: "Siguiente historia",
    lastLabel: "Volver al blog",
    cats: { playas: "Playas", paseos: "Paseos", gastronomia: "Gastronomía", historias: "Historias" }
  },
  pt: {
    langAttr: "pt-BR", ogLocale: "pt_BR",
    back: "Voltar ao blog",
    readTime: "min de leitura",
    shareWa: "Compartilhar pelo WhatsApp",
    copy: "Copiar link", copied: "Link copiado!",
    shareMsg: "Veja esta história da Aura Búzios: {url}",
    footerLoc: "Armação dos Búzios, RJ",
    footerMsg: "Olá! Vim pelo site da Aura Búzios. Quero mais informações.",
    ctaTitle: "Búzios te espera",
    ctaText: "Hospedagem, passeios e planos sob medida.",
    ctaButton: "Conversar",
    ctaMsg: "Olá! Li a matéria «{title}» no blog da Aura Búzios e quero planejar minha visita.",
    nextLabel: "Próxima história",
    lastLabel: "Voltar ao blog",
    cats: { playas: "Praias", paseos: "Passeios", gastronomia: "Gastronomia", historias: "Histórias" }
  },
  en: {
    langAttr: "en", ogLocale: "en_US",
    back: "Back to the blog",
    readTime: "min read",
    shareWa: "Share on WhatsApp",
    copy: "Copy link", copied: "Link copied!",
    shareMsg: "Check out this Aura Búzios story: {url}",
    footerLoc: "Armação dos Búzios, RJ",
    footerMsg: "Hello! I found Aura Búzios on your website. I'd like more information.",
    ctaTitle: "Búzios is waiting",
    ctaText: "Lodging, tours and plans made for you.",
    ctaButton: "Let's talk",
    ctaMsg: "Hello! I read the post \"{title}\" on the Aura Búzios blog and I'd like to plan my visit.",
    nextLabel: "Next story",
    lastLabel: "Back to the blog",
    cats: { playas: "Beaches", paseos: "Tours", gastronomia: "Food", historias: "Stories" }
  }
};

/* Los seis artículos. Para editar: cambiá estos textos e imágenes. */
const POSTS = [
  {
    slug: "geriba-al-amanecer",
    cat: "playas",
    date: "2026-12-10",
    readMins: 3,
    img: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1600&q=82",
    imgAlt: {
      es: "Playa de arena blanca y mar turquesa al amanecer",
      pt: "Praia de areia branca e mar turquesa ao amanhecer",
      en: "White sand beach and turquoise sea at sunrise"
    },
    es: {
      title: "Geribá al amanecer: la playa, antes que nadie",
      lede: "Cuando la península todavía bosteza, Geribá se entrega en silencio: arena limpia, mar de vidrio y el mejor café del día mirando el agua.",
      caption: "Geribá a primera hora, antes de que lleguen las sombrillas.",
      content: `<p>Hay una hora en Geribá en la que la playa parece recién inventada. El sol todavía está bajo, el mar se ve como una lámina inmóvil y la arena conserva las huellas de la noche: cangrejitos, ramas marcadas por la marea y nada más.</p><p>El secreto es sencillo: llegar temprano. Entre las cinco y las seis y media de la mañana, la playa más famosa del lado sur de la península pertenece a los pescadores, a quien madruga para correr y a los primeros bañistas que buscan agua templada antes del calor.</p><h2>Qué llevar</h2><ul><li>Un café o un mate para mirar cómo cambia la luz.</li><li>Protector solar, aunque el día empiece fresco.</li><li>Calzado liviano si pensás caminar hacia Ferradurinha.</li><li>Una bolsa pequeña para llevarte toda la basura.</li></ul><blockquote>En Geribá, el amanecer no se mira: se escucha. Primero las olas, después los pájaros, por último la ciudad.</blockquote><h2>El ritual de la mañana</h2><p>Dejá el auto cerca de la entrada principal, bajá hasta la orilla y caminá hacia el extremo izquierdo. Ahí el mar suele estar más tranquilo y las piedras forman pequeñas piletas naturales. Cuando el sol sube, el agua pasa del azul profundo al turquesa que todos conocen.</p><p>Si después del baño te queda energía, seguí hacia Ferradura o volvete al centro para desayunar sin apuro. Geribá temprano ordena el resto del día.</p><div class="tip"><strong>Tip Aura:</strong> si dormís en el centro, salí apenas rompa el día. A esa hora el camino está vacío y, al volver, el desayuno sabe mejor.</div>`
    },
    pt: {
      title: "Geribá ao amanhecer: a praia antes de todo mundo",
      lede: "Quando a península ainda boceja, Geribá se entrega em silêncio: areia limpa, mar de vidro e o melhor café do dia olhando para a água.",
      caption: "Geribá bem cedo, antes de chegarem os guarda-sóis.",
      content: `<p>Há uma hora em Geribá em que a praia parece recém-inventada. O sol ainda está baixo, o mar parece uma lâmina imóvel e a areia guarda as marcas da noite: caranguejinhos, galhos desenhados pela maré e mais nada.</p><p>O segredo é simples: chegar cedo. Entre cinco e seis e meia da manhã, a praia mais famosa do lado sul da península pertence aos pescadores, a quem acorda para correr e aos primeiros banhistas em busca de água morna antes do calor.</p><h2>O que levar</h2><ul><li>Um café ou chimarrão para ver a luz mudar.</li><li>Protetor solar, mesmo que o dia comece fresco.</li><li>Calçado leve se você pensa em caminhar até Ferradurinha.</li><li>Uma sacolinha para levar todo o lixo de volta.</li></ul><blockquote>Em Geribá, o amanhecer não se observa: se escuta. Primeiro as ondas, depois os pássaros, por último a cidade.</blockquote><h2>O ritual da manhã</h2><p>Deixe o carro perto da entrada principal, desça até a beira e caminhe para o extremo esquerdo. Ali o mar costuma estar mais calmo e as pedras formam pequenas piscinas naturais. Quando o sol sobe, a água passa do azul profundo para o turquesa que todo mundo conhece.</p><p>Se depois do banho ainda houver energia, siga para Ferradura ou volte ao centro para um café da manhã tranquilo. Geribá bem cedo organiza o resto do dia.</p><div class="tip"><strong>Dica Aura:</strong> se você dorme no centro, saia assim que amanhecer. Nesse horário o caminho está vazio e, na volta, o café da manhã sabe melhor.</div>`
    },
    en: {
      title: "Geribá at sunrise: the beach before anyone else",
      lede: "When the peninsula is still yawning, Geribá gives itself over in silence: clean sand, glassy water and the best coffee of the day facing the sea.",
      caption: "Geribá early, before the umbrellas arrive.",
      content: `<p>There is an hour in Geribá when the beach feels newly invented. The sun is still low, the sea looks like a still sheet and the sand keeps the night's footprints: little crabs, branches drawn by the tide and nothing else.</p><p>The secret is simple: arrive early. Between five and half past six, the most famous beach on the south side of the peninsula belongs to fishermen, early runners and the first swimmers looking for warm water before the heat.</p><h2>What to bring</h2><ul><li>Coffee or mate to watch the light change.</li><li>Sunscreen, even if the day starts cool.</li><li>Light shoes if you plan to walk toward Ferradurinha.</li><li>A small bag to carry all your trash back.</li></ul><blockquote>In Geribá, sunrise is not watched: it is heard. First the waves, then the birds, finally the town.</blockquote><h2>The morning ritual</h2><p>Park near the main entrance, walk down to the water and head to the far left. There the sea is usually calmer and the rocks form small natural pools. As the sun rises, the water shifts from deep blue to the familiar turquoise.</p><p>If you still have energy after swimming, continue to Ferradura or head back to the center for a slow breakfast. An early Geribá sets the rest of the day.</p><div class="tip"><strong>Aura tip:</strong> if you are staying downtown, leave right at dawn. The road is empty then and breakfast tastes better when you return.</div>`
    }
  },
  {
    slug: "arraial-do-cabo-en-un-dia",
    cat: "paseos",
    date: "2026-12-03",
    readMins: 4,
    img: "https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=1600&q=82",
    imgAlt: {
      es: "Mar cristalino entre acantilados verdes",
      pt: "Mar cristalino entre falésias verdes",
      en: "Crystal-clear sea between green cliffs"
    },
    es: {
      title: "Arraial do Cabo en un día: el Caribe está en Brasil",
      lede: "Arena blanca, agua turquesa y un trayecto corto desde Búzios. Nuestra ruta favorita para un full day sin apuros, con paradas y consejos locales.",
      caption: "Ensenadas de agua clara a menos de una hora de Búzios.",
      content: `<p>Hay quienes vuelven de Arraial do Cabo y dicen que parece otro país. El agua es tan clara que las sombras de los barcos se dibujan sobre la arena, y las playas tienen esa luz blanca, casi caribeña, que uno no espera encontrar en la costa de Río.</p><p>Desde Búzios son unos 50 minutos por carretera. La clave del día no es correr: es elegir bien las paradas y no pelearse con la marea ni con el horario.</p><h2>La ruta que recomendamos</h2><ul><li><strong>Mañana:</strong> Praia Grande para caminar y ver el pueblo despertar.</li><li><strong>Mediodía:</strong> Prainhas do Pontal, el clásico postal de Arraial.</li><li><strong>Tarde:</strong> un paseo en barco hasta Ilha do Farol, con baño en cada parada.</li><li><strong>Atardecer:</strong> vuelta tranquila, con una parada para pie de foto en el mirador.</li></ul><blockquote>Arraial no se conquista: se visita con calma, se nada despacio y se vuelve con las fotos llenas.</blockquote><h2>Lo que nadie te cuenta</h2><p>El viento puede cambiar la tarde en minutos, así que el paseo en barco conviene reservarlo a primera hora. Los fines de semana se llena: si podés, elegí un día de semana y salí temprano. Y llevá efectivo para las paradas pequeñas.</p><p>Nosotros armamos este día seguido para huéspedes que se quedan pocos días en Búzios y quieren sumar un clásico de la Región de los Lagos sin complicarse.</p><div class="tip"><strong>Tip Aura:</strong> zapatillas de agua y una remera de recambio hacen la diferencia entre un día lindo y un día perfecto.</div>`
    },
    pt: {
      title: "Arraial do Cabo em um dia: o Caribe fica no Brasil",
      lede: "Areia branca, água turquesa e um trajeto curto a partir de Búzios. Nosso roteiro favorito para um full day sem pressa, com paradas e dicas locais.",
      caption: "Enseadas de água clara a menos de uma hora de Búzios.",
      content: `<p>Há quem volte de Arraial do Cabo dizendo que parece outro país. A água é tão clara que as sombras dos barcos se desenham sobre a areia, e as praias têm aquela luz branca, quase caribenha, que a gente não espera encontrar no litoral do Rio.</p><p>De Búzios são cerca de 50 minutos de estrada. O segredo do dia não é correr: é escolher bem as paradas e não brigar com a maré nem com o horário.</p><h2>O roteiro que recomendamos</h2><ul><li><strong>Manhã:</strong> Praia Grande para caminhar e ver a cidade acordar.</li><li><strong>Meio-dia:</strong> Prainhas do Pontal, o clássico postal de Arraial.</li><li><strong>Tarde:</strong> um passeio de barco até a Ilha do Farol, com mergulho em cada parada.</li><li><strong>Pôr do sol:</strong> volta tranquila, com uma parada para foto no mirante.</li></ul><blockquote>Arraial não se conquista: se visita com calma, se nada devagar e se volta com as fotos cheias.</blockquote><h2>O que ninguém te conta</h2><p>O vento pode mudar a tarde em minutos, por isso o passeio de barco vale reservar logo cedo. Nos fins de semana enche: se puder, escolha um dia de semana e saia cedo. E leve dinheiro vivo para as paradas pequenas.</p><p>Nós montamos esse dia com frequência para hóspedes que ficam poucos dias em Búzios e querem somar um clássico da Região dos Lagos sem complicações.</p><div class="tip"><strong>Dica Aura:</strong> sapatilhas de água e uma camiseta extra fazem a diferença entre um dia bom e um dia perfeito.</div>`
    },
    en: {
      title: "Arraial do Cabo in a day: the Caribbean is in Brazil",
      lede: "White sand, turquoise water and a short ride from Búzios. Our favorite full-day route, unhurried, with stops and local tips.",
      caption: "Clear-water coves less than an hour from Búzios.",
      content: `<p>Some people come back from Arraial do Cabo saying it feels like another country. The water is so clear that boat shadows draw themselves on the sand, and the beaches have that white, almost Caribbean light you don't expect on the Rio coast.</p><p>From Búzios it's about 50 minutes by road. The key to the day isn't rushing: it's choosing your stops well and not fighting the tide or the clock.</p><h2>The route we recommend</h2><ul><li><strong>Morning:</strong> Praia Grande for a walk while the town wakes up.</li><li><strong>Midday:</strong> Prainhas do Pontal, Arraial's classic postcard.</li><li><strong>Afternoon:</strong> a boat trip to Ilha do Farol, with swims at every stop.</li><li><strong>Sunset:</strong> a calm ride back, with a photo stop at the viewpoint.</li></ul><blockquote>Arraial isn't conquered: it's visited slowly, swum in gently and left with a full camera roll.</blockquote><h2>What nobody tells you</h2><p>The wind can change the afternoon in minutes, so book the boat trip first thing. Weekends get busy: if you can, pick a weekday and leave early. And bring cash for the small stops.</p><p>We put this day together often for guests staying only a few days in Búzios who want to add a Região dos Lagos classic without the hassle.</p><div class="tip"><strong>Aura tip:</strong> water shoes and a spare shirt are the difference between a nice day and a perfect one.</div>`
    }
  },
  {
    slug: "donde-comer-en-la-orla-bardot",
    cat: "gastronomia",
    date: "2026-11-24",
    readMins: 5,
    img: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1600&q=82",
    imgAlt: {
      es: "Mesa puesta al atardecer frente al mar",
      pt: "Mesa posta ao entardecer de frente para o mar",
      en: "Table set at dusk facing the sea"
    },
    es: {
      title: "Dónde comer en la Orla Bardot sin equivocarte",
      lede: "Frutos de mar recién pescados, mesas frente al muelle y ese farol de fondo. Seis lugares que recomendamos a quienes nos visitan, de clásicos a escondidos.",
      caption: "La Orla Bardot al caer la tarde: el mejor aperitivo de Búzios.",
      content: `<p>Comer en la Orla Bardot es medio ritual y medio paseo. La calle peatonal Bruno Aláez —todos la llaman Orla— junta muelles, faroles y mesas pegadas al agua, con la bahía de fondo haciendo de mantel.</p><p>La oferta es enorme y no toda vale lo mismo. Acá van nuestros criterios para no equivocarte, más allá de los nombres.</p><h2>Cómo elegir bien</h2><ul><li><strong>Pescado del día, siempre.</strong> Si el menú del día no cambia, sospechá.</li><li><strong>Pedí lo de la región:</strong> chicharro, robalo y camarão de la zona.</li><li><strong>Almuerzo con menú ejecutivo</strong> suele ser la mejor relación precio-sabor.</li><li><strong>En la cena, reservá.</strong> Después de las 20, la Orla se llena.</li></ul><blockquote>En Búzios, la mejor mesa no siempre es la más cara: a veces es la que mira al muelle justo cuando vuelve el último barco.</blockquote><h2>Nuestros momentos favoritos</h2><p>Para un almuerzo largo frente al agua, buscá los restaurantes con deck sobre el muelle. Para una copa al atardecer, la punta de la Orla cerca de Porto da Barra. Y para cerrar la noche, caminá hasta el final y elegí por olfato: el buen pescado se huele desde lejos.</p><p>Si venís con días contados, nuestra regla es simple: un clásico de frutos de mar, una parrilla mirando el mar y una noche de pizza y paseo. Búzios se come así.</p><div class="tip"><strong>Tip Aura:</strong> a la hora dorada, pedí tu mesa con tiempo y quedate hasta que se enciendan los faroles. Es el mejor postre de la ciudad.</div>`
    },
    pt: {
      title: "Onde comer na Orla Bardot sem errar",
      lede: "Frutos do mar recém-pescados, mesas de frente para o píer e aquele lampião ao fundo. Seis lugares que recomendamos a quem nos visita, dos clássicos aos escondidos.",
      caption: "A Orla Bardot ao cair da tarde: o melhor aperitivo de Búzios.",
      content: `<p>Comer na Orla Bardot é meio ritual e meio passeio. A rua de pedestres Bruno Aláez — todo mundo chama de Orla — reúne píeres, lampiões e mesas coladas na água, com a baía ao fundo fazendo de toalha.</p><p>A oferta é enorme e nem tudo vale o mesmo. Aqui vão nossos critérios para não errar, além dos nomes.</p><h2>Como escolher bem</h2><ul><li><strong>Peixe do dia, sempre.</strong> Se o menu do dia não muda, desconfie.</li><li><strong>Peça o da região:</strong> carapau, robalo e camarão da zona.</li><li><strong>Almoço com menu executivo</strong> costuma ser a melhor relação preço-sabor.</li><li><strong>No jantar, reserve.</strong> Depois das 20h, a Orla enche.</li></ul><blockquote>Em Búzios, a melhor mesa nem sempre é a mais cara: às vezes é a que olha para o píer justo quando volta o último barco.</blockquote><h2>Nossos momentos favoritos</h2><p>Para um almoço longo de frente para a água, procure restaurantes com deck sobre o píer. Para uma taça ao pôr do sol, a ponta da Orla perto de Porto da Barra. E para fechar a noite, caminhe até o fim e escolha pelo faro: peixe bom se cheira de longe.</p><p>Se você vem com dias contados, nossa regra é simples: um clássico de frutos do mar, uma grelha olhando o mar e uma noite de pizza e passeio. Búzios se come assim.</p><div class="tip"><strong>Dica Aura:</strong> na hora dourada, peça sua mesa com antecedência e fique até os lampiões acenderem. É a melhor sobremesa da cidade.</div>`
    },
    en: {
      title: "Where to eat on Orla Bardot without getting it wrong",
      lede: "Fresh seafood, tables facing the pier and lantern light. Six places we recommend to our guests, from classics to hidden gems.",
      caption: "Orla Bardot at dusk: Búzios' best aperitif.",
      content: `<p>Eating on Orla Bardot is half ritual, half stroll. The pedestrian street Bruno Aláez — everyone calls it the Orla — brings together piers, lanterns and tables right by the water, with the bay as a tablecloth.</p><p>The offer is huge and not all of it is worth the same. Here are our criteria for getting it right, beyond the names.</p><h2>How to choose well</h2><ul><li><strong>Fish of the day, always.</strong> If the daily menu never changes, be suspicious.</li><li><strong>Order local:</strong> mackerel, sea bass and shrimp from the area.</li><li><strong>Lunch executive menus</strong> are usually the best value.</li><li><strong>For dinner, book ahead.</strong> After 8pm the Orla fills up.</li></ul><blockquote>In Búzios, the best table isn't always the priciest: sometimes it's the one facing the pier just as the last boat comes in.</blockquote><h2>Our favorite moments</h2><p>For a long lunch facing the water, look for restaurants with a deck over the pier. For a sunset drink, the far end of the Orla near Porto da Barra. And to close the night, walk to the end and choose by smell: good fish can be sniffed from afar.</p><p>If you only have a few days, our rule is simple: a seafood classic, a grill facing the sea and a pizza-and-stroll night. That's how Búzios is eaten.</p><div class="tip"><strong>Aura tip:</strong> at golden hour, ask for your table early and stay until the lanterns light up. It's the city's best dessert.</div>`
    }
  },
  {
    slug: "el-buggy-perfecto",
    cat: "paseos",
    date: "2026-11-17",
    readMins: 4,
    img: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1600&q=82",
    imgAlt: {
      es: "Camino costero al atardecer con palmeras",
      pt: "Estrada litorânea ao entardecer com palmeiras",
      en: "Coastal road at dusk with palm trees"
    },
    es: {
      title: "El buggy perfecto: la ruta que hacemos con amigos",
      lede: "Mirantes, playas escondidas y paradas para mojarse los pies. El recorrido completo, con tiempos reales y qué llevar para disfrutarlo en serio.",
      caption: "La península entera, un buggy y un día sin reloj.",
      content: `<p>El buggy en Búzios no es un vehículo: es una entrada. Con él llegás a mirantes sin estacionamiento, playas a las que se entra por senderos y esa sensación de que la península es tuya por unas horas.</p><p>Nuestra ruta favorita combina lo clásico con dos o tres paradas que casi nadie hace. Son unas cuatro horas tranquilas, perfectas para un día despejado.</p><h2>La ruta, parada por parada</h2><ul><li><strong>Punta del Cabo:</strong> el mirador más famoso, mejor a la mañana.</li><li><strong>Praia do Forno:</strong> bajá con cuidado, el agua suele ser una pileta.</li><li><strong>João Fernandes:</strong> parada para un baño y algo frío.</li><li><strong>Ferradura:</strong> el cierre perfecto, con mar calmo para flotar.</li></ul><blockquote>Un buggy bien manejado no llega más rápido: llega a lugares donde el auto ni siquiera intenta.</blockquote><h2>Antes de salir</h2><p>Revisá el tanque, cargá agua y protector, y llevá una muda liviana: en algún momento vas a terminar metiéndote al mar con ropa. El viento en la punta puede ser fuerte; una campera fina no ocupa nada y salva el paseo.</p><p>Si preferís no manejar, también armamos el recorrido con conductor. El buggy es para disfrutar, no para pelear con el tránsito.</p><div class="tip"><strong>Tip Aura:</strong> salí después del desayuno y volvé antes de las 16. La luz es mejor, hay menos gente y el día rinde doble.</div>`
    },
    pt: {
      title: "O buggy perfeito: a rota que fazemos com amigos",
      lede: "Mirantes, praias escondidas e paradas para molhar os pés. O percurso completo, com tempos reais e o que levar para aproveitar de verdade.",
      caption: "A península inteira, um buggy e um dia sem relógio.",
      content: `<p>O buggy em Búzios não é um veículo: é um ingresso. Com ele você chega a mirantes sem estacionamento, praias de acesso por trilha e à sensação de que a península é sua por algumas horas.</p><p>Nosso roteiro favorito combina o clássico com duas ou três paradas que quase ninguém faz. São umas quatro horas tranquilas, perfeitas para um dia aberto.</p><h2>A rota, parada por parada</h2><ul><li><strong>Ponta do Cabo:</strong> o mirante mais famoso, melhor de manhã.</li><li><strong>Praia do Forno:</strong> desça com cuidado, a água costuma ser uma piscina.</li><li><strong>João Fernandes:</strong> parada para um mergulho e algo gelado.</li><li><strong>Ferradura:</strong> o fecho perfeito, com mar calmo para boiar.</li></ul><blockquote>Um buggy bem dirigido não chega mais rápido: chega a lugares onde o carro nem tenta.</blockquote><h2>Antes de sair</h2><p>Confira o tanque, leve água e protetor, e uma muda leve: em algum momento você vai acabar entrando no mar de roupa. O vento na ponta pode ser forte; uma jaqueta fina não ocupa espaço e salva o passeio.</p><p>Se preferir não dirigir, também montamos o roteiro com motorista. O buggy é para aproveitar, não para brigar com o trânsito.</p><div class="tip"><strong>Dica Aura:</strong> saia depois do café da manhã e volte antes das 16h. A luz é melhor, há menos gente e o dia rende em dobro.</div>`
    },
    en: {
      title: "The perfect buggy route, stop by stop",
      lede: "Viewpoints, hidden beaches and paddling stops. The full route with real timings and what to pack to really enjoy it.",
      caption: "The whole peninsula, a buggy and a day without a clock.",
      content: `<p>The buggy in Búzios isn't a vehicle: it's a ticket. With it you reach viewpoints with no parking, beaches reached by trails and the feeling that the peninsula is yours for a few hours.</p><p>Our favorite route mixes the classics with two or three stops almost nobody makes. It's about four relaxed hours, perfect for a clear day.</p><h2>The route, stop by stop</h2><ul><li><strong>Cape point:</strong> the most famous viewpoint, best in the morning.</li><li><strong>Praia do Forno:</strong> head down carefully; the water is usually a pool.</li><li><strong>João Fernandes:</strong> a stop for a swim and something cold.</li><li><strong>Ferradura:</strong> the perfect finale, with calm sea for floating.</li></ul><blockquote>A well-driven buggy doesn't arrive faster: it arrives where cars don't even try.</blockquote><h2>Before you go</h2><p>Check the tank, pack water and sunscreen, and bring a light change of clothes: at some point you'll end up in the sea fully dressed. Wind at the point can be strong; a thin jacket takes no space and saves the ride.</p><p>If you'd rather not drive, we can also run the route with a driver. The buggy is for enjoying, not for fighting traffic.</p><div class="tip"><strong>Aura tip:</strong> head out after breakfast and be back before 4pm. The light is better, there are fewer people and the day stretches twice as far.</div>`
    }
  },
  {
    slug: "brigitte-bardot-y-la-buzios-secreta",
    cat: "historias",
    date: "2026-11-08",
    readMins: 5,
    img: "https://images.unsplash.com/photo-1505142468610-359e7d316be0?auto=format&fit=crop&w=1600&q=82",
    imgAlt: {
      es: "Calle empedrada junto al mar al atardecer",
      pt: "Rua de pedra junto ao mar ao entardecer",
      en: "Cobblestone street by the sea at dusk"
    },
    es: {
      title: "Brigitte Bardot y la Búzios secreta",
      lede: "En 1964 una actriz francesa puso a Búzios en el mapa del mundo. Historias de esa temporada, fotos antiguas y rincones que todavía guardan su espíritu.",
      caption: "La Orla que lleva su nombre, al caer la tarde.",
      content: `<p>Antes de 1964, Búzios era un pueblo de pescadores al que se llegaba en barco. Después de ese verano, el mundo empezó a pronunciar su nombre. La responsable fue Brigitte Bardot, que escapando de los flashes de Río encontró en esta península un escondite perfecto.</p><p>El pueblo la adoptó y ella adoptó al pueblo. Dicen que caminaba descalza, que compraba pescado a los pescadores y que volvía temporada tras temporada con su entorno. La Orla que hoy lleva su nombre conserva algo de esa atmósfera: faroles bajos, mesas en la calle y un ritmo que no tiene prisa.</p><h2>La Búzios que quedó</h2><ul><li><strong>Los pescadores siguen saliendo</strong> todas las mañanas, como entonces.</li><li><strong>Las casas bajas</strong> y las veredas estrechas cuentan el pueblo anterior al turismo.</li><li><strong>El atardecer en la Orla</strong> sigue siendo el ritual colectivo de la ciudad.</li></ul><blockquote>Bardot no inventó Búzios: lo descubrió. El resto —el mar, la luz, la calma— ya estaba acá.</blockquote><h2>Cómo encontrarla hoy</h2><p>La mejor versión de esa Búzios secreta se encuentra caminando sin destino a la hora dorada: del muelle al final de la Orla, con una parada en Porto da Barra. No hace falta buscarla en museos; está en el aire de las seis de la tarde.</p><div class="tip"><strong>Tip Aura:</strong> si te gusta la historia, pedinos el recorrido por el centro histórico. Tres cuadras bien contadas valen más que diez selfies.</div>`
    },
    pt: {
      title: "Brigitte Bardot e a Búzios secreta",
      lede: "Em 1964, uma atriz francesa colocou Búzios no mapa do mundo. Histórias daquela temporada, fotos antigas e cantinhos que ainda guardam seu espírito.",
      caption: "A Orla que leva seu nome, ao cair da tarde.",
      content: `<p>Antes de 1964, Búzios era uma vila de pescadores à qual se chegava de barco. Depois daquele verão, o mundo começou a pronunciar seu nome. A responsável foi Brigitte Bardot, que fugindo dos flashes do Rio encontrou nesta península um esconderijo perfeito.</p><p>A vila a adotou e ela adotou a vila. Dizem que caminhava descalça, comprava peixe dos pescadores e voltava temporada após temporada com sua comitiva. A Orla que hoje leva seu nome guarda algo dessa atmosfera: lampiões baixos, mesas na rua e um ritmo sem pressa.</p><h2>A Búzios que ficou</h2><ul><li><strong>Os pescadores continuam saindo</strong> todas as manhãs, como então.</li><li><strong>As casas baixas</strong> e as calçadas estreitas contam a vila anterior ao turismo.</li><li><strong>O pôr do sol na Orla</strong> continua sendo o ritual coletivo da cidade.</li></ul><blockquote>Bardot não inventou Búzios: descobriu. O resto — o mar, a luz, a calma — já estava aqui.</blockquote><h2>Como encontrá-la hoje</h2><p>A melhor versão dessa Búzios secreta se encontra caminhando sem destino na hora dourada: do píer ao fim da Orla, com uma parada em Porto da Barra. Não é preciso procurá-la em museus; ela está no ar das seis da tarde.</p><div class="tip"><strong>Dica Aura:</strong> se você gosta de história, peça nosso passeio pelo centro histórico. Três quarteirões bem contados valem mais que dez selfies.</div>`
    },
    en: {
      title: "Brigitte Bardot and the secret Búzios",
      lede: "In 1964 a French actress put Búzios on the world map. Stories from that season, old photos and corners that still keep her spirit.",
      caption: "The Orla that bears her name, at dusk.",
      content: `<p>Before 1964, Búzios was a fishing village you reached by boat. After that summer, the world started pronouncing its name. The one responsible was Brigitte Bardot, who, fleeing Rio's flashbulbs, found a perfect hideaway on this peninsula.</p><p>The village adopted her and she adopted the village. They say she walked barefoot, bought fish from the fishermen and returned season after season with her entourage. The Orla that now bears her name keeps something of that atmosphere: low lanterns, tables in the street and a rhythm with no hurry.</p><h2>The Búzios that remained</h2><ul><li><strong>The fishermen still go out</strong> every morning, just like then.</li><li><strong>The low houses</strong> and narrow sidewalks tell the village before tourism.</li><li><strong>Sunset on the Orla</strong> remains the city's collective ritual.</li></ul><blockquote>Bardot didn't invent Búzios: she discovered it. The rest — the sea, the light, the calm — was already here.</blockquote><h2>How to find it today</h2><p>The best version of that secret Búzios is found walking aimlessly at golden hour: from the pier to the end of the Orla, with a stop at Porto da Barra. You don't need museums to find it; it's in the six-o'clock air.</p><div class="tip"><strong>Aura tip:</strong> if you like history, ask us for the old-town walk. Three well-told blocks are worth more than ten selfies.</div>`
    }
  },
  {
    slug: "atardecer-en-porto-da-barra",
    cat: "playas",
    date: "2026-10-29",
    readMins: 3,
    img: "https://images.unsplash.com/photo-1473116763249-2faaef81ccda?auto=format&fit=crop&w=1600&q=82",
    imgAlt: {
      es: "Atardecer dorado sobre el agua con botes",
      pt: "Pôr do sol dourado sobre a água com barcos",
      en: "Golden sunset over the water with boats"
    },
    es: {
      title: "Atardecer en Porto da Barra, sin prisa",
      lede: "El sol cae sobre la bahía mientras los pescadores vuelven. Llevá algo rico, sentate en el muelle y mirá cómo Búzios se pone dorada.",
      caption: "La bahía se calma y el cielo hace el resto.",
      content: `<p>Todo en Búzios tiene su hora, pero el atardecer de Porto da Barra parece tenerla toda para él. Cuando el sol empieza a bajar, la bahía se aquieta, los barcos de pesca vuelven despacio y la luz se vuelve de ese color que no sale en las fotos.</p><p>Porto da Barra es el barrio de los pescadores, el Búzios de antes de que Búzios fuera famosa. Acá el ritual es simple y por eso funciona.</p><h2>El ritual completo</h2><ul><li><strong>Llegá</strong> unos 40 minutos antes de que el sol toque el agua.</li><li><strong>Sentate</strong> en el muelle o en la arena, mirando hacia la bahía.</li><li><strong>Traé algo rico</strong> de la Orla: una empanada, un jugo, lo que haya.</li><li><strong>Quedate</strong> hasta que se enciendan las primeras luces. Ese es el final.</li></ul><blockquote>Hay atardeceres de postal y atardeceres de verdad. Porto da Barra es de los segundos.</blockquote><h2>Por qué funciona</h2><p>Porque nadie vende nada ahí a esa hora. No hay música fuerte ni vendedores insistentes: solo el sonido del agua, las voces bajas y el cielo cambiando de color cada dos minutos. Es Búzios en su versión más honesta.</p><div class="tip"><strong>Tip Aura:</strong> llevá una campera liviana. El viento de la bahía llega justo cuando el sol se va, y el momento merece quedarse hasta el final.</div>`
    },
    pt: {
      title: "Pôr do sol em Porto da Barra, sem pressa",
      lede: "O sol se põe sobre a baía enquanto os pescadores voltam. Pegue algo gostoso, sente no píer e veja Búzios ficar dourada.",
      caption: "A baía se acalma e o céu faz o resto.",
      content: `<p>Tudo em Búzios tem sua hora, mas o pôr do sol de Porto da Barra parece ter a hora toda para si. Quando o sol começa a baixar, a baía se aquieta, os barcos de pesca voltam devagar e a luz vira aquela cor que não sai nas fotos.</p><p>Porto da Barra é o bairro dos pescadores, a Búzios de antes de Búzios ser famosa. Aqui o ritual é simples e por isso funciona.</p><h2>O ritual completo</h2><ul><li><strong>Chegue</strong> uns 40 minutos antes de o sol tocar a água.</li><li><strong>Sente-se</strong> no píer ou na areia, olhando para a baía.</li><li><strong>Traga algo gostoso</strong> da Orla: uma empanada, um suco, o que houver.</li><li><strong>Fique</strong> até acenderem as primeiras luzes. Esse é o final.</li></ul><blockquote>Há pores do sol de postal e pores do sol de verdade. Porto da Barra é dos segundos.</blockquote><h2>Por que funciona</h2><p>Porque ninguém vende nada ali nessa hora. Não há música alta nem vendedores insistentes: só o som da água, as vozes baixas e o céu mudando de cor a cada dois minutos. É Búzios em sua versão mais honesta.</p><div class="tip"><strong>Dica Aura:</strong> leve uma jaqueta leve. O vento da baía chega justo quando o sol vai embora, e o momento merece ficar até o fim.</div>`
    },
    en: {
      title: "Sunset at Porto da Barra, no rush",
      lede: "The sun drops over the bay as the fishermen come in. Bring something tasty, sit on the pier and watch Búzios turn golden.",
      caption: "The bay calms down and the sky does the rest.",
      content: `<p>Everything in Búzios has its hour, but Porto da Barra's sunset seems to have the whole hour to itself. As the sun starts to drop, the bay settles, the fishing boats come back slowly and the light turns that color that never shows in photos.</p><p>Porto da Barra is the fishermen's neighborhood — the Búzios from before Búzios was famous. Here the ritual is simple, and that's why it works.</p><h2>The full ritual</h2><ul><li><strong>Arrive</strong> about 40 minutes before the sun touches the water.</li><li><strong>Sit</strong> on the pier or the sand, facing the bay.</li><li><strong>Bring something tasty</strong> from the Orla: an empanada, a juice, whatever's around.</li><li><strong>Stay</strong> until the first lights come on. That's the finale.</li></ul><blockquote>There are postcard sunsets and real sunsets. Porto da Barra is the second kind.</blockquote><h2>Why it works</h2><p>Because nobody is selling anything there at that hour. No loud music, no pushy vendors: just the sound of water, low voices and the sky changing color every two minutes. It's Búzios at its most honest.</p><div class="tip"><strong>Aura tip:</strong> bring a light jacket. The bay breeze arrives right as the sun leaves, and the moment deserves staying till the end.</div>`
    }
  }
];

/* ============ Lógica compartida ============ */
const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));

const saved = (() => { try { return localStorage.getItem("aura-lang"); } catch (e) { return null; } })();
let lang = (saved && UI[saved]) ? saved : "es";
const ADMIN_POSTS_KEY = "aura-admin-posts-v1";
function readAdminPosts() {
  try {
    const savedPosts = JSON.parse(localStorage.getItem(ADMIN_POSTS_KEY) || "[]");
    return Array.isArray(savedPosts) ? savedPosts.filter((p) => p && p.status === "published" && p.slug && p.es && p.pt && p.en) : [];
  } catch (e) { return []; }
}
const adminPosts = readAdminPosts();
const allPosts = [...adminPosts.filter((p) => !p.seed), ...POSTS];

function renderAdminIndex() {
  const list = document.querySelector("#posts");
  if (!list || !adminPosts.length) return;
  const categoryKeys = { playas: "playas", paseos: "paseos", gastronomia: "gastronomia", historias: "historias" };
  adminPosts.filter((p) => !p.seed).forEach((post) => {
    const li = document.createElement("li");
    li.className = "post";
    const link = document.createElement("a");
    link.href = post.slug + "/";
    const figure = document.createElement("figure");
    if (post.img) {
      const img = document.createElement("img");
      img.src = post.img;
      img.alt = post.imgAlt?.[lang] || "";
      img.width = 1200; img.height = 675; img.loading = "lazy";
      figure.appendChild(img);
    }
    const meta = document.createElement("p");
    meta.className = "meta";
    const cat = document.createElement("span");
    cat.className = "cat";
    const catNames = { es: { playas:"Playas", paseos:"Paseos", gastronomia:"Gastronomía", historias:"Historias" }, pt: { playas:"Praias", paseos:"Passeios", gastronomia:"Gastronomia", historias:"Histórias" }, en: { playas:"Beaches", paseos:"Tours", gastronomia:"Food", historias:"Stories" } };
    cat.textContent = catNames[lang]?.[post.cat] || post.cat;
    const date = document.createElement("span");
    date.textContent = post.date || "";
    meta.append(cat, date);
    const heading = document.createElement("h2"); heading.textContent = post[lang]?.title || post.es.title;
    const excerpt = document.createElement("p"); excerpt.className = "excerpt"; excerpt.textContent = post[lang]?.lede || post.es.lede || "";
    const read = document.createElement("span"); read.className = "read";
    const readText = document.createElement("span"); readText.textContent = ({es:"Leer",pt:"Ler",en:"Read"})[lang];
    const arrow = document.createElement("span"); arrow.className = "arrow"; arrow.setAttribute("aria-hidden", "true"); arrow.textContent = "↗";
    read.append(readText, arrow);
    link.append(figure, meta, heading, excerpt, read);
    li.appendChild(link);
    list.prepend(li);
  });
}

function resolveArticleRoute() {
  const path = window.location.pathname.split("/").filter(Boolean);
  if (path.length < 2 || path[0] !== "blog") return;
  const slug = path[path.length - 1];
  if (POSTS.some((p) => p.slug === slug)) return;
  const post = adminPosts.find((p) => p.slug === slug && p.status === "published");
  if (!post) return;
  const langAttr = {es:"es",pt:"pt-BR",en:"en"};
  const catNames = { es:{playas:"Playas",paseos:"Paseos",gastronomia:"Gastronomía",historias:"Historias"}, pt:{playas:"Praias",paseos:"Passeios",gastronomia:"Gastronomia",historias:"Histórias"}, en:{playas:"Beaches",paseos:"Tours",gastronomia:"Food",historias:"Stories"} };
  const t = post[lang] || post.es;
  document.documentElement.lang = langAttr[lang];
  document.title = t.title + " — Aura Búzios";
  document.querySelector('meta[name="description"]')?.setAttribute("content", t.lede);
  document.querySelector('meta[property="og:title"]')?.setAttribute("content", t.title);
  document.querySelector('meta[property="og:description"]')?.setAttribute("content", t.lede);
  const wrap = document.querySelector(".wrap");
  wrap.innerHTML = `
    <header class="site"><a class="brand" href="../../" aria-label="Aura Búzios — inicio"><div class="wordmark">Aura</div><div class="sub">Búzios</div></a><nav class="lang" aria-label="Idioma / Language"><button type="button" data-lang="es" aria-pressed="${lang==='es'}">ES</button><button type="button" data-lang="pt" aria-pressed="${lang==='pt'}">PT</button><button type="button" data-lang="en" aria-pressed="${lang==='en'}">EN</button></nav></header>
    <main><a class="back" href="../">← <span>${({es:"Volver al blog",pt:"Voltar ao blog",en:"Back to the blog"})[lang]}</span></a><article>
    <header class="article-head"><p class="meta"><span class="cat">${catNames[lang]?.[post.cat] || post.cat}</span><span>${post.date || ""}</span><span>·</span><span>${post.readMins || 4} ${({es:"min de lectura",pt:"min de leitura",en:"min read"})[lang]}</span></p><h1></h1><p class="lede"></p></header>
    <figure class="hero-img"><img src="" alt="" width="1600" height="900"></figure><p class="caption"></p><div class="content"></div>
    <section class="cta"><div class="cta-copy"><h2>${({es:"Búzios te espera",pt:"Búzios te espera",en:"Búzios is waiting"})[lang]}</h2><p>${({es:"Hospedaje, paseos y planes a tu medida.",pt:"Hospedagem, passeios e planos sob medida.",en:"Lodging, tours and plans made for you."})[lang]}</p></div><a href="https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(({es:"¡Hola! Quiero planear mi visita a Búzios.",pt:"Olá! Quero planejar minha visita a Búzios.",en:"Hello! I'd like to plan my visit to Búzios."})[lang])}" target="_blank" rel="noopener noreferrer">${({es:"Hablemos",pt:"Conversar",en:"Let's talk"})[lang]} ↗</a></section>
    </article></main><footer class="site"><div class="foot-line"><span>Aura Búzios</span><span>·</span><span>Armação dos Búzios, RJ</span><span>·</span><a href="https://wa.me/${WA_NUMBER}" target="_blank" rel="noopener noreferrer">+55 22 98814-6797</a><span>·</span><span>${new Date().getFullYear()}</span></div></footer></div>`;
  const brandIcon = post.imgAlt?.[lang] || "";
  const image = wrap.querySelector(".hero-img img"); image.src = post.img || ""; image.alt = brandIcon;
  wrap.querySelector("h1").textContent = t.title;
  wrap.querySelector(".lede").textContent = t.lede;
  wrap.querySelector(".caption").textContent = t.caption || "";
  // Only allow a small safe set of formatting tags from edited/generated article HTML.
  const template = document.createElement("template"); template.innerHTML = t.content || "";
  const allowed = new Set(["P","H2","UL","OL","LI","BLOCKQUOTE","STRONG","EM","DIV","BR"]);
  const walk = (node) => {
    [...node.children].forEach((child) => {
      if (!allowed.has(child.tagName)) {
        child.replaceWith(document.createTextNode(child.textContent));
      } else {
        [...child.attributes].forEach((attr) => { if (attr.name !== "class" || attr.value !== "tip") child.removeAttribute(attr.name); });
        walk(child);
      }
    });
  };
  walk(template.content);
  wrap.querySelector(".content").replaceChildren(template.content);
  wrap.querySelectorAll(".lang button").forEach((btn) => btn.addEventListener("click", () => {
    try { localStorage.setItem("aura-lang", btn.dataset.lang); } catch (e) {}
    window.location.reload();
  }));
}

renderAdminIndex();
resolveArticleRoute();

// Storage changes from the admin panel should refresh an already-open blog tab.
window.addEventListener("storage", (event) => {
  if (event.key === ADMIN_POSTS_KEY) window.location.reload();
});

const isAdminArticle = window.location.pathname.split("/").filter(Boolean).length >= 2 && window.location.pathname.split("/").filter(Boolean)[0] === "blog" && adminPosts.some((p) => p.slug === window.location.pathname.split("/").filter(Boolean).slice(-1)[0] && p.status === "published");
if (isAdminArticle) {
  // The dynamic localStorage article renderer is complete; skip the static post renderer below.
} else {

function waLink(m) { return waBase + "?text=" + encodeURIComponent(m); }

function slugFromPath() {
  if (window.POST_SLUG) return window.POST_SLUG;
  const parts = window.location.pathname.split("/").filter(Boolean);
  return parts[parts.length - 1] || "";
}

const post = POSTS.find((p) => p.slug === slugFromPath()) || POSTS[0];
const idx = POSTS.indexOf(post);
const nextPost = POSTS[(idx + 1) % POSTS.length];
const isLast = idx === POSTS.length - 1;
// A la próxima historia se llega con una sola ruta; cada página es un pequeño redirect HTML.
const nextHref = isLast ? "../" : "../" + nextPost.slug + "/";
const imageHref = (imageUrl, width) => imageUrl.replace(/w=\\d+/, "w=" + width);

function formatDate(iso) {
  const p = iso.split("-").map(Number);
  if (p.length !== 3) return iso;
  const d = new Date(p[0], p[1] - 1, p[2]);
  const locale = lang === "en" ? "en-GB" : (lang === "pt" ? "pt-BR" : "es-ES");
  try { return new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric" }).format(d); }
  catch (e) { return iso; }
}

function applyLang(next) {
  lang = UI[next] ? next : "es";
  const ui = UI[lang];
  const t = post[lang];

  document.documentElement.lang = ui.langAttr;
  document.title = t.title + " — Aura Búzios";

  const md = document.querySelector('meta[name="description"]');
  if (md) md.setAttribute("content", t.lede);
  const ogT = document.querySelector('meta[property="og:title"]');
  if (ogT) ogT.setAttribute("content", t.title);
  const ogD = document.querySelector('meta[property="og:description"]');
  if (ogD) ogD.setAttribute("content", t.lede);
  const ogL = document.querySelector('meta[property="og:locale"]');
  if (ogL) ogL.setAttribute("content", ui.ogLocale);

  $$(".lang button").forEach((b) => b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === lang)));

  $("#back-label").textContent = ui.back;
  $("#meta-cat").textContent = ui.cats[post.cat];
  $("#meta-date").textContent = formatDate(post.date);
  $("#meta-read").textContent = post.readMins + " " + ui.readTime;
  $("#post-title").textContent = t.title;
  $("#post-lede").textContent = t.lede;

  const img = $("#post-img");
  img.src = post.img;
  img.alt = post.imgAlt[lang];
  $("#post-caption").textContent = t.caption;

  $("#content").innerHTML = t.content;

  $("#share-wa-label").textContent = ui.shareWa;
  $("#cta-title").textContent = ui.ctaTitle;
  $("#cta-text").textContent = ui.ctaText;
  $("#cta-button").textContent = ui.ctaButton;
  $("#cta-wa").href = waLink(ui.ctaMsg.replace("{title}", t.title));

  $("#next-label").textContent = isLast ? ui.lastLabel : ui.nextLabel;
  const nextLink = $("#next-link");
  nextLink.href = nextHref;
  const targetPost = isLast ? POSTS[0] : nextPost;
  $("#next-img").src = imageHref(targetPost.img, 500);
  $("#next-img").alt = "";
  $("#next-title").textContent = targetPost[lang].title;

  $("#foot-loc").textContent = ui.footerLoc;
  $("#foot-wa").href = waLink(ui.footerMsg);
  $("#share-wa").href = waLink(ui.shareMsg.replace("{url}", window.location.href));

  const copySpan = $("#copy-link span");
  if (copySpan) copySpan.textContent = ui.copy;
}

$$(".lang button").forEach((b) => b.addEventListener("click", () => {
  const n = b.getAttribute("data-lang");
  try { localStorage.setItem("aura-lang", n); } catch (e) {}
  applyLang(n);
}));

$("#copy-link").addEventListener("click", async () => {
  const ui = UI[lang];
  let ok = false;
  try { await navigator.clipboard.writeText(window.location.href); ok = true; }
  catch (e) {
    const ta = document.createElement("textarea");
    ta.value = window.location.href;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); ok = true; } catch (_) {}
    ta.remove();
  }
  const span = $("#copy-link span");
  if (span) {
    span.textContent = ok ? ui.copied : ui.copy;
    setTimeout(() => { span.textContent = UI[lang].copy; }, 1800);
  }
});

$("#year").textContent = String(new Date().getFullYear());
applyLang(lang);
}
